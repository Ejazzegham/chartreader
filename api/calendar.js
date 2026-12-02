// Vercel serverless function: the economic calendar for the website, at /api/calendar.
// The free Forex Factory feed (nfs.faireconomy.media) refuses Cloudflare Worker addresses with HTTP 429, so the website asks Vercel instead.
// Vercel's edge keeps the answer for 30 minutes (s-maxage), so the feed is read only a few times an hour however many people open the page.
// If the feed fails, the last good copy kept in memory (up to 12 hours old) is served instead of an error.
const FEED = 'https://nfs.faireconomy.media/ff_calendar_thisweek.json';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const FRESH = 30 * 60e3, STALE = 12 * 3600e3;
let last = { at: 0, body: '' };

module.exports = async function handler(req, res) {
  const send = (code, body, cache) => {
    res.statusCode = code;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('cache-control', cache);
    res.end(body);
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, JSON.stringify({ error: 'GET only' }), 'no-store');
  if (last.body && Date.now() - last.at < FRESH) return send(200, last.body, 'public, s-maxage=1800, stale-while-revalidate=43200');
  try {
    const r = await fetch(FEED, { headers: { 'user-agent': UA, accept: 'application/json', 'accept-language': 'en-US,en;q=0.9' }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('feed answered ' + r.status);
    const text = await r.text();
    const list = JSON.parse(text);
    if (!Array.isArray(list) || !list.length) throw new Error('feed returned no events');
    last = { at: Date.now(), body: text };
    return send(200, text, 'public, s-maxage=1800, stale-while-revalidate=43200');
  } catch (e) {
    if (last.body && Date.now() - last.at < STALE) return send(200, last.body, 'public, s-maxage=60'); // old copy is better than an error
    return send(502, JSON.stringify({ error: 'Calendar feed unavailable: ' + (e && e.message ? e.message : 'unknown') }), 'no-store');
  }
};
