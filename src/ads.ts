import { ADS } from './adsConfig';
import type { AdProvider } from './license';

// The website project is built for the browser (ads.web.ts). This file is what a native build of THIS project would use: it has no ad network, so it says "not available".
// (The phone app project has its own version of this file with Google AdMob.)
export type AdResult = 'earned' | 'closed' | 'unavailable' | 'error';
export const adProvider = (): AdProvider => (ADS.simulate ? 'sim' : 'admob');
export const adsConfigured = (): boolean => ADS.simulate;
export async function showRewardedAd(o: { nonce: string; minMs: number }): Promise<AdResult> {
  if (ADS.simulate) { await new Promise((r) => setTimeout(r, o.minMs + 600)); return 'earned'; }
  return 'unavailable';
}
