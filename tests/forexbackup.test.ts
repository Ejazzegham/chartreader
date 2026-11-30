import { yahooId, yahooOnly } from '../src/fallback';
let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
for (const [id, y] of [['frxEURUSD', 'EURUSD=X'], ['frxEURGBP', 'EURGBP=X'], ['frxAUDJPY', 'AUDJPY=X'], ['frxGBPCHF', 'GBPCHF=X'], ['frxNZDCAD', 'NZDCAD=X'], ['frxUSDSGD', 'USDSGD=X'], ['frxXAUUSD', 'GC=F'], ['frxDXY', 'DX-Y.NYB']] as const) ok(yahooId(id) === y, `${id} -> ${y}`);
ok(yahooId('frxXXXYYY') === undefined && yahooId('frxEUREUR') === undefined, 'unknown or same-currency pairs get no backup');
ok(yahooId('R_100') === undefined && yahooId('cryBTCUSD') === undefined && yahooId('BOOM1000') === undefined, 'synthetic and crypto ids never take a Yahoo price');
ok(!yahooOnly('frxEURGBP'), 'a cross is still served by Deriv first');
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
