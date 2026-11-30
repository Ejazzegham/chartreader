// @ts-nocheck  (calls the Node proxy module directly)
// The website reads gold-api.com (real-time spot gold / silver) through the app's own server proxy, so that host must be on the allow-list.
// Also: the small "Price source" label under the chart says what the number really is.
// Run: npx tsx --tsconfig tests/tsconfig.json tests/spotsource.test.ts
import makeProxy from '../worker/src/server/proxy.js';
import { sourceLabel } from '../src/markets';
import { resetFutGap } from '../src/fallback';

let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };

(async () => {
  const proxy = makeProxy(); // the real allow-list
  const ask = async (u: string) => {
    const res: any = { code: 0, writeHead(c: number) { this.code = c; }, end() {} };
    await proxy({ url: '/proxy?u=' + encodeURIComponent(u), method: 'GET', headers: { 'cf-connecting-ip': '9.9.9.' + Math.floor(Math.random() * 200) }, socket: {} }, res);
    return res.code;
  };
  ok((await ask('https://example.com/price')) === 403, 'a site that is not on the list is still refused');
  ok((await ask('https://api.gold-api.com/price/XAU')) !== 403, 'api.gold-api.com (spot gold / silver check) is allowed through the proxy');
  ok((await ask('https://query1.finance.yahoo.com/v8/finance/chart/XAUUSD%3DX')) !== 403, 'Yahoo (spot symbols) is still allowed');

  resetFutGap();
  ok(sourceLabel('frxXAUUSD', 'deriv') === 'Deriv · live', 'label: Deriv');
  ok(sourceLabel('cryBTCUSD', 'binance').startsWith('Binance'), 'label: Binance');
  ok(/Spot/.test(sourceLabel('frxXAUUSD', 'backup')), 'label: gold backup says Spot');
  ok(/futures/i.test(sourceLabel('frxWTI', 'backup')) && /late/.test(sourceLabel('frxWTI', 'backup')), 'label: oil says it is a futures contract that can run late');
  ok(sourceLabel('frxEURUSD', 'backup') === 'Backup feed (Yahoo)' && sourceLabel('R_100', '') === '', 'label: other pairs / no source yet');

  console.log(fails ? `\n${fails} FAILED` : '\nall spot-source tests passed');
  process.exit(fails ? 1 : 0);
})();
