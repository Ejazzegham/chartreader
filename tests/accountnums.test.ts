import { accountNumbers, marginFor, marginError } from '../src/demoAccount';
import { openPosition, closeLots, floating, stepPosition } from '../src/positions';
import { perPoint } from '../src/lots';
let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a: number, b: number) => Math.abs(a - b) < 0.006;

// 1) a closed winner and a closed loser move the balance by exactly their result
let a = accountNumbers(1000, 0, []);
ok(a.balance === 1000 && a.equity === 1000, 'fresh account: balance = equity = start');
a = accountNumbers(1000, 37.5, []); ok(a.balance === 1037.5 && a.equity === 1037.5, 'closed profit raises the balance');
a = accountNumbers(1000, -82.25, []); ok(a.balance === 917.75, 'closed loss lowers the balance');

// 2) EURUSD buy 0.10 lot, 20 pips profit = +$20 (the classic check), loss the same
const eur = (side: 'buy' | 'sell') => openPosition({ id: '1', symId: 'frxEURUSD', name: 'EUR/USD', side, lots: 0.1, perLot: perPoint(1, 'frxEURUSD', 1.1), price: 1.1, tf: '60', dec: 5, now: 1 });
const w = closeLots(eur('buy'), 1.102, 0.1).closed!; ok(near(w.pnl, 20), 'EURUSD 0.10 lot +20 pips = +$20 (got ' + w.pnl + ')');
const l = closeLots(eur('buy'), 1.098, 0.1).closed!; ok(near(l.pnl, -20), 'EURUSD 0.10 lot -20 pips = -$20 (got ' + l.pnl + ')');
const s = closeLots(eur('sell'), 1.098, 0.1).closed!; ok(near(s.pnl, 20), 'EURUSD sell +20 pips = +$20');
a = accountNumbers(1000, w.pnl + l.pnl + s.pnl, []); ok(near(a.balance, 1020), 'win + loss + win -> balance 1020 (got ' + a.balance + ')');

// 3) partial close: the booked part is in the balance at once, the rest floats
let p = eur('buy'); p = { ...p, lots0: 0.2, lots: 0.2 };
const half = closeLots(p, 1.102, 0.1); ok(!half.closed && near(half.booked, 20), 'half closed books +$20');
const open = [{ realized: half.pos!.realized, floating: floating(half.pos!, 1.101), margin: marginFor(half.pos!.lots, 'frxEURUSD', 1.1, 100) }];
a = accountNumbers(1000, 0, open);
ok(near(a.balance, 1020), 'partial profit is in the balance now (got ' + a.balance + ')');
ok(near(a.equity, 1030), 'equity = balance + floating of the rest (got ' + a.equity + ')');
// the same trade closed completely later: balance must equal the old equity at that price (no jump, no double count)
const fin = closeLots(half.pos!, 1.101, half.pos!.lots).closed!;
a = accountNumbers(1000, fin.pnl, []); ok(near(a.balance, 1030), 'full close gives the same money (got ' + a.balance + ')');

// 4) margin: 0.10 EURUSD at 1:100 = $110, 1.00 USDJPY lot at 1:100 = $1000
ok(near(marginFor(0.1, 'frxEURUSD', 1.1, 100), 110), 'margin EURUSD 0.10 lot');
ok(near(marginFor(1, 'frxUSDJPY', 150, 100), 1000), 'margin USDJPY 1 lot (base is USD)');
ok(near(marginFor(0.01, 'frxXAUUSD', 2000, 100), 20), 'margin gold 0.01 lot');
ok(marginError(110, 1000) === '' && marginError(1100, 1000) !== '', 'margin check blocks a trade bigger than the free margin');
a = accountNumbers(1000, 0, [{ realized: 0, floating: -300, margin: 400 }]); ok(near(a.equity, 700) && near(a.free, 300) && near(a.level, 175), 'free margin and level follow the floating loss');

// 5) stop loss / take profit tick: a buy stop closes on the BID side
const sl = { ...eur('buy'), sl: 1.098 };
ok(stepPosition(sl, 1.0981).closed === undefined, 'stop not touched above the level');
ok(near(stepPosition(sl, 1.0979).closed!.pnl, -20), 'stop touched: loss is exactly the stop distance');
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
