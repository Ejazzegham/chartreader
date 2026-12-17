import { Platform } from 'react-native';
import * as SecureStore from './secureStore';
import * as Crypto from 'expo-crypto';

// The address of your Cloudflare Worker (the folder `worker/`). After `npx wrangler deploy` it prints this address; paste it here, e.g.
// https://chart-reader-api.YOUR-NAME.workers.dev  (see worker/README.md). Until it is replaced, the app says the server is not set up.
export const SERVER = process.env.EXPO_PUBLIC_API_URL || 'https://poireader-api.chartreader.workers.dev';
export const PAY = { TRON: 'TKvEQSzioWQGZBHdrzSLGWUnmQhJsEHUhA', BSC: '0xd7065772295fb0d563c1c6b00e4464bcd4b03f81' };
export const PLANS = { weekly: 8, monthly: 20 };
// The address people can write to. Emails sent here reach the admin panel (see EMAIL_TO_APP.md in the server folder).
export const SUPPORT_EMAIL = 'bahutechnology@gmail.com';
// The link friends get from "Invite friends" (Settings). Change it to your store page / website.
export const APP_DOWNLOAD_URL = 'https://play.google.com/store/apps/details?id=com.poireader.app';

export type Lic = { token: string; admin: boolean; adminEmail?: boolean; status: 'trial' | 'paid' | 'expired' | 'admin'; entitled: boolean; trialEnd: number; paidUntil: number; now?: number; provisional?: boolean };
export const TRIAL_MS = 3 * 864e5; // same length as the server's TRIAL (worker/src/server/server.js)
export const NO_LIC: Lic = { token: '', admin: false, status: 'expired', entitled: false, trialEnd: 0, paidUntil: 0 };

// ---- trial without the license server ----
// Signing up is done by Firebase (Google), not by our server. When our server is off, the account is created but the server never issued a trial,
// so the app stayed locked. Now the trial is also worked out on the phone from the date Firebase says the account was created (a Google clock,
// not the phone's). It is marked `provisional`: as soon as the server answers, its record replaces it (see refreshLic in store.tsx).
// A provisional license has no session token, so nothing that needs the server (cloud backup, background push, AI proxy) runs until the server is back.
export function localTrial(createdMs: number, now: number): Lic | null {
  if (!isFinite(createdMs) || createdMs <= 0 || !isFinite(now)) return null;
  const start = Math.min(createdMs, now); // an account cannot be created in the future. (A phone clock that is behind is corrected from Firebase's time right after sign-in, see grantLocalTrial in store.tsx.)
  const end = start + TRIAL_MS, left = now < end;
  return { token: '', admin: false, status: left ? 'trial' : 'expired', entitled: left, trialEnd: end, paidUntil: 0, provisional: true };
}
// An error that means "the server could not be reached or is broken" (not "the server said no"). Only these may start a provisional trial.
export const isNetworkError = (e: unknown): boolean => !!(e as any)?.network;

const deviceId = async () => {
  let d = await SecureStore.getItemAsync('device_id');
  if (!d) { d = Crypto.randomUUID(); await SecureStore.setItemAsync('device_id', d); }
  return d;
};
// ---- trusted clock ----
// The trial end is a date. If the app simply trusted the phone's clock, moving the date back would give free days.
// So: (1) the server's clock is used whenever the server answered, (2) the newest time ever seen is remembered and time never runs backwards.
let skew = 0, seen = 0;
const SEEN_KEY = 'seen_at';
export const trustedNow = (): number => { const n = Date.now() + skew; if (n > seen) seen = n; return seen; };
export const syncClock = (serverNow?: number) => { if (typeof serverNow === 'number' && serverNow > 1e12) { skew = serverNow - Date.now(); seen = serverNow; } }; // the server is the authority, also when the phone clock was wrong in the other direction
export async function loadClock() { const v = Number(await SecureStore.getItemAsync(SEEN_KEY).catch(() => '')); if (v > seen) seen = v; }
export const saveClock = () => { SecureStore.setItemAsync(SEEN_KEY, String(trustedNow())).catch(() => {}); };

// The server is the Cloudflare Worker (folder `worker/`). It answers browsers directly (CORS is open), so the website and the phone use the same address.
// The address can still be changed inside the app (Settings > Server address) without an app update.
export const IS_WEB_APP = Platform.OS === 'web';
const DEFAULT_BASE = SERVER;
export const deviceKind: 'web' | 'mobile' = IS_WEB_APP ? 'web' : 'mobile'; // one email may be signed in on one phone and one computer at a time
let base = DEFAULT_BASE;
// Called when the server says this device was signed out because the same email signed in on another device of the same kind.
let onReplaced: ((msg: string) => void) | null = null, replacedFired = 0;
export const setReplacedHandler = (f: ((msg: string) => void) | null) => { onReplaced = f; };
const SERVER_KEY = 'server_url';
export const getServer = () => base;
export async function loadServer() {
  const v = await SecureStore.getItemAsync(SERVER_KEY).catch(() => null);
  if (v) base = v;
}
// Returns an error message, or '' when saved. An empty string resets to the built-in address.
export async function setServer(raw: string): Promise<string> {
  const v = raw.trim().replace(/\/+$/, '');
  if (!v) { base = DEFAULT_BASE; await SecureStore.deleteItemAsync(SERVER_KEY).catch(() => {}); return ''; }
  if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v) && !/^https?:\/\/localhost/i.test(v)) return 'Enter the full address, for example https://your-name.trycloudflare.com';
  base = v; await SecureStore.setItemAsync(SERVER_KEY, v).catch(() => {});
  return '';
}
// The numbers for the home page map: members per country and per city (counts only, nothing personal). Returns null when the server cannot be reached.
export type SignupMapData = {
  total: number; located: number;
  countries: { cc: string; name: string; n: number }[];
  places: { cc: string; city: string; lat: number; lon: number; n: number }[];
  recent?: { t: number; name: string; cc: string }[]; // newest members: first name + last initial, and country
  visitors?: number; visits?: number; online?: number; // visitor counter (older servers do not send these)
  growth?: { members: number; countries: number }; // change over the last 30 days in percent (older servers do not send this)
};
export type VisitCounts = { visitors: number; visits: number; online: number };
// Visitor counter: a random id kept in this browser tells visitors apart (the server stores only a one-way hash of it, no IP, nothing personal).
// The first call of a browser session counts a visit; later calls are only a heartbeat that keeps "online now" fresh. Returns null if the server cannot be reached.
let visitSent = false;
export async function pingVisit(): Promise<VisitCounts | null> {
  if (base.includes('YOUR-SERVER-URL')) return null;
  let vid = '', seen = false;
  try {
    vid = localStorage.getItem('cr_vid') || '';
    if (!vid) { vid = (globalThis as any).crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2); localStorage.setItem('cr_vid', vid); }
    seen = visitSent || sessionStorage.getItem('cr_seen') === '1'; sessionStorage.setItem('cr_seen', '1');
  } catch { vid = vid || Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2); seen = visitSent; }
  visitSent = true;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(base + '/public/visit', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ vid, beat: seen }) });
    const j = await r.json().catch(() => null);
    return r.ok && j && typeof j.visitors === 'number' ? j : null;
  } catch { return null; } finally { clearTimeout(to); }
}

let signupDiag = 'not asked yet';
export const getSignupMapDiag = () => signupDiag; // for the ?mapdebug switch on the website: why the map has no numbers
export async function getSignupMap(range: { from?: number; to?: number } = {}): Promise<SignupMapData | null> {
  if (base.includes('YOUR-SERVER-URL')) { signupDiag = 'no server address set'; return null; }
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
  try {
    const qs = [range.from != null ? 'from=' + range.from : '', range.to != null ? 'to=' + range.to : ''].filter(Boolean).join('&');
    const r = await fetch(base + '/public/signups' + (qs ? '?' + qs : ''), { signal: ctl.signal, });
    const txt = await r.text(); let j: any = null; try { j = JSON.parse(txt); } catch {}
    if (!r.ok) { signupDiag = `${base}/public/signups answered HTTP ${r.status}: ${txt.replace(/\s+/g, ' ').slice(0, 90)}`; return null; }
    if (!j || !Array.isArray(j.countries) || !Array.isArray(j.places)) { signupDiag = 'the answer is not the signup numbers (is the server on the new server.js?): ' + txt.replace(/\s+/g, ' ').slice(0, 90); return null; }
    signupDiag = `ok, ${j.total} members, ${j.countries.length} countries`; return j;
  } catch (e: any) { signupDiag = 'request failed: ' + String(e?.message || e).slice(0, 90); return null; } finally { clearTimeout(to); }
}
// One short line for "technical details" under an error: what was called and what came back, e.g. "POST /community/feed · HTTP 404".
export const errDetail = (e: any): string => (e && e.path ? 'POST ' + e.path + ' · ' + (e.status === 200 ? 'unexpected answer' : e.status ? 'HTTP ' + e.status : 'no answer from the server') : '');
async function post(path: string, body: any, token = '', ms = 25000) {
  const net = (m: string, status = 0) => Object.assign(new Error(m), { network: true, status, path }); // status + path let a screen show the technical detail (HTTP 404 on /community/feed) // marks "server not reachable" so the app can carry on offline (see localTrial)
  if (base.includes('YOUR-SERVER-URL')) throw net('License server is not set up yet. Set the server address in Settings.');
  // A dead tunnel used to leave every screen waiting forever. Give up after 25 s with a message the user can act on.
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  let r: Response;
  try {
    r = await fetch(base + path, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  } catch (e: any) {
    throw net(e?.name === 'AbortError' ? 'The server took too long to answer. Check your connection and try again.' : 'Cannot reach the server. Check your internet connection and try again.');
  } finally { clearTimeout(to); }
  const j = await r.json().catch(() => null);
  // Our server always answers in JSON. An HTML page (a proxy error page) or a 5xx means the server itself is not there.
  if (j === null || r.status >= 500) throw net(r.status >= 500 ? 'The server is having a problem. Try again in a minute.' : 'The server is not running right now. Try again in a minute.', r.status);
  // 'Not found' (no full stop) is the server's catch-all: it does not know this route at all, so it is running an OLD version of server/ (missing the newest files).
  if (r.status === 404 && j.error === 'Not found') throw Object.assign(new Error('The server is out of date and does not have this feature yet. Update and restart the server (the server folder), then try again.'), { network: false, status: 404, path });
  if (!r.ok) {
    const err = Object.assign(new Error(j.error || 'Server error'), { status: r.status, path }, j.code ? { code: String(j.code) } : {});
    if (r.status === 401 && j.code === 'replaced' && onReplaced && Date.now() - replacedFired > 10000) { replacedFired = Date.now(); onReplaced(err.message); } // signs this device out once, with the reason
    throw err;
  }
  return j;
}
// Account emails (reset password, confirm email, change email) in our own design. They are sent by a Netlify Function,
// NOT by the license server, so they work even when your server is switched off.
export const AUTH_MAIL_URL = process.env.EXPO_PUBLIC_AUTH_MAIL_URL || 'https://www.poireader.com/mailer';
// false = never use Firebase's own plain email. If Netlify cannot send, the person sees an error and can try again.
// Website: if our own email design cannot be sent (function not reachable from the browser, server mail not set up), Firebase sends its built-in email instead,
// so "Reset password" and "Confirm email" always work. The phone keeps showing an error (it never needed the fallback).
export const AUTH_MAIL_FIREBASE_FALLBACK = true; // no extra email service: Firebase sends the reset / verify / change-email emails (text set in Firebase console > Authentication > Templates)
// Set EXPO_PUBLIC_BRANDED_MAIL=1 only if you later add Resend/Brevo (see .env). Off = go straight to Firebase's own email, no waiting.
const BRANDED_MAIL = process.env.EXPO_PUBLIC_BRANDED_MAIL === '1';
// 'fallback' = Netlify is not set up / not reachable; the caller decides what to do (see AUTH_MAIL_FIREBASE_FALLBACK).
export const authMail = async (kind: 'reset' | 'verify' | 'change-email', body: any): Promise<'sent' | 'limited' | 'fallback'> => {
  if (!BRANDED_MAIL || AUTH_MAIL_URL.includes('YOUR-SITE')) return 'fallback';
  // The website calls /mailer on its own address (Vercel / Netlify pass it on to the Netlify function), because a browser may not call
  // another site's function unless that function allows it. The phone calls the function directly.
  const url = IS_WEB_APP ? '/mailer' : AUTH_MAIL_URL;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, ...body }) });
    if (r.status === 429) return 'limited';
    if (r.ok) return 'sent';
  } catch { /* the function could not be reached: try the licence server's own mail route below */ } finally { clearTimeout(to); }
  try { await post('/auth/' + kind, body, '', 12000); return 'sent'; } // the server sends the same email when it is set up for it (server/BRANDED_EMAILS.md)
  catch (e: any) { return /too many|limit/i.test(String(e?.message)) ? 'limited' : 'fallback'; }
};
// idToken = the Firebase ID token of the signed-in user; the server verifies it and reads the email from it.
// accountCreated = when Firebase created the account (ms). The server uses it so a trial that already ran offline is not started again from zero.
export const registerLic = async (idToken: string, accountCreated?: number, fresh = false, name = ''): Promise<Lic> => post('/register', { idToken, deviceId: await deviceId(), kind: deviceKind, fresh, ...(accountCreated && accountCreated > 0 ? { accountCreated } : {}), ...(name.trim() ? { name: name.trim().slice(0, 60) } : {}) }); // fresh = the person has just typed their password / used Google here
export type AdminUser = { id?: string; email: string; status: 'paid' | 'trial' | 'expired'; trialEnd: number; paidUntil: number; created: number; last: number };
export type PayStatus = 'review' | 'approved' | 'rejected';
export type AdminPay = { txid: string; pid?: string; email: string; network: string; usd: number; days: number; at: number; status: PayStatus; wallet: string; plan: string; suggest: number; verified: boolean; from: string; note: string; decidedAt: number };
export type AdminStats = { users: number; paid: number; trial: number; expired: number; new24h: number; payments: number; pending: number; chats: number; revenue: number; keySet: boolean; model: string; list: AdminUser[]; pays: AdminPay[] };
export const adminStats = (token: string): Promise<AdminStats> => post('/admin/stats', {}, token);
export const adminGrant = (token: string, email: string, days: number) => post('/admin/grant', { email, days }, token);
// A payment is a CLAIM: the TxID and the wallet it was sent from. The admin approves it; only then are days added.
export const submitPayment = (token: string, network: 'TRON' | 'BSC', txid: string, wallet: string, plan: 'weekly' | 'monthly'): Promise<{ status: 'review'; txid: string }> => post('/pay', { network, txid, wallet, plan }, token);
export type MyPay = { txid: string; network: 'TRON' | 'BSC'; status: PayStatus; usd: number; days: number; at: number; plan: string; note: string };
export const myPayments = (token: string): Promise<{ pays: MyPay[] }> => post('/pay/mine', {}, token);
export const adminPayDecide = (token: string, txid: string, action: 'approve' | 'reject', days?: number, note?: string) => post('/admin/pay/decide', { txid, action, days, note }, token);

// ---- support chat (works while the app is locked, too) ----
export type ChatMedia = { id: string; kind: 'image' | 'video'; mime: string; size: number };
export type ChatMsg = { id: number; from: 'user' | 'admin'; text: string; at: number; via?: string; media?: ChatMedia };
export const supportSend = (token: string, text: string, media = ''): Promise<{ message: ChatMsg }> => post('/support/send', { text, media }, token);
// Photo / video of the chat. The file is sent as raw bytes (not base64 inside JSON), so a video of 25 MB does not become 33 MB of text.
export const mediaUrl = (m: ChatMedia) => `${base}/media/${m.id}`;
export const MEDIA_HEADERS = {};
export async function uploadChatMedia(token: string, uri: string): Promise<ChatMedia> {
  if (base.includes('YOUR-SERVER-URL')) throw new Error('License server is not set up yet. Set the server address in Settings.');
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 180000); // a video on a slow mobile line can take minutes
  try {
    const blob = await (await fetch(uri)).blob();
    const r = await fetch(base + '/support/upload', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/octet-stream', Authorization: 'Bearer ' + token }, body: blob });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || (r.status >= 500 ? 'The server is having a problem. Try again in a minute.' : 'Upload failed'));
    return j.media;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('The upload took too long. Check your connection and try again.');
    if (e instanceof TypeError || /Network request failed/i.test(e?.message ?? '')) throw new Error('Cannot reach the server. Check your internet connection and try again.');
    throw e;
  } finally { clearTimeout(to); }
}
export const supportPull = (token: string, since: number): Promise<{ msgs: ChatMsg[]; unread: number; seq: number }> => post('/support/pull', { since }, token);
export const supportRead = (token: string) => post('/support/read', {}, token);
export type Translated = { text: string; from: string; to: string; same: boolean };  // from = English name of the language the text was written in; same = it was already in the target language
export const translateText = (token: string, text: string, to: string): Promise<Translated> => post('/translate', { text, to }, token);
export type ChatThread = { key: string; email: string; name: string; guest: boolean; unread: number; last: { from: 'user' | 'admin'; text: string; at: number } };
export const adminBadge = (token: string): Promise<{ chats: number; pays: number }> => post('/admin/badge', {}, token);
export const adminChats = (token: string): Promise<{ threads: ChatThread[]; unread: number }> => post('/admin/support/list', {}, token);
export const adminChat = (token: string, key: string): Promise<{ key: string; email: string; name: string; phone: string; guest: boolean; msgs: ChatMsg[] }> => post('/admin/support/thread', { key }, token);
export const adminChatReply = (token: string, key: string, text: string, media = ''): Promise<{ message: ChatMsg }> => post('/admin/support/reply', { key, text, media }, token);
export const saveServerKey = (token: string, key: string, model = '') => post('/admin/key', { key, model }, token);

// ---- Content manager: Learning lessons + Articles (worker/src/server/content.js). Admin only; the website reads the same pages. ----
export const cmsCall = (token: string, action: 'list' | 'get' | 'save' | 'status' | 'delete' | 'reorder', body: any): Promise<any> => post('/admin/cms/' + action, body, token);
export const cmsImgUrl = (id: string) => `${base}/cms/img/${id}`;
export type CmsUpload = { id: string; mime: string; size: number; w: number; h: number };
// A picture is sent as raw bytes (not base64 inside JSON). The browser has already made it smaller (src/cms/upload.ts).
export async function uploadCmsImage(token: string, blob: Blob): Promise<CmsUpload> {
  if (base.includes('YOUR-SERVER-URL')) throw new Error('License server is not set up yet. Set the server address in Settings.');
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 120000);
  try {
    const r = await fetch(base + '/admin/cms/upload', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/octet-stream', Authorization: 'Bearer ' + token }, body: blob });
    const j = await r.json().catch(() => ({}));
    if (r.status === 404 && j.error === 'Not found') throw new Error('The server is out of date and does not have the content manager yet. Deploy the Worker (npx wrangler deploy), then try again.');
    if (!r.ok) throw new Error(j.error || (r.status >= 500 ? 'The server is having a problem. Try again in a minute.' : 'Upload failed'));
    return j.image;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('The upload took too long. Check your connection and try again.');
    if (e instanceof TypeError) throw new Error('Cannot reach the server. Check your internet connection and try again.');
    throw e;
  } finally { clearTimeout(to); }
}


// ---- cloud backup + profile (stored on the server, tied to the person, so it survives an uninstall) ----
export type CloudGet = { data: any | null; updatedAt: number; profile: { name: string; phone: string } };
// Community (server/community.js): every call needs the logged-in session token. Errors carry the server's message ("You are posting very fast...").
export const communityCall = (token: string, path: string, body: any = {}): Promise<any> => post('/community/' + path, body, token);
export const cloudGet = (token: string): Promise<CloudGet> => post('/sync/get', {}, token);
export const cloudPut = (token: string, data: any): Promise<{ ok: boolean; updatedAt: number }> => post('/sync/put', { data }, token);
export const profilePut = (token: string, name: string, phone: string): Promise<{ ok: boolean; name: string; phone: string }> => post('/profile/put', { name, phone }, token);
export const accountDelete = (token: string, idToken: string): Promise<{ ok: boolean }> => post('/account/delete', { idToken }, token);

// ---- background alerts (push notifications sent by the server while the app is closed) ----
export const pushRegister = (token: string, expoToken: string) => post('/push/register', { token: expoToken }, token);
export const pushUnregister = (token: string, expoToken: string) => post('/push/unregister', { token: expoToken }, token);
export const pushTest = (token: string) => post('/push/test', {}, token);
export const alertsSync = (token: string, body: { alerts?: any[]; scan?: any }): Promise<{ ok: boolean; fired: string[]; scanner: boolean }> => post('/alerts/sync', body, token);

// ---- notification inbox: everything the server sent, so a push that arrived while the app was closed (or was swiped away) is still in the bell ----
// setups: the A / A+ setups behind a scanner notification (entry, stop, 3 targets). The app copies them into the Journal.
export type InboxSetup = { symId: string; name: string; side: 'buy' | 'sell'; entry: number; sl: number; tps: number[]; score: number; grade: string; basis?: string; zone?: [number, number]; why?: string[]; tf?: number | string };
export type InboxItem = { id: number; at: number; title: string; body: string; type: string; sym?: string; setups?: InboxSetup[] };
export const inboxPull = (token: string, since: number): Promise<{ items: InboxItem[]; seq: number; ack: number; unread: number }> => post('/inbox/pull', { since }, token);
export const inboxAck = (token: string, upTo: number): Promise<{ ok: boolean; unread: number }> => post('/inbox/ack', { upTo }, token);

// ---- ad credits (server: worker/src/server/credits.js) ----
// 3 completed rewarded ads = 1 credit. 1 credit = one analysis (one method on one pair) or one scanner run. Only for people without a running trial / paid plan.
export type CreditView = {
  balance: number; progress: number; perCredit: number; maxBalance: number; adsToday: number; maxAdsPerDay: number; adsLeftToday: number;
  cooldownMs: number; unlockMinutes: number; unlocks: Record<string, number>; now: number; granted?: boolean; charged?: boolean; premium?: boolean;
};
export type AdProvider = 'admob' | 'gpt' | 'sim';
export const creditsGet = (token: string): Promise<CreditView> => post('/credits/get', {}, token);
export const creditAdStart = (token: string, provider: AdProvider): Promise<CreditView & { nonce: string; minMs: number }> => post('/credits/ad/start', { provider }, token);
export const creditAdComplete = (token: string, nonce: string): Promise<CreditView> => post('/credits/ad/complete', { nonce }, token);
export const creditSpend = (token: string, kind: 'analysis' | 'scanner', key = ''): Promise<CreditView> => post('/credits/spend', { kind, key }, token);
export const adminCreditGrant = (token: string, email: string, credits: number): Promise<{ ok: boolean; balance: number }> => post('/admin/credits/grant', { email, credits }, token);
