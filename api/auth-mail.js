// Vercel serverless function: sends the branded account emails (reset password, confirm email, change email).
// The website reaches it at /mailer (see vercel.json); the phone app at https://www.poireader.com/mailer.
// Needs these Vercel environment variables (see .env.example):
//   FIREBASE_PROJECT_ID, FIREBASE_SERVICE_ACCOUNT, AUTH_PAGE_URL, MAIL_FROM, and RESEND_API_KEY or BREVO_API_KEY
const crypto = require('crypto');
const makeAuthMail = require('../mail/authmail');

const PROJECT = () => String(process.env.FIREBASE_PROJECT_ID || '').trim();
const JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const subtle = crypto.webcrypto.subtle;
let certs = { at: 0, keys: {} };

const upstream = (url, opts = {}, ms = 15000) => fetch(url, { ...opts, signal: AbortSignal.timeout(ms) });

async function cert(kid) {
  const age = Date.now() - certs.at;
  if ((!certs.keys[kid] && age > 60e3) || age > 36e5) {
    const j = await (await upstream(JWK_URL, {}, 10000)).json(), keys = {};
    for (const k of j.keys || []) keys[k.kid] = await subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    certs = { at: Date.now(), keys };
  }
  return certs.keys[kid];
}

// Same check as the Worker: a Firebase ID token is an RS256 JWT signed by Google.
async function verifyFirebase(idToken) {
  const project = PROJECT();
  if (!project) throw new Error('Server is missing FIREBASE_PROJECT_ID');
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw new Error('Please log in again');
  let h, p;
  try { h = JSON.parse(Buffer.from(parts[0], 'base64url')); p = JSON.parse(Buffer.from(parts[1], 'base64url')); } catch { throw new Error('Please log in again'); }
  const key = h.alg === 'RS256' && h.kid ? await cert(h.kid) : null, now = Date.now() / 1000;
  const ok = !!key && await subtle.verify('RSASSA-PKCS1-v1_5', key, Buffer.from(parts[2], 'base64url'), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok || p.aud !== project || p.iss !== 'https://securetoken.google.com/' + project || !p.sub || !(p.exp > now) || p.iat > now + 300) throw new Error('Login expired, please log in again');
  if (!p.email) throw new Error('This account has no email');
  return p;
}

let am = null;
const mailer = () => (am ||= makeAuthMail({ verifyFirebase, upstream, project: PROJECT() }));

const ORIGINS = ['https://www.poireader.com', 'https://poireader.com'];
module.exports = async (req, res) => {
  const origin = req.headers.origin;
  if (origin && (ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin))) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const b = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
  const kind = String(b.kind || '');
  if (!['reset', 'verify', 'change-email'].includes(kind)) return res.status(404).json({ error: 'Not found' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || '';
  try {
    const r = await mailer().handle('/auth/' + kind, b, ip);
    return res.status(r.status).json(r.body);
  } catch (e) {
    const msg = String((e && e.message) || 'Failed');
    return res.status(/log in|expired|confirm|Login/i.test(msg) ? 401 : 500).json({ error: msg });
  }
};
