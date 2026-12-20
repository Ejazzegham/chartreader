from pa_engine import *

CH = {}
def reg(f):
    CH[f.__name__] = f
    return f


# ---------- Lesson 21: Fibonacci ----------
def fib(inv, name):
    F = f_inv if inv else (lambda v: v)
    wps = [(0, 38), (2, 30), (12, 90), (15, 70), (19, 55), (24, 74), (29, 88), (31, 96)]
    over = {18: (None, 59, 54.2, 58), 19: (None, 58.5, 53.5, 54.6), 20: (54, 63, 54, 62)}
    if inv:
        wps, over = mw(wps), mo(over)
    cl = path(wps, 1.1, 33)
    cs = candles(cl, .9, 34, over)
    t = 'Fibonacci pullback entry (sell)' if inv else 'Fibonacci pullback entry (buy)'
    s = 'Wait for the retracement of an impulse, then enter on a trigger candle'
    c = Chart(cs, (F(15), F(105)) if inv else (15, 105), t, s, pad=9)
    c.zone(F(52.9), F(60), YEL, None, x1=12, a=.13)
    for v, lab in [(67.1, '38.2%'), (60, '50%'), (52.9, '61.8%')]:
        c.hline(F(v), GREY, lab, x1=12, ls=':', lw=2)
    c.hline(F(42.8), GREY, None, x1=12, ls=':', lw=2)
    c.hline(F(41), RED, 'Stop beyond\n78.6%', x1=19)
    c.hline(F(90), GREEN, 'Target: old swing', x1=20)
    c.note('Pullback zone:\n50% to 61.8%', (9, F(42)), (18.6, F(55.5)), YEL)
    c.note('Engulfing candle\nin the zone: trigger', (25, F(36)), (20.2, F(58)), BLUE)
    c.text(2, F(21 if not inv else 21), 'Swing\nstart', SUB, 14)
    c.text(12, F(97), 'Swing end', SUB, 14)
    c.save(name)


@reg
def pa_21_fib_buy():
    fib(False, 'pa-21-fib-buy')


@reg
def pa_21_fib_sell():
    fib(True, 'pa-21-fib-sell')


# ---------- Lesson 22: morning / evening star ----------
def star(inv, name):
    F = f_inv if inv else (lambda v: v)
    wps = [(0, 88), (4, 76), (8, 62), (11, 52), (12, 40), (13, 39.5), (14, 51), (18, 60), (22, 70), (26, 80)]
    over = {12: (52, 53, 39, 40.2), 13: (38.5, 41, 35.5, 39.6), 14: (40.5, 52, 40, 51.2)}
    if inv:
        wps, over = mw(wps), mo(over)
    cs = candles(path(wps, 1.0, 35), .9, 36, over)
    t = 'Evening star' if inv else 'Morning star'
    s = 'Three candles that show the trend losing steam and then reversing'
    c = Chart(cs, (F(95), F(8)) if inv else (8, 95), t, s, pad=9)
    c.vspan(11.5, 14.5, BLUE, .10)
    col = RED if inv else GREEN
    c.zone(F(41), F(35), col, 'Resistance zone' if inv else 'Support zone', x1=9, a=.16)
    big1, big3 = ('green', 'red') if inv else ('red', 'green')
    c.note(f'1  Big {big1} candle:\n{"buyers" if inv else "sellers"} in control', (5, F(36)), (11.9, F(45)), YEL)
    c.note('2  Small body:\nthe push stalls', (10.5, F(17)), (13, F(33.5)), BLUE)
    c.note(f'3  Big {big3} candle closes\nabove the middle of candle 1'.replace('above', 'below') if inv else f'3  Big {big3} candle closes\nabove the middle of candle 1', (21, F(19)), (14.3, F(46)), col)
    c.hline(F(31), RED, 'Stop beyond pattern', x1=15)
    c.save(name)


@reg
def pa_22_morning():
    star(False, 'pa-22-morning')


@reg
def pa_22_evening():
    star(True, 'pa-22-evening')


# ---------- Lesson 23: stops and risk-reward ----------
@reg
def pa_23_stop_place():
    wps = [(0, 72), (6, 52), (8, 56), (10, 50), (12, 56), (13, 52.5), (16, 66), (20, 80), (24, 90)]
    over = {10: (None, 52, 48.6, 50), 12: (None, 57.5, 55, 56.5), 13: (56.5, 57, 51, 52.5)}
    cs = candles(path(wps, 1.0, 37), .9, 38, over)
    c = Chart(cs, (35, 97), 'Where to place the stop loss', 'Put it where the idea is wrong, not where it feels comfortable', pad=9)
    c.zone(48.6, 52, GREEN, None, x1=7.5, x2=23)
    c.hline(56.5, BLUE, 'Entry', x1=12)
    c.hline(53.5, ORG, 'Tight stop: too close', x1=12)
    c.hline(46.5, RED, 'Stop beyond the swing low', x1=12)
    c.cross(13, 53.5, ORG)
    c.note('Support zone', (3.5, 42), (9, 49.4), GREEN)
    c.note('Normal noise: a wick takes out\nthe tight stop, then price rises', (19, 43), (13.2, 51.2), ORG)
    c.save('pa-23-stop-place')


@reg
def pa_23_rr():
    wps = [(0, 62), (8, 48), (10, 45), (12, 49), (14, 50), (18, 62), (21, 58), (25, 68), (29, 70)]
    cs = candles(path(wps, 1.0, 39), .9, 40)
    c = Chart(cs, (35, 80), 'Risk-to-reward on a trade', 'Risk one unit (1R) and aim for a reward that is at least twice as big', pad=10)
    c.zone(44, 50, RED, None, x1=13.5, x2=29.4, a=.20)
    c.zone(50, 68, GREEN, None, x1=13.5, x2=29.4, a=.12)
    c.hline(50, BLUE, 'Entry', x1=13.5, x2=29.4, ls='-')
    c.hline(44, RED, 'Stop: risk = 1R', x1=13.5, x2=29.4, ls='-')
    c.hline(62, GREEN, 'Target 1: +2R\ntake half, stop to entry', x1=13.5, x2=29.4, ls='--')
    c.hline(68, GREEN, 'Target 2: +3R', x1=13.5, x2=29.4, ls='--')
    c.note('Risk 1R to make 3R:\na 1 : 3 risk-to-reward', (6, 72))
    c.save('pa-23-rr')


# ---------- Lesson 24: plan and journal ----------
@reg
def pa_24_plan():
    wps = [(0, 28), (5, 46), (10, 66), (13, 56), (16, 50), (17, 53), (22, 72), (29, 92)]
    over = {16: (51.5, 52.5, 42, 51.8)}
    cs = candles(path(wps, 1.1, 41), .9, 42, over)
    c = Chart(cs, (15, 100), 'One complete price action plan', 'Five questions answered before any money is risked', pad=9)
    c.zone(44, 52, GREEN, None, x1=9, x2=29)
    c.hline(53.5, BLUE, 'Entry above\nthe pin bar', x1=16.5)
    c.hline(40.5, RED, '4  Stop below\nthe tail', x1=14)
    c.hline(80, GREEN, '5  Target: at\nleast 2R', x1=17)
    c.note('1  Trend: higher highs\nand higher lows', (4.5, 80), (8, 62), BLUE)
    c.note('2  Demand zone', (23.5, 33), (21, 46), GREEN)
    c.note('3  Pin bar trigger', (9.5, 28), (15.8, 42.5), YEL)
    c.save('pa-24-plan')


@reg
def pa_24_journal():
    fig = plt.figure(figsize=(16, 9), dpi=100)
    fig.patch.set_alpha(0)
    fig.add_artist(FancyBboxPatch((.001, .002), .998, .996, boxstyle='round,pad=0,rounding_size=0.018', transform=fig.transFigure, fc=BG, ec=EDGE, lw=2, zorder=-10))
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1600); ax.set_ylim(900, 0); ax.axis('off'); ax.patch.set_alpha(0)
    ax.text(43, 83, 'A trade journal that teaches you something', fontsize=30, weight='bold', color=TXT, va='center')
    ax.text(43, 140, 'Ten example trades with made-up numbers. R means one unit of risk.', fontsize=19, color=SUB, va='center')
    rows = [('Pin bar at support', 2.1, 'Waited for the candle to close'), ('Breakout and retest', -1.0, 'Stop hit, rules followed'), ('Engulfing at a zone', -1.0, 'Stop hit, rules followed'),
            ('Trend pullback', 3.2, 'Held to the target'), ('False breakout', -1.0, 'Entered before the close'), ('Flag break', 1.8, 'Took half profit at 1R'),
            ('Range fade', -1.0, 'Range had already broken'), ('Pin bar at support', -1.0, 'Stop hit, rules followed'), ('Inside bar break', 2.6, 'Held to the target'), ('Double bottom', -1.0, 'Stop hit, rules followed')]
    x0, x1, y0, rh = 43, 1040, 185, 54
    ax.add_patch(Rectangle((x0, y0), x1 - x0, rh, fc='#14213f', ec='none'))
    for tx, t, ha in [(70, '#', 'center'), (110, 'Setup', 'left'), (650, 'Result', 'right'), (700, 'Note', 'left')]:
        ax.text(tx, y0 + rh / 2, t, fontsize=16, weight='bold', color=SUB, va='center', ha=ha)
    for i, (s, r, n) in enumerate(rows):
        y = y0 + rh * (i + 1)
        if i % 2 == 0:
            ax.add_patch(Rectangle((x0, y), x1 - x0, rh, fc='#0f1830', ec='none'))
        ax.text(70, y + rh / 2, str(i + 1), fontsize=16, color=SUB, va='center', ha='center')
        ax.text(110, y + rh / 2, s, fontsize=16, weight='bold', color=TXT, va='center')
        ax.text(650, y + rh / 2, f'{r:+.1f}R', fontsize=16, weight='bold', color=GREEN if r > 0 else RED, va='center', ha='right')
        ax.text(700, y + rh / 2, n, fontsize=14, color=SUB, va='center')
    ax.add_patch(FancyBboxPatch((1090, 185), 467, 594, boxstyle='round,pad=0,rounding_size=14', fc='#0f1830', ec=EDGE, lw=2))
    ax.text(1323, 235, 'Total result', fontsize=17, weight='bold', color=SUB, ha='center', va='center')
    ax.text(1323, 305, '+3.7R', fontsize=50, weight='bold', color=GREEN, ha='center', va='center')
    stats = [('Trades', '10'), ('Winners', '4  (40%)'), ('Average win', '+2.4R'), ('Average loss', '-1.0R'), ('Expectancy', '+0.37R per trade')]
    for i, (k, v) in enumerate(stats):
        y = 385 + i * 62
        ax.plot([1115, 1532], [y - 31, y - 31], color=EDGE, lw=1.5)
        ax.text(1120, y, k, fontsize=16, color=SUB, va='center')
        ax.text(1527, y, v, fontsize=17, weight='bold', color=TXT, va='center', ha='right')
    ax.text(1323, 735, 'Only 4 winners out of 10,\nyet the account grows.', fontsize=15, weight='bold', color=YEL, ha='center', va='center', linespacing=1.3)
    ax.text(43, 840, 'Teaching example only. These are not real trades and not a promise of results.', fontsize=14, color=GREY, va='center')
    buf = __import__('io').BytesIO()
    fig.savefig(buf, format='png', dpi=100, transparent=True); plt.close(fig); buf.seek(0)
    im = Image.open(buf).convert('RGBA'); assert im.size == (1600, 900)
    im.save(os.path.join(OUT, 'pa-24-journal.webp'), 'WEBP', quality=82, method=6)
    print('saved pa-24-journal')


if __name__ == '__main__':
    import sys
    for k, f in CH.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            f()
