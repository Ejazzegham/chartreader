// Ad credits. People without a paid plan (or a running trial) can earn credits by watching rewarded ads, and spend them on the two metered tools.
//   - 3 completed ads  = 1 credit                                   (PER_CREDIT)
//   - 1 credit         = ONE analysis (one method on one pair, open for UNLOCK_MS) OR ONE scanner run
// The balance lives HERE, on the server, tied to the person, so reinstalling the app or switching between the phone and the website changes nothing.
// How an ad is counted:
//   1. /credits/ad/start    -> the server hands out a one-time code (nonce) and remembers when it did.
//   2. the app shows the ad  (Google AdMob on the phone, Google Ad Manager on the website)
//   3. /credits/ad/complete -> only accepted when the code is the right one, unused, young enough, and the minimum watch time has really passed (server clock).
// Limits that keep it fair: a daily cap of ads, a short pause between two ads, a maximum balance, one pending ad at a time.
// NOTE: the server cannot see inside the ad player. To make a faked "complete" call worthless, switch on AdMob server-side verification later (see CREDITS.md).
const KINDS = ['analysis', 'scanner'];
const PROVIDERS = ['admob', 'gpt', 'sim'];
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
const cleanKey = (v) => String(v || '').replace(/[^\w.\-:|]/g, '').slice(0, 60);

module.exports = function credits({ db, save, isLive = () => false, now = Date.now, env = process.env, cfg = {} }) {
  const num = (name, dflt) => { const v = Number(env[name]); return Number.isFinite(v) && v > 0 ? v : dflt; };
  const C = {
    PER_CREDIT: num('CREDIT_ADS_PER_CREDIT', 3),            // ads for one credit
    MAX_ADS_DAY: num('CREDIT_MAX_ADS_PER_DAY', 15),         // completed ads per person per UTC day (15 ads = 5 credits)
    MAX_BAL: num('CREDIT_MAX_BALANCE', 10),                 // the balance never grows past this
    MIN_WATCH_MS: num('CREDIT_AD_MIN_SECONDS', 8) * 1000,   // an ad cannot be "completed" sooner than this after it started
    COOLDOWN_MS: num('CREDIT_AD_COOLDOWN_SECONDS', 10) * 1000, // pause between the end of one ad and the next one
    NONCE_TTL_MS: 10 * 60e3,                                // a started ad must be completed within this time
    UNLOCK_MS: num('CREDIT_UNLOCK_MINUTES', 30) * 60e3,     // one analysis credit keeps that method + pair open this long
    ALLOW_SIM: env.CREDIT_ALLOW_SIM === '1',                // test mode: lets the app "watch" a fake ad. NEVER switch on in production.
    ...cfg,
  };
  const err = (msg, status = 400, code = '') => Object.assign(new Error(msg), { status, code });

  const rec = (p) => {
    const c = (p.cr ||= { bal: 0, prog: 0, day: '', ads: 0, last: 0, pend: null, unlocks: {}, earned: 0, spent: 0 });
    const t = now(), d = dayKey(t);
    if (c.day !== d) { c.day = d; c.ads = 0; }
    for (const [k, exp] of Object.entries(c.unlocks || {})) if (exp <= t) delete c.unlocks[k]; // closed analyses disappear
    return c;
  };
  const person = (s) => { const p = db.people[s.pid]; if (!p || p.deleted) throw err('Account not found. Log in again.', 401); return p; };
  const view = (p, extra = {}) => {
    const c = rec(p), t = now();
    return {
      balance: c.bal, progress: c.prog, perCredit: C.PER_CREDIT, maxBalance: C.MAX_BAL,
      adsToday: c.ads, maxAdsPerDay: C.MAX_ADS_DAY, adsLeftToday: Math.max(0, C.MAX_ADS_DAY - c.ads),
      cooldownMs: Math.max(0, c.last + C.COOLDOWN_MS - t), unlockMinutes: Math.round(C.UNLOCK_MS / 60e3),
      unlocks: { ...c.unlocks }, now: t, ...extra,
    };
  };
  const hasUnlock = (pid) => { const p = db.people[pid]; if (!p || p.deleted || !p.cr) return false; return Object.keys(rec(p).unlocks).length > 0; };

  function adStart(s, b) {
    const p = person(s);
    if (isLive(s)) throw err('Your plan already includes everything. You do not need credits.', 400, 'premium');
    const c = rec(p), t = now(), provider = String(b.provider || '');
    if (!PROVIDERS.includes(provider) || (provider === 'sim' && !C.ALLOW_SIM)) throw err('This ad type is not available.', 400, 'provider');
    if (c.bal >= C.MAX_BAL) throw err(`You already have the maximum of ${C.MAX_BAL} credits. Use one first.`, 400, 'max_balance');
    if (c.ads >= C.MAX_ADS_DAY) throw err(`Daily ad limit reached (${C.MAX_ADS_DAY} ads). Come back tomorrow.`, 429, 'daily_limit');
    const wait = c.last + C.COOLDOWN_MS - t;
    if (wait > 0) throw err(`Next ad is ready in ${Math.ceil(wait / 1000)} s.`, 429, 'cooldown');
    const nonce = require('crypto').randomBytes(16).toString('hex');
    c.pend = { nonce, at: t, provider }; save();
    return { nonce, minMs: C.MIN_WATCH_MS, ...view(p) };
  }

  function adComplete(s, b) {
    const p = person(s), c = rec(p), t = now(), x = c.pend, given = String(b.nonce || '');
    if (!x || x.nonce.length !== given.length || !require('crypto').timingSafeEqual(Buffer.from(x.nonce), Buffer.from(given))) throw err('This ad could not be confirmed. Please try again.', 400, 'bad_nonce');
    c.pend = null; // one code, one use (also when the check below refuses it)
    if (t - x.at > C.NONCE_TTL_MS) { save(); throw err('This ad took too long. Please try again.', 400, 'expired'); }
    if (t - x.at < C.MIN_WATCH_MS) { save(); throw err('The ad was closed too early, so it was not counted.', 400, 'too_fast'); }
    if (c.ads >= C.MAX_ADS_DAY) { save(); throw err(`Daily ad limit reached (${C.MAX_ADS_DAY} ads). Come back tomorrow.`, 429, 'daily_limit'); }
    c.ads += 1; c.last = t; c.prog += 1;
    let granted = false;
    if (c.prog >= C.PER_CREDIT) { c.prog = 0; if (c.bal < C.MAX_BAL) { c.bal += 1; c.earned += 1; granted = true; } }
    save();
    return view(p, { granted });
  }

  // kind 'analysis' needs `key` (method + pair, e.g. "ict|frxEURUSD"). Asking again for a key that is still open costs nothing (double tap, page reload).
  function spend(s, b) {
    const p = person(s), kind = String(b.kind || '');
    if (!KINDS.includes(kind)) throw err('Unknown credit use.');
    if (isLive(s)) return view(p, { charged: false, premium: true });
    const c = rec(p), t = now();
    if (kind === 'analysis') {
      const key = cleanKey(b.key); if (!key) throw err('Missing analysis name.');
      if (c.unlocks[key] > t) return view(p, { charged: false });
      if (c.bal < 1) throw err('You have no credits left. Watch 3 short ads to earn one.', 402, 'no_credit');
      c.bal -= 1; c.spent += 1; c.unlocks[key] = t + C.UNLOCK_MS;
      // keep the list short: the 6 newest open analyses only
      const keys = Object.keys(c.unlocks); if (keys.length > 6) for (const k of keys.sort((a, z) => c.unlocks[a] - c.unlocks[z]).slice(0, keys.length - 6)) delete c.unlocks[k];
      save(); return view(p, { charged: true });
    }
    if (c.bal < 1) throw err('You have no credits left. Watch 3 short ads to earn one.', 402, 'no_credit');
    c.bal -= 1; c.spent += 1; save();
    return view(p, { charged: true });
  }

  // support / gifts / refunds: the admin adds (or takes away) credits
  function grant(pid, n) {
    const p = db.people[pid]; if (!p) throw err('No user with that email', 404);
    const c = rec(p); c.bal = Math.max(0, Math.min(C.MAX_BAL, c.bal + Math.trunc(Number(n) || 0))); save();
    return { ok: true, balance: c.bal };
  }

  function handle(u, b, s) {
    if (u === '/credits/get') return { status: 200, body: view(person(s), { premium: isLive(s) }) };
    if (u === '/credits/ad/start') return { status: 200, body: adStart(s, b) };
    if (u === '/credits/ad/complete') return { status: 200, body: adComplete(s, b) };
    if (u === '/credits/spend') return { status: 200, body: spend(s, b) };
    return null;
  }
  return { handle, hasUnlock, grant, config: C };
};
