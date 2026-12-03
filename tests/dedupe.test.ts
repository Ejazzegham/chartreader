import { reconcile, dedupeTrades, Signal } from '../src/trades';
let fails = 0;
const ok = (name: string, c: boolean) => { console.log((c ? 'PASS ' : 'FAIL ') + name); if (!c) fails++; };
const sig = (id: string, status: Signal['status'], side: 'buy' | 'sell' = 'buy', takenAt = 1000): Signal => ({ id, symId: 'frxNZDUSD', name: 'NZD/USD', tf: '900', dec: 5, side, entry: 0.54006, sl: 0.5394, tps: [0.5407, 0.5412, 0.5418], score: 80, grade: 'A', source: 'Scanner · Candle', date: takenAt, status, risk: 10, stop: 0.5394, hits: 0, done: 0, banked: 0, mfe: 0, mae: 0, takenAt } as any);
// two sessions opened the same trade: one survives (the running one, then the earliest)
let r = reconcile([sig('a', 'open', 'buy', 2000), sig('b', 'open', 'buy', 1000)]);
ok('two running trades on one pair and side become one (earliest kept)', r.length === 1 && r[0].id === 'b');
r = reconcile([sig('a', 'pending', 'buy', 1000), sig('b', 'open', 'buy', 2000)]);
ok('a running trade is kept before a waiting order', r.length === 1 && r[0].id === 'b');
ok('different pairs are not touched', reconcile([sig('a', 'open'), { ...sig('c', 'open'), symId: 'frxEURUSD' }]).length === 2);
ok('untouched setups are not touched by the live rule', reconcile([sig('s1', 'signal')]).length === 1);
// the journal twin from the screenshot
const t = (id: string, date: number, extra: any = {}) => ({ id, date, symbol: 'NZD/USD', symId: 'frxNZDUSD', side: 'buy' as const, entry: 0.54006, exit: 0.53941, openedAt: 1000, ...extra });
let j = dedupeTrades([t('x', 5000), t('y', 5000, { tag: 'Followed plan' })]);
ok('the same closed trade written twice becomes one, and keeps the tag', j.length === 1 && j[0].tag === 'Followed plan');
ok('the same trade with the same id is one row', dedupeTrades([t('x', 5000), t('x', 9e9)]).length === 1);
ok('a later trade with the same prices but opened at another time stays', dedupeTrades([t('x', 5000), t('z', 9e6, { openedAt: 9e6 - 100 })]).length === 2);
ok('two real trades closed far apart with equal prices stay', dedupeTrades([t('x', 5000), t('z', 5000 + 600000)]).length === 2);
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('dedupe tests passed');
