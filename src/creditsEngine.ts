import { useCallback, useEffect, useRef, useState } from 'react';
import { creditsGet, creditAdStart, creditAdComplete, creditSpend, CreditView } from './license';
import { showRewardedAd, adProvider, adsConfigured } from './ads';

// ---------------------------------------------------------------------------------------------------------------------
// Ad credits on the screen side. The server (worker/src/server/credits.js) owns the numbers; this file only asks, shows the ad and remembers the answer.
//   3 rewarded ads = 1 credit.  1 credit = ONE analysis (one method on one pair, stays open while you work on it) or ONE scanner run.
//   Only people WITHOUT a running trial / paid plan are metered (`mode`). Everybody else sees no change at all.
// ---------------------------------------------------------------------------------------------------------------------
export type AdOutcome = { ok: boolean; granted?: boolean; progress?: number; msg?: string };
// Same cleaning as the server (credits.js cleanKey), so the key the screen asks for is the key the server remembers.
const norm = (k: string) => String(k).replace(/[^\w.\-:|]/g, '').slice(0, 60);
export const NEEDS_CREDIT = '__earn'; // returned by spendAnalysis / spendScan when there is no credit left (the earn sheet opens by itself)

export type CreditsApi = {
  mode: boolean;                       // true: this person has no premium access, so analysis and the scanner cost credits
  available: boolean;                  // the server answered at least once, so the numbers on screen are real
  view: CreditView | null;
  balance: number; progress: number; perCredit: number;
  anyOpen: boolean;                    // at least one paid analysis is still open (the AI proxy of the server accepts the session then)
  busy: boolean;                       // an ad is being loaded or shown
  adsReady: boolean;                   // an ad network is set up in adsConfig.ts
  sheet: boolean; openEarn: () => void; closeEarn: () => void;
  cooldownLeft: () => number;          // ms until the next ad may start
  isOpen: (key: string) => boolean;    // this analysis is paid for and still open
  openMinutes: (key: string) => number;
  spendAnalysis: (key: string) => Promise<string>; // '' = go ahead; NEEDS_CREDIT = no credit (sheet opens); anything else = a message to show
  spendScan: () => Promise<string>;
  watchAd: () => Promise<AdOutcome>;
  refresh: () => Promise<void>;
};

const OFF: CreditsApi = {
  mode: false, available: false, view: null, balance: 0, progress: 0, perCredit: 3, anyOpen: false, busy: false, adsReady: false, sheet: false,
  openEarn: () => {}, closeEarn: () => {}, cooldownLeft: () => 0, isOpen: () => true, openMinutes: () => 0,
  spendAnalysis: async () => '', spendScan: async () => '', watchAd: async () => ({ ok: false }), refresh: async () => {},
};
export const NO_CREDITS = OFF;

export function useCreditEngine({ token, loggedIn, live }: { token: string; loggedIn: boolean; live: boolean }): CreditsApi {
  const mode = loggedIn && !live;
  const [view, setView] = useState<CreditView | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [, bump] = useState(0);
  const skew = useRef(0), viewAt = useRef(0), busyRef = useRef(false), tokRef = useRef(token);
  tokRef.current = token;

  const apply = useCallback((v: CreditView) => {
    if (typeof v.now === 'number' && v.now > 1e12) skew.current = v.now - Date.now(); // the server clock decides when an open analysis ends
    viewAt.current = Date.now(); setView(v);
  }, []);
  const refresh = useCallback(async () => {
    const tk = tokRef.current; if (!tk) return;
    try { apply(await creditsGet(tk)); } catch { /* offline: the old numbers stay, the next action says what is wrong */ }
  }, [apply]);

  useEffect(() => { if (!mode) { setView(null); setSheet(false); return; } if (token) refresh(); }, [mode, token]);
  useEffect(() => { if (sheet && mode) refresh(); }, [sheet]);

  const nowSrv = () => Date.now() + skew.current;
  const isOpen = useCallback((key: string) => !mode || ((view?.unlocks?.[norm(key)] ?? 0) > nowSrv()), [mode, view]);
  const openMinutes = useCallback((key: string) => Math.max(0, Math.ceil(((view?.unlocks?.[norm(key)] ?? 0) - nowSrv()) / 60000)), [view]);
  // when an open analysis runs out the screen must lock again by itself
  useEffect(() => {
    if (!mode || !view) return;
    const ends = Object.values(view.unlocks || {}).filter((x) => x > nowSrv());
    if (!ends.length) return;
    const t = setTimeout(() => bump((n) => n + 1), Math.max(500, Math.min(...ends) - nowSrv() + 300));
    return () => clearTimeout(t);
  }, [view, mode]);

  const spend = useCallback(async (kind: 'analysis' | 'scanner', key = ''): Promise<string> => {
    if (!mode) return '';
    const tk = tokRef.current;
    if (!tk) return 'Credits need a connection to the server. Check your internet and try again in a moment.';
    try { apply(await creditSpend(tk, kind, key)); return ''; }
    catch (e: any) {
      if (e?.code === 'no_credit') { setSheet(true); refresh(); return NEEDS_CREDIT; }
      return String(e?.message || 'Could not use a credit. Try again.');
    }
  }, [mode, apply, refresh]);
  const spendAnalysis = useCallback((key: string) => (isOpen(key) ? Promise.resolve('') : spend('analysis', norm(key))), [spend, isOpen]);
  const spendScan = useCallback(() => spend('scanner'), [spend]);

  const watchAd = useCallback(async (): Promise<AdOutcome> => {
    if (busyRef.current) return { ok: false };
    const tk = tokRef.current;
    if (!tk) return { ok: false, msg: 'Credits need a connection to the server. Check your internet and try again in a moment.' };
    busyRef.current = true; setBusy(true);
    try {
      let st; try { st = await creditAdStart(tk, adProvider()); } catch (e: any) { if (e?.code) refresh(); return { ok: false, msg: String(e?.message || 'Could not start the ad.') }; }
      const r = await showRewardedAd({ nonce: st.nonce, minMs: st.minMs });
      if (r === 'unavailable') return { ok: false, msg: 'No ad is available right now. Check your connection (or turn off your ad blocker) and try again in a minute.' };
      if (r === 'error') return { ok: false, msg: 'The ad could not be played. Please try again.' };
      if (r === 'closed') return { ok: false, msg: 'The ad was closed before the end, so it was not counted. Watch it to the end to earn.' };
      try { const v = await creditAdComplete(tk, st.nonce); apply(v); return { ok: true, granted: !!v.granted, progress: v.progress }; }
      catch (e: any) { refresh(); return { ok: false, msg: String(e?.message || 'The ad could not be confirmed.') }; }
    } finally { busyRef.current = false; setBusy(false); }
  }, [apply, refresh]);

  if (!mode) return OFF;
  return {
    mode, available: !!view, view, balance: view?.balance ?? 0, progress: view?.progress ?? 0, perCredit: view?.perCredit ?? 3, anyOpen: Object.values(view?.unlocks || {}).some((x) => x > nowSrv()), busy, adsReady: adsConfigured(),
    sheet, openEarn: () => setSheet(true), closeEarn: () => setSheet(false),
    cooldownLeft: () => (view ? Math.max(0, view.cooldownMs - (Date.now() - viewAt.current)) : 0),
    isOpen, openMinutes, spendAnalysis, spendScan, watchAd, refresh,
  };
}
