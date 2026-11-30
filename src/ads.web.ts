import { ADS } from './adsConfig';
import type { AdProvider } from './license';

// Rewarded ads on the website: Google Ad Manager "rewarded" out-of-page format, loaded with the Google Publisher Tag (GPT).
// The ad is only shown after the person agrees (they tapped "Watch ad"); the reward is granted when GPT says so, and the server then checks the minimum watch time.
export type AdResult = 'earned' | 'closed' | 'unavailable' | 'error';
export const adProvider = (): AdProvider => (ADS.simulate ? 'sim' : 'gpt');
export const adsConfigured = (): boolean => ADS.simulate || !!ADS.gptAdUnitPath;

const g = globalThis as any;
let loading: Promise<boolean> | null = null;
function loadGpt(): Promise<boolean> {
  if (g.googletag && g.googletag.apiReady) return Promise.resolve(true);
  return (loading ||= new Promise<boolean>((resolve) => {
    g.googletag = g.googletag || { cmd: [] };
    const s = document.createElement('script');
    s.async = true; s.src = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
    const to = setTimeout(() => { loading = null; resolve(false); }, 8000);
    s.onload = () => { clearTimeout(to); resolve(true); };
    s.onerror = () => { clearTimeout(to); loading = null; resolve(false); }; // an ad blocker lands here
    document.head.appendChild(s);
  }));
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function showRewardedAd(o: { nonce: string; minMs: number }): Promise<AdResult> {
  if (ADS.simulate) { await wait(o.minMs + 600); return 'earned'; }
  if (!ADS.gptAdUnitPath) return 'unavailable';
  if (!(await loadGpt())) return 'unavailable';
  return new Promise<AdResult>((resolve) => {
    let done = false, shown = false, granted = false, timer: any = null, slot: any = null;
    const finish = (r: AdResult) => {
      if (done) return; done = true; clearTimeout(timer);
      try { if (slot) g.googletag.destroySlots([slot]); } catch {}
      resolve(r);
    };
    g.googletag.cmd.push(() => {
      try {
        const gt = g.googletag;
        slot = gt.defineOutOfPageSlot(ADS.gptAdUnitPath, gt.enums.OutOfPageFormat.REWARDED);
        if (!slot) { finish('unavailable'); return; }
        slot.addService(gt.pubads());
        timer = setTimeout(() => { if (!shown) finish('unavailable'); }, ADS.loadTimeoutMs);
        gt.pubads().addEventListener('rewardedSlotReady', (e: any) => { if (e.slot !== slot) return; shown = true; clearTimeout(timer); e.makeRewardedVisible(); });
        gt.pubads().addEventListener('rewardedSlotGranted', (e: any) => { if (e.slot === slot) granted = true; });
        gt.pubads().addEventListener('rewardedSlotClosed', (e: any) => { if (e.slot === slot) finish(granted ? 'earned' : 'closed'); });
        gt.pubads().addEventListener('slotRenderEnded', (e: any) => { if (e.slot === slot && e.isEmpty && !shown) finish('unavailable'); });
        gt.enableServices();
        gt.display(slot);
      } catch { finish('error'); }
    });
  });
}
