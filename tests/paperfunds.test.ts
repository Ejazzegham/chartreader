import { newAcct, cleanAcct, capitalOf, netTransfers, withTransfer, parseAmount, transferError, accountNumbers, demoStats } from '../src/demoAccount';
import { setupOf, methodLabel } from '../src/trades';
let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };

// ---- deposits / withdrawals: they move the balance but are never profit
let acct = newAcct(1_000);
ok(acct.transfers.length === 0 && capitalOf(acct) === 1000, 'new account: no transfers, funded with the starting balance');
acct = { ...acct, ...withTransfer(acct, 500, 2_000) };
ok(netTransfers(acct) === 500 && capitalOf(acct) === 1500, 'a $500 deposit -> funded with $1,500');
acct = { ...acct, ...withTransfer(acct, -200, 3_000) };
ok(netTransfers(acct) === 300 && capitalOf(acct) === 1300, 'a $200 withdrawal -> net +$300, funded with $1,300');
let n = accountNumbers(capitalOf(acct), 0, []);
ok(n.balance === 1300 && n.equity === 1300, 'balance = funded money when nothing was traded');
n = accountNumbers(capitalOf(acct), 85.5, []);
ok(n.balance === 1385.5 && Math.abs(n.equity - capitalOf(acct) - 85.5) < 1e-9, 'profit is equity minus the funded money (the deposit is not profit)');
const st = demoStats([{ date: 5, pnl: 85.5, side: 'buy', symbol: 'EUR/USD' }], capitalOf(acct));
ok(Math.abs(st.net - 85.5) < 1e-9 && Math.abs(st.returnPct - (85.5 / 1300) * 100) < 1e-9, 'stats measure return over the funded money');

// ---- saved data is cleaned (old accounts have no transfers; damaged rows are dropped)
ok(cleanAcct({ start: 1000 }).transfers.length === 0, 'an old saved account gets an empty transfer list');
const dirty = cleanAcct({ start: 1000, transfers: [{ id: 'a', at: 10, amt: 50 }, { id: 'b', at: 0, amt: 9 }, { id: 'c', at: 11, amt: NaN }, null, { id: 'd', at: 12, amt: 0 }] as any });
ok(dirty.transfers.length === 1 && dirty.transfers[0].amt === 50, 'damaged or zero transfers are dropped');
ok(cleanAcct({ start: 1000, transfers: Array.from({ length: 500 }, (_, i) => ({ id: String(i), at: i + 1, amt: 1 })) }).transfers.length === 200, 'the history keeps the newest 200');

// ---- typed amounts and the rules
ok(parseAmount('1,500') === 1500 && parseAmount('0.5') === null && parseAmount('abc') === null && parseAmount('99999999') === null && parseAmount('250.456') === 250.46, 'typed amount is checked');
ok(transferError('deposit', 100, acct, 1300, 1300) === '', 'a normal deposit is allowed');
ok(transferError('deposit', 9_999_000, acct, 1300, 1300) !== '', 'a deposit that pushes the account over the limit is refused');
ok(transferError('withdraw', 1300, acct, 1300, 1300) === '', 'you can withdraw the whole balance when nothing is open');
ok(transferError('withdraw', 600, acct, 1300, 500) !== '' && transferError('withdraw', 500, acct, 1300, 500) === '', 'a withdrawal can not touch the margin the open trades hold');
ok(transferError('withdraw', null, acct, 1300, 1300) !== '', 'no amount -> message');

// ---- Setup / Method columns of the live trades table
ok(setupOf('Scanner · ICT') === 'Scanner' && methodLabel('Scanner · ICT') === 'ICT', 'Scanner · ICT -> Setup Scanner, Method ICT');
ok(methodLabel('Scanner · SMC') === 'SMC' && methodLabel('Scanner · VSA ZS') === 'VSA ZS' && methodLabel('Scanner · VSA MS') === 'VSA MS' && methodLabel('Scanner · VSA Zone') === 'VSA ZS', 'SMC and VSA methods');
ok(methodLabel('Scanner · Pattern') === 'Chart Pattern' && methodLabel('Scanner · Candle') === 'Candlestick' && methodLabel('Scanner · Scalp') === 'Scalping', 'Pattern, Candle and Scalp get readable names');
ok(methodLabel('Scanner · Combined') === 'Combined' && methodLabel('Scanner') === 'Combined' && methodLabel('Scanner · TopDown') === 'Top-Down', 'Combined, bare Scanner and Top-Down');
ok(setupOf('Top-Down') === 'Top-Down' && methodLabel('Top-Down') === 'Top-Down' && methodLabel('ICT') === 'ICT' && methodLabel('SMC') === 'SMC', 'trades logged from an analysis page keep their method');
ok(setupOf('Candle · Engulfing') === 'Candle' && methodLabel('Candle · Engulfing') === 'Candlestick' && methodLabel('Divergence · Regular bullish') === 'RSI Divergence', 'candle and divergence setups');
ok(methodLabel('Scalp · CRT') === 'CRT' && methodLabel('Scalp · Pin bar') === 'Scalping · Pin bar', 'scalping setups');
ok(methodLabel('Demo') === 'Manual' && methodLabel('Manual') === 'Manual' && methodLabel(undefined) === 'Manual' && setupOf('Demo') === 'Paper', 'hand-placed trades are Paper / Manual');

if (fails) { console.log(fails + ' FAILED'); process.exit(1); } else console.log('all paper funds + method tests passed');
