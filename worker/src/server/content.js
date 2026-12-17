// Learning lessons and Articles, written in the admin panel and shown on the website (/learn and /articles). Zero dependencies.
//
//  A page ("item") is a title + a short summary + a cover picture + a body made of BLOCKS:
//    h2 / h3 (headings), p (text), list, image (one picture), gallery (several pictures), callout (tip / warning / note), quote.
//  Any number of pictures can be placed anywhere in the body, so one page may explain a method with many screenshots.
//
//  Public (no login, read only)            GET /public/cms/learn            list of published lessons
//                                          GET /public/cms/learn/<slug>     one lesson (+ related, previous, next)
//                                          GET /public/cms/articles[/<slug>]   the same for articles
//                                          GET /cms/img/<id>                a picture (random 128-bit name, cached for a year)
//  Admin (a confirmed admin email)         POST /admin/cms/upload           raw picture bytes -> { image }
//                                          POST /admin/cms/list | get | save | delete | status | reorder
//
// Everything lives in its own small file (<db>.content.json) and the pictures in <db>.media/cms/, so the main database is never slowed down.
// The server checks every field: unknown block types are dropped, a picture must exist, lengths are limited, and the text is stored as plain
// text (the website draws it with React, never as raw HTML), so a page can not carry a script.
const fs = require('fs'), crypto = require('crypto');
const { sniff } = require('./media');

const MB = 1048576;
const MAX_IMAGE = Number(process.env.CMS_MAX_IMAGE_MB || 6) * MB;
const UPLOADS_PER_HOUR = Number(process.env.CMS_UPLOADS_PER_HOUR || 300);
const GRACE = 24 * 36e5;               // a picture that no page uses is kept this long (an editor may still be open), then removed
const MIN_WORDS = 50;                  // a page needs some real text before it can be published (thin pages do not help readers or search engines)
const KINDS = ['learn', 'articles'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const TONES = ['tip', 'warning', 'note'];
const ID = /^[a-f0-9]{32}$/, SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/;
const L = { title: 140, summary: 320, category: 40, tag: 30, tags: 8, author: 60, blocks: 250, text: 6000, heading: 160, caption: 300, alt: 200, listItems: 40, listItem: 500, gallery: 30, images: 80, takeaways: 10, takeaway: 300, calloutTitle: 80, cite: 120 };

const err = (status, message) => Object.assign(new Error(message), { status });
// single line / several lines of text: no control or direction-changing characters
const BAD = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g;
const line = (v, max) => String(v ?? '').replace(BAD, '').replace(/\s+/g, ' ').trim().slice(0, max);
const text = (v, max) => String(v ?? '').replace(BAD, '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
const arr = (v) => (Array.isArray(v) ? v : []);
const words = (s) => (String(s).match(/[\p{L}\p{N}]+/gu) || []).length;

const slugify = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/g, '');

// Width and height of a picture from its first bytes, so the website can reserve the space before the picture loads (no jumping page).
function dims(b, mime) {
  try {
    if (mime === 'image/png') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (mime === 'image/gif') return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
    if (mime === 'image/webp') {
      const k = b.toString('latin1', 12, 16);
      if (k === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      if (k === 'VP8L') { const x = b.readUInt32LE(21); return { w: (x & 0x3fff) + 1, h: ((x >> 14) & 0x3fff) + 1 }; }
      if (k === 'VP8X') return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
    }
    if (mime === 'image/jpeg') {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m === 0xff) { i++; continue; }
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        if (m === 0x01 || (m >= 0xd0 && m <= 0xd9)) { i += 2; continue; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch { /* unreadable header: the picture is still stored, just without a size */ }
  return { w: 0, h: 0 };
}

const readBody = async (req, limit) => { // works with the Worker's request wrapper and with Node's own request
  if (typeof req.buffer === 'function') return req.buffer(limit);
  const parts = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > limit) throw Object.assign(new Error('Too large'), { status: 413 }); parts.push(c); }
  return Buffer.concat(parts);
};

module.exports = function makeContent({ file, dir, now = Date.now }) {
  let st = { items: {}, images: {} };
  try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); if (j && j.items) st = { items: j.items, images: j.images || {} }; } catch { /* first start */ }
  try { fs.mkdirSync(dir, { recursive: true }); } catch { /* the Worker has no folders */ }
  let dirty = false;
  const flush = () => { if (!dirty) return; try { const t = file + '.tmp'; fs.writeFileSync(t, JSON.stringify(st)); fs.renameSync(t, file); dirty = false; } catch { /* retried after the next request */ } };
  const touch = () => { dirty = true; flush(); }; // only admins write, so every change is saved at once (the flusher below retries if a write ever fails)
  (globalThis.__flushers ||= []).push(flush);
  const imgFile = (r) => dir + '/' + r.id + '.' + r.ext;

  // ---------- checking what the admin sends ----------
  const pic = (x) => {
    const id = String((x && x.img) || '');
    if (!ID.test(id) || !st.images[id]) return null;
    return { img: id, alt: line(x.alt, L.alt), caption: line(x.caption, L.caption) };
  };
  const bid = (x) => (/^[\w-]{1,24}$/.test(String(x || '')) ? String(x) : crypto.randomBytes(5).toString('hex'));
  function block(b) {
    if (!b || typeof b !== 'object') return null;
    const id = bid(b.id);
    switch (b.type) {
      case 'h2': case 'h3': { const t = line(b.text, L.heading); return t ? { id, type: b.type, text: t } : null; }
      case 'p': { const t = text(b.text, L.text); return t ? { id, type: 'p', text: t } : null; }
      case 'list': { const items = arr(b.items).slice(0, L.listItems).map((x) => line(x, L.listItem)).filter(Boolean); return items.length ? { id, type: 'list', style: b.style === 'number' ? 'number' : 'bullet', items } : null; }
      case 'image': { const p = pic(b); return p ? { id, type: 'image', ...p, wide: b.wide === true } : null; }
      case 'gallery': { const imgs = arr(b.imgs).slice(0, L.gallery).map(pic).filter(Boolean); return imgs.length ? { id, type: 'gallery', imgs, columns: [2, 3].includes(Number(b.columns)) ? Number(b.columns) : 0 } : null; }
      case 'callout': { const t = text(b.text, 1500); return t ? { id, type: 'callout', tone: TONES.includes(b.tone) ? b.tone : 'tip', title: line(b.title, L.calloutTitle), text: t } : null; }
      case 'quote': { const t = text(b.text, 800); return t ? { id, type: 'quote', text: t, cite: line(b.cite, L.cite) } : null; }
      default: return null;
    }
  }
  const refs = (it) => {
    const s = new Set(); if (it.cover) s.add(it.cover.img);
    for (const b of it.blocks) { if (b.type === 'image') s.add(b.img); if (b.type === 'gallery') for (const g of b.imgs) s.add(g.img); }
    return s;
  };
  const wordCount = (it) => {
    let n = words(it.title) + words(it.summary);
    for (const b of it.blocks) {
      if (b.type === 'list') n += b.items.reduce((a, x) => a + words(x), 0);
      else if (b.type === 'image') n += words(b.caption);
      else if (b.type === 'gallery') n += b.imgs.reduce((a, x) => a + words(x.caption), 0);
      else if (b.text) n += words(b.text) + words(b.title || '');
    }
    for (const t of it.takeaways || []) n += words(t);
    return n;
  };
  const kindOf = (k) => { if (!KINDS.includes(k)) throw err(400, 'Unknown page type.'); return k; };
  const slugFor = (kind, want, selfId) => {
    let base = slugify(want) || kind + '-' + crypto.randomBytes(3).toString('hex'), s = base, n = 2;
    while (Object.values(st.items).some((x) => x.kind === kind && x.slug === s && x.id !== selfId)) s = base.slice(0, 90) + '-' + n++;
    return s;
  };

  function save(b) {
    const kind = kindOf(b.kind), inp = b.item && typeof b.item === 'object' ? b.item : {};
    const ex = inp.id ? st.items[String(inp.id)] : null;
    if (inp.id && !ex) throw err(404, 'This page no longer exists. Close the editor and start again.');
    if (ex && ex.kind !== kind) throw err(400, 'Wrong page type.');
    if (ex && Number(b.base) && Number(b.base) !== ex.updatedAt) throw err(409, 'This page was changed somewhere else (another admin or another window). Reload it before saving, so nothing is lost.');
    const title = line(inp.title, L.title);
    if (title.length < 3) throw err(400, 'Write a title (at least 3 characters).');
    const cover = pic(inp.cover || {});
    const blocks = arr(inp.blocks).slice(0, L.blocks).map(block).filter(Boolean);
    const it = {
      id: ex ? ex.id : crypto.randomBytes(8).toString('hex'), kind, title,
      slug: slugFor(kind, inp.slug && String(inp.slug).trim() ? inp.slug : title, ex && ex.id),
      summary: line(inp.summary, L.summary),
      category: line(inp.category, L.category) || 'General',
      tags: arr(inp.tags).map((x) => line(x, L.tag)).filter((x, i, a) => x && a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i).slice(0, L.tags),
      cover: cover ? { img: cover.img, alt: cover.alt } : null,
      blocks,
      featured: inp.featured === true,
      status: inp.status === 'published' ? 'published' : 'draft',
      createdAt: ex ? ex.createdAt : now(), updatedAt: now(),
      publishedAt: ex ? ex.publishedAt || 0 : 0,
    };
    if (kind === 'learn') {
      it.level = LEVELS.includes(inp.level) ? inp.level : 'Beginner';
      it.takeaways = arr(inp.takeaways).slice(0, L.takeaways).map((x) => line(x, L.takeaway)).filter(Boolean);
      it.order = ex ? ex.order : Math.max(0, ...Object.values(st.items).filter((x) => x.kind === 'learn').map((x) => x.order || 0)) + 1;
    } else {
      it.author = line(inp.author, L.author) || 'PoiReader Team';
    }
    const total = refs(it); if (total.size > L.images) throw err(400, `A page can hold up to ${L.images} pictures.`);
    const w = wordCount(it);
    it.minutes = Math.max(1, Math.min(120, Number(inp.minutes) > 0 ? Math.round(Number(inp.minutes)) : Math.ceil(w / 200)));
    if (it.status === 'published') {
      if (it.summary.length < 30) throw err(400, 'Write a short summary (at least 30 characters) before publishing. It is shown in the list and in Google.');
      if (w < MIN_WORDS) throw err(400, `Add some more text before publishing (${w} words now, at least ${MIN_WORDS}). Pages with real explanations help readers and search engines.`);
      if (!it.publishedAt) it.publishedAt = now();
      const pa = Number(inp.publishedAt); if (pa > 9e11 && pa < now() + 366 * 864e5) it.publishedAt = Math.round(pa); // the admin may set the date shown on the page
    }
    st.items[it.id] = it; touch();
    return { item: adminItem(it) };
  }

  // ---------- what is sent out ----------
  const imgMeta = (id) => { const r = st.images[id]; return r ? { w: r.w || 0, h: r.h || 0 } : { w: 0, h: 0 }; };
  const withSize = (p) => ({ ...p, ...imgMeta(p.img) });
  const coverOf = (it) => (it.cover ? withSize(it.cover) : null);
  const card = (it) => ({
    id: it.id, kind: it.kind, slug: it.slug, title: it.title, summary: it.summary, category: it.category, tags: it.tags, minutes: it.minutes, cover: coverOf(it),
    featured: it.featured, publishedAt: it.publishedAt, updatedAt: it.updatedAt,
    ...(it.kind === 'learn' ? { level: it.level, order: it.order || 0 } : { author: it.author }),
  });
  const sized = (b) => (b.type === 'image' ? withSize(b) : b.type === 'gallery' ? { ...b, imgs: b.imgs.map(withSize) } : b);
  const full = (it) => ({ ...card(it), blocks: it.blocks.map(sized), ...(it.kind === 'learn' ? { takeaways: it.takeaways || [] } : {}) });
  const adminCard = (it) => ({ ...card(it), status: it.status, words: wordCount(it), images: refs(it).size, createdAt: it.createdAt });
  const adminItem = (it) => ({ ...it, words: wordCount(it) });
  const published = (kind) => Object.values(st.items).filter((x) => x.kind === kind && x.status === 'published');
  const sortPub = (kind, list) => list.sort(kind === 'learn' ? (a, b) => (a.order || 0) - (b.order || 0) || b.publishedAt - a.publishedAt : (a, b) => b.publishedAt - a.publishedAt);
  const categories = (list) => { const m = {}; for (const x of list) m[x.category] = (m[x.category] || 0) + 1; return Object.entries(m).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)); };

  function publicGet(path) {
    const m = /^\/public\/cms\/(learn|articles)(?:\/([^/]+))?$/.exec(path);
    if (!m) return { status: 404, body: { error: 'Page not found' } };
    const kind = m[1], list = sortPub(kind, published(kind));
    if (!m[2]) return { status: 200, body: { items: list.map(card), categories: categories(list) } };
    const slug = decodeURIComponent(m[2]);
    const i = SLUG.test(slug) ? list.findIndex((x) => x.slug === slug) : -1;
    if (i < 0) return { status: 404, body: { error: 'Page not found' } };
    const it = list[i];
    const rel = list.filter((x) => x.id !== it.id).sort((a, b) => (b.category === it.category) - (a.category === it.category)).slice(0, 3);
    return { status: 200, body: { item: full(it), related: rel.map(card), prev: kind === 'learn' && list[i - 1] ? card(list[i - 1]) : null, next: kind === 'learn' && list[i + 1] ? card(list[i + 1]) : null } };
  }

  function reply(res, r) {
    const h = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': r.status === 200 ? 'public, max-age=20' : 'no-store' };
    res.writeHead(r.status, h); res.end(JSON.stringify(r.body));
  }

  function serveImage(req, res, id) {
    const r = ID.test(id) ? st.images[id] : null;
    const head = { 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'", 'cross-origin-resource-policy': 'cross-origin' };
    let buf = null; try { buf = r && fs.readFileSync(imgFile(r)); } catch { buf = null; }
    if (!r || !buf) { res.writeHead(404, { ...head, 'content-type': 'text/plain', 'cache-control': 'no-store' }); return res.end('Not found'); }
    if (req.headers['if-none-match'] === '"' + id + '"') { res.writeHead(304, { ...head, etag: '"' + id + '"' }); return res.end(); }
    res.writeHead(200, { ...head, 'content-type': r.mime, 'content-length': buf.length, etag: '"' + id + '"', 'cache-control': 'public, max-age=31536000, immutable', 'content-disposition': 'inline' });
    if (req.method === 'HEAD') return res.end();
    res.end(buf);
  }

  async function upload(req) {
    const t = now(), tooBig = () => err(413, 'This picture is too large (up to ' + Math.round(MAX_IMAGE / MB) + ' MB). The editor makes pictures smaller by itself; try a smaller file.');
    if (Object.values(st.images).filter((r) => t - r.at < 36e5).length >= UPLOADS_PER_HOUR) { req.resume(); throw err(429, 'Too many pictures in the last hour. Please wait a little.'); }
    if (Number(req.headers['content-length'] || 0) > MAX_IMAGE) { req.resume(); throw tooBig(); }
    let buf; try { buf = await readBody(req, MAX_IMAGE); } catch (e) { if (e.status === 413) { req.resume(); throw tooBig(); } throw err(400, 'The upload was interrupted. Try again.'); }
    const info = sniff(buf.subarray(0, 16));  // the kind of file is decided by its first bytes, never by what the browser says it is
    if (!info || info.kind !== 'image') throw err(415, 'Only pictures (JPG, PNG, WebP or GIF) can be uploaded.');
    const id = crypto.randomBytes(16).toString('hex'), d = dims(buf, info.mime);
    const r = { id, ext: info.ext, mime: info.mime, size: buf.length, w: d.w, h: d.h, at: t };
    fs.writeFileSync(imgFile(r), buf);
    st.images[id] = r; touch();
    return { image: { id, mime: r.mime, size: r.size, w: r.w, h: r.h } };
  }

  // Pictures that no page uses (an upload that was never saved, or a picture that was replaced) are removed after a day.
  function sweep() {
    const used = new Set(); for (const it of Object.values(st.items)) for (const id of refs(it)) used.add(id);
    let n = 0;
    for (const r of Object.values(st.images)) if (!used.has(r.id) && now() - r.at > GRACE) { try { fs.unlinkSync(imgFile(r)); } catch { /* already gone */ } delete st.images[r.id]; n++; }
    if (n) touch();
    return n;
  }
  (globalThis.__hourly ||= []).push(sweep);

  // ---------- admin calls: POST /admin/cms/<action> (the caller has already checked that this is an admin) ----------
  function admin(u, b) {
    const ok = (body) => ({ status: 200, body });
    try {
      switch (u) {
        case '/admin/cms/list': {
          const kind = kindOf(b.kind), all = Object.values(st.items).filter((x) => x.kind === kind);
          all.sort(kind === 'learn' ? (a, c) => (a.order || 0) - (c.order || 0) : (a, c) => c.createdAt - a.createdAt);
          return ok({ items: all.map(adminCard), categories: categories(all).map((c) => c.name) });
        }
        case '/admin/cms/get': { const it = st.items[String(b.id)]; if (!it) throw err(404, 'This page no longer exists.'); return ok({ item: adminItem(it) }); }
        case '/admin/cms/save': return ok(save(b));
        case '/admin/cms/status': {
          const it = st.items[String(b.id)]; if (!it) throw err(404, 'This page no longer exists.');
          const to = b.status === 'published' ? 'published' : 'draft';
          if (to === 'published') save({ kind: it.kind, item: { ...it, status: 'published' } }); // the same checks as a normal publish
          else { it.status = 'draft'; it.updatedAt = now(); touch(); }
          return ok({ item: adminCard(st.items[it.id]) });
        }
        case '/admin/cms/delete': { const it = st.items[String(b.id)]; if (!it) throw err(404, 'This page no longer exists.'); delete st.items[it.id]; touch(); return ok({ ok: true }); }
        case '/admin/cms/reorder': { // lessons only: the order of the list on the Learning page
          const ids = arr(b.ids).map(String); let n = 1;
          for (const id of ids) { const it = st.items[id]; if (it && it.kind === 'learn') it.order = n++; }
          touch(); return ok({ ok: true });
        }
        default: return null;
      }
    } catch (e) { return { status: e.status || 400, body: { error: e.message } }; }
  }

  return { publicGet, reply, serveImage, upload, admin, sweep, flush, dims, slugify };
};
module.exports.dims = dims;
module.exports.slugify = slugify;
