// Spike indices: trading against the spike direction is blocked (Boom/DEX UP spike up, Crash/DEX DOWN spike down).
export function spikeBlock(symbol: string, side: 'buy' | 'sell'): string | null {
  const up = /boom|dex\s*\d*\s*up/i.test(symbol), down = /crash|dex\s*\d*\s*(down|dn)/i.test(symbol);
  if (up && side === 'sell') return 'Sell is blocked: this pair spikes upward.';
  if (down && side === 'buy') return 'Buy is blocked: this pair spikes downward.';
  return null;
}
