export { Hub } from './hub.js';
const hub = (env) => env.HUB.get(env.HUB.idFromName('main'));

// Public Learning / Articles pages and their pictures are the only things many strangers read. Serve them from Cloudflare's own cache,
// so a busy page does not spend the Durable Object's request allowance (the pictures are cached for a year, the page data for 20 seconds).
const PUBLIC_READ = /^\/(cms\/img\/|public\/cms\/)/;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/__ping') return new Response('pong');
    if (request.method === 'GET' && PUBLIC_READ.test(url.pathname) && typeof caches !== 'undefined' && caches.default) {
      const cache = caches.default;
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await hub(env).fetch(request);
      if (res.status === 200 && /public/.test(res.headers.get('cache-control') || '')) ctx.waitUntil(cache.put(request, res.clone()));
      return res;
    }
    return hub(env).fetch(request);
  },
  // Every 5 minutes: make sure the background alarm is running (it stops by itself when nobody has alerts on).
  scheduled: (_event, env) => hub(env).fetch('https://hub/__wake'),
};
