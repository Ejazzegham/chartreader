// Unit tests for src/setupGuard.ts: a valid setup passes, and every kind of invalid level is caught. The guard only blocks; it never changes a level.
import { setupProblems, guardSetup, type GuardSetup } from '../src/setupGuard';
let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };

const buy: GuardSetup = { side: 'buy', entry: 100, sl: 99, tps: [101.5, 102.5, 104], rr: [1.5, 2.5, 4], zoneTop: 100.4, zoneBottom: 99.6, ready: true };
const sell: GuardSetup = { side: 'sell', entry: 100, sl: 101, tps: [98.5, 97.5, 96], rr: [1.5, 2.5, 4], zoneTop: 100.4, zoneBottom: 99.6, ready: true };
const has = (s: GuardSetup, o: any, re: RegExp) => setupProblems(s, o).some((p) => re.test(p));

ok(setupProblems(buy, { price: 99.9, atr: 0.5 }).length === 0, 'a valid buy has no problem');
ok(setupProblems(sell, { price: 100.1, atr: 0.5 }).length === 0, 'a valid sell has no problem');
ok(has({ ...buy, sl: 100.5 }, {}, /stop .* not on the losing side/), 'a buy with its stop above the entry is caught');
ok(has({ ...sell, sl: 99.5 }, {}, /stop .* not on the losing side/), 'a sell with its stop below the entry is caught');
ok(has({ ...buy, tps: [99.5, 102.5, 104] }, {}, /target 1 .* not on the winning side/), 'a buy target below the entry is caught');
ok(has({ ...sell, tps: [98.5, 100.5, 96] }, {}, /target 2 .* not on the winning side/), 'a sell target above the entry is caught');
ok(has({ ...buy, tps: [101.5, 104, 102.5] }, {}, /not further than target/), 'targets that are not in increasing distance are caught');
ok(has({ ...buy, tps: [101.5, 102.5] }, {}, /fewer than three targets/), 'fewer than three targets is caught');
ok(has({ ...buy, rr: [1.5, 3.5, 4] }, {}, /risk:reward 2 is written as 3.5/), 'a risk:reward that does not match the levels is caught');
ok(!has({ ...buy, rr: [1.52, 2.46, 4.03] }, {}, /risk:reward/), 'a risk:reward differing only by rounding is accepted');
ok(has({ ...buy, entry: 100.9 }, {}, /entry is outside its zone/), 'an entry outside its zone is caught');
ok(!has({ ...buy, sl: 99.8, zoneBottom: 99.0 }, {}, /zone/), 'a stop inside a large zone is accepted (ICT puts the stop beyond the stop-run low, not beyond the whole block)');
ok(has(buy, { atr: 20 }, /only .* ATR away/), 'a stop that is far too tight for the volatility is caught');
ok(has(buy, { atr: 0.05 }, /ATR away \(too wide\)/), 'a stop that is far too wide for the volatility is caught');
ok(has(buy, { price: 98.9 }, /beyond the stop/), 'price already below the stop of a buy invalidates it');
ok(has(sell, { price: 101.2 }, /beyond the stop/), 'price already above the stop of a sell invalidates it');
ok(has(buy, { price: 101.6 }, /first target/), 'price already past target 1 of a buy is caught');
ok(has(sell, { price: 98.4 }, /first target/), 'price already past target 1 of a sell is caught');
ok(has({ ...buy, tps: [100.6, 101.2, 102], rr: [0.6, 1.2, 2] }, {}, /main target at 2R or more/), 'a READY setup whose main target is below 2R is caught');
ok(!has({ ...buy, ready: false, tps: [100.6, 101.2, 102], rr: [0.6, 1.2, 2] }, {}, /main target/), 'the 2R rule only applies to READY setups');
ok(setupProblems({ ...buy, entry: NaN }, {}).length === 1 && setupProblems({ ...buy, tps: [101.5, -1, 104] }, {}).length === 1, 'NaN, zero or negative levels are caught first');

const live: any = { ...buy, missing: ['x'] }; const before = JSON.stringify({ e: live.entry, s: live.sl, t: live.tps });
ok(guardSetup(live, { price: 98.9 }) === true && live.ready === false && /^Invalid levels:/.test(live.missing[0]) && live.missing[1] === 'x', 'guardSetup blocks an invalid ready setup and puts the reason first');
ok(JSON.stringify({ e: live.entry, s: live.sl, t: live.tps }) === before, 'guardSetup never changes a level');
const fine: any = { ...buy, missing: [] }; ok(guardSetup(fine, { price: 99.9 }) === false && fine.ready === true && fine.missing.length === 0, 'guardSetup leaves a valid setup untouched');

console.log(fails ? fails + ' FAILED' : 'all setup guard tests passed'); process.exit(fails ? 1 : 0);
