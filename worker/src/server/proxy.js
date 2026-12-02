// Read-only proxy for the website. Browsers block most third-party sites (CORS), so the website asks this server
// (GET /proxy?u=<https url>) and the server reads the page for it. Only the sites listed below are allowed, over https,
// so it cannot be used to reach anything else. Answers are cached for 20 s and each visitor gets 240 requests per minute.
const HOSTS = [
  'query1.finance.yahoo.com', 'query2.finance.yahoo.com',   // backup prices (forex, metals, DXY, oil)
  'api.gold-api.com',                                       // real-time SPOT gold / silver: the independent check for the Yahoo spot price
  'nfs.faireconomy.media',                                  // economic calendar
  'api.alternative.me',                                     // fear & greed
  'min-api.cryptocompare.com', 'www.coindesk.com', 'cointelegraph.com', 'news.google.com', 'www.fxstreet.com', 'www.investing.com', // headlines
];
const UA = 'Mozilla/5.0 (compatible; PoiReader/1.0)';
// The calendar feed turns away unknown bots with 403/429, so for that one host the worker sends an ordinary browser identity.
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
// The free calendar feed refuses a server that asks too often (HTTP 429), so it is kept 30 minutes instead of 20 seconds.
// If the feed fails or says 429 later, the last good copy (up to 12 hours old) is served instead of an error.
const LONG = { 'nfs.faireconomy.media': 30 * 60e3 };
const STALE = 12 * 3600e3;
const BAD_TTL = 5 * 60e3; // a symbol the source does not know (404) is remembered for 5 minutes so the page stops asking again and again

module.exports = function makeProxy({ hosts = HOSTS, allowHttp = false, ttl = 20e3, maxBytes = 2e6, perMin = 240 } = {}) {
  const cache = new Map(), hits = new Map(), flying = new Map();
  const ttlOf = (u) => LONG[u.hostname] ?? ttl;
  const ok = (u) => (u.protocol === 'https:' || (allowHttp && u.protocol === 'http:')) && hosts.includes(u.hostname);
  let sweptAt = Date.now(); const sweep = () => { const n = Date.now(); if (n - sweptAt < 60e3) return; sweptAt = n; for (const [k, v] of cache) if (n - v.at > (v.bad ? BAD_TTL : Math.max(ttl, STALE))) cache.delete(k); hits.clear(); };

  // Returns true when it answered the request (so the caller stops), false when the request is not for the proxy.
  return async function proxy(req, res) {
    if (!req.url.startsWith('/proxy?') || (req.method !== 'GET' && req.method !== 'HEAD')) return false;
    const out = (code, type, body, extra = {}) => { res.writeHead(code, { 'content-type': type, 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=10', ...extra }); res.end(body); return true; };
    const fail = (code, msg) => out(code, 'application/json', JSON.stringify({ error: msg }));
    const ip = String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    sweep();
    let u; try { u = new URL(new URL(req.url, 'http://x').searchParams.get('u') || ''); } catch { return fail(400, 'Bad address'); }
    if (!ok(u)) return fail(403, 'This site is not allowed');
    const key = u.href, hit = cache.get(key), life = hit && hit.bad ? BAD_TTL : ttlOf(u);
    // Answers already in the cache cost nothing, so they are never counted against the visitor's limit.
    if (hit && Date.now() - hit.at < life) return out(hit.code || 200, hit.type, hit.body);
    // The long-cached calendar feed is also exempt: one real request per 30 minutes is shared by everybody.
    if (!(u.hostname in LONG)) {
      const n = (hits.get(ip) || 0) + 1; hits.set(ip, n);
      if (n > perMin) return fail(429, 'Too many requests. Wait a minute.');
    }
    const stale = () => (hit && !hit.bad && Date.now() - hit.at < STALE ? out(200, hit.type, hit.body, { 'x-poireader-stale': '1' }) : null);
    try {
      // one visitor at a time reads the site; everyone else asking for the same address at the same moment shares that answer
      let job = flying.get(key);
      if (!job) {
        job = (async () => {
          let r, url = u; // follow up to 3 redirects, checking every hop against the list
          for (let i = 0; i <= 3; i++) {
            r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': url.hostname in LONG ? BROWSER_UA : UA, accept: 'application/json, application/rss+xml, application/xml, text/xml, */*', ...(url.hostname in LONG ? { 'accept-language': 'en-US,en;q=0.9' } : {}) }, signal: AbortSignal.timeout(10000) });
            if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), url); if (!ok(url)) return { code: 502, err: 'Redirected to a site that is not allowed' }; continue; }
            break;
          }
          const buf = Buffer.from(await r.arrayBuffer());
          if (buf.length > maxBytes) return { code: 502, err: 'Answer too large' };
          const type = r.headers.get('content-type') || 'text/plain';
          if (r.ok) { cache.set(key, { at: Date.now(), type, body: buf }); if (cache.size > 300) cache.delete(cache.keys().next().value); }
          else if (r.status === 404) cache.set(key, { at: Date.now(), type, body: buf, bad: true, code: 404 });
          return { code: r.status, type, buf };
        })().finally(() => flying.delete(key));
        flying.set(key, job);
      }
      const a = await job;
      if (a.err) return stale() || fail(a.code, a.err);
      if (a.code >= 400) return stale() || out(a.code, a.type, a.buf);
      return out(a.code, a.type, a.buf);
    } catch (e) { return stale() || fail(504, e.name === 'TimeoutError' ? 'The site took too long to answer' : 'Could not reach the site'); }
  };
};
