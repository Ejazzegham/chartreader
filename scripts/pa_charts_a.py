from pa_engine import *

CH = {}
def reg(f):
    CH[f.__name__] = f
    return f


# ---------- Lesson 13: candle anatomy ----------
@reg
def pa_13_anatomy():
    cs = [(40, 82, 28, 70), (70, 82, 28, 40)]
    c = Chart(cs, (12, 96), 'Anatomy of a candle', 'The same price range can tell two opposite stories', xs=[4, 12], w=1.7, xlim=(-4.2, 20.2))
    c.text(4, 90, 'Bullish candle', GREEN, 17); c.text(12, 90, 'Bearish candle', RED, 17)
    c.text(4, 84.6, 'High', SUB, 13); c.text(4, 25.4, 'Low', SUB, 13); c.text(12, 84.6, 'High', SUB, 13); c.text(12, 25.4, 'Low', SUB, 13)
    c.text(5.3, 70, 'Close', GREEN, 14, 'left'); c.text(5.3, 40, 'Open', GREEN, 14, 'left')
    c.text(10.7, 70, 'Open', RED, 14, 'right'); c.text(10.7, 40, 'Close', RED, 14, 'right')
    c.note('Upper wick:\nsellers pushed back', (-0.6, 78), (4, 76), YEL)
    c.note('Body: the distance\nfrom open to close', (-0.6, 55), (3.1, 55), BLUE)
    c.note('Lower wick:\nbuyers pushed back', (-0.6, 33), (4, 34), YEL)
    c.note('Red body: price closed\nbelow where it opened', (16.8, 55), (12.9, 55), BLUE)
    c.note('High: the highest\nprice of the period', (16.8, 80), (12, 82), YEL)
    c.note('Low: the lowest\nprice of the period', (16.8, 31), (12, 28), YEL)
    c.save('pa-13-anatomy')


@reg
def pa_13_read():
    wps = [(0, 36), (5, 55), (8, 60), (11, 66.5), (14, 57), (15, 57.2), (17, 55), (19, 59), (23, 71)]
    over = {5: (None, 56, 54.3, 55), 11: (None, 82, 66, 66.5), 15: (None, 60.2, 54.2, 57.2), 19: (None, 60, 43, 59)}
    cl = path(wps, 1.1, 3)
    cs = candles(cl, .9, 5, over)
    cs[5] = (41, 56, 40.3, 55)
    c = Chart(cs, (25, 95), 'Reading what a candle is saying', 'Body size and wick length show who was in control', pad=9)
    c.note('Big body, tiny wicks:\nstrong buying', (2.6, 72), (5, 57), GREEN)
    c.note('Long upper wick:\nbuyers were rejected', (6.5, 88), (11, 81), RED)
    c.note('Small body:\nindecision', (15, 76), (15, 61.5), BLUE)
    c.note('Long lower wick:\nsellers were rejected', (19.5, 30), (19, 42), YEL)
    c.save('pa-13-read')


# ---------- Lesson 14: market structure ----------
@reg
def pa_14_uptrend():
    wps = [(0, 30), (4, 45), (7, 36), (12, 60), (15, 50), (20, 78), (23, 66), (29, 88)]
    cs = candles(path(wps, 1.2, 4), 1.0, 6)
    c = Chart(cs, (20, 100), 'Market structure in an uptrend', 'Higher highs (HH) and higher lows (HL) mean buyers are in control', pad=9)
    for x, y in [(12, 60), (20, 78), (29, 88)]:
        c.text(x, y + 7, 'HH', GREEN, 16)
    for x, y in [(7, 36), (15, 50), (23, 66)]:
        c.text(x, y - 7, 'HL', BLUE, 16)
    c.text(4, 52, 'High', SUB, 13)
    c.hline(66, BLUE, 'Last higher low:\nthe trend stays\nup while it holds', x1=23)
    c.note('Every pullback stops above\nthe previous low', (7, 86), (14.6, 47), YEL)
    c.save('pa-14-uptrend')


@reg
def pa_14_shift():
    wps = [(0, 88), (4, 72), (7, 80), (12, 58), (15, 67), (20, 42), (23, 54), (26, 46), (28, 57), (30, 70)]
    cs = candles(path(wps, 1.2, 5), 1.0, 7)
    c = Chart(cs, (25, 100), 'The first warning: a structure shift', 'A downtrend stops making lower highs when price closes above the last one', pad=9)
    for x, y in [(7, 80), (15, 67), (23, 54)]:
        c.text(x, y + 7, 'LH', RED, 16)
    for x, y in [(12, 58), (20, 42)]:
        c.text(x, y - 7, 'LL', RED, 16)
    c.text(26, 46 - 7, 'HL', GREEN, 16)
    c.hline(54, RED, 'Last lower high', x1=23)
    c.note('Price closes above the last\nlower high: structure shifts', (26.5, 30), (29.6, 60), GREEN)
    c.note('First higher low:\nsellers are weaker', (20.5, 89), (26, 49), YEL)
    c.save('pa-14-shift')


# ---------- Lesson 15: multi-timeframe ----------
@reg
def pa_15_topdown():
    fig = plt.figure(figsize=(16, 9), dpi=100)
    fig.patch.set_alpha(0)
    fig.add_artist(FancyBboxPatch((.001, .002), .998, .996, boxstyle='round,pad=0,rounding_size=0.018', transform=fig.transFigure, fc=BG, ec=EDGE, lw=2, zorder=-10))
    fig.text(.027, .925, 'Top-down analysis in three steps', fontsize=30, weight='bold', color=TXT, va='center')
    fig.text(.027, .872, 'The bigger chart gives the bias. The smaller chart gives the entry.', fontsize=19, color=SUB, va='center')
    R = lambda i: [.03 + i * .325, .13, .30, .66]
    heads = [('1  Daily chart', 'Trend and zone', BLUE), ('2  4-hour chart', 'Pullback into the zone', YEL), ('3  1-hour chart', 'Trigger candle', GREEN)]
    for i, (h, s2, col) in enumerate(heads):
        fig.text(.03 + i * .325 + .15, .83, h, fontsize=19, weight='bold', color=col, ha='center', va='center')
        fig.text(.03 + i * .325 + .15, .095, s2, fontsize=16, color=SUB, ha='center', va='center')
    # daily
    cs = candles(path([(0, 22), (6, 50), (9, 42), (15, 70), (18, 63), (21, 72), (23, 66)], 1.4, 8), 1.0, 9)
    a = Chart(cs, (10, 90), fig=fig, rect=R(0), pad=1.5, fs=.62, ts=.82, w=.7)
    a.zone(58, 65, GREEN, x1=-0.5, x2=24); a.text(5, 70, 'Demand zone', GREEN, 14)
    a.text(12, 28, 'Uptrend: buy only', BLUE, 15)
    # 4h
    cs = candles(path([(0, 82), (6, 66), (10, 72), (15, 60), (19, 58), (23, 61)], 1.3, 10), 1.0, 11)
    b = Chart(cs, (40, 95), fig=fig, rect=R(1), pad=1.5, fs=.62, ts=.82, w=.7)
    b.zone(54, 62, GREEN, x1=-0.5, x2=24); b.text(6, 50, 'Same zone', GREEN, 14)
    b.note('Price pulls back\ninto the zone', (9, 87), (19, 62), YEL, 13)
    # 1h
    cl = path([(0, 70), (7, 62), (12, 59), (14, 57.5), (15, 61), (20, 66), (23, 70)], 1.0, 12)
    cs = candles(cl, .8, 13, {14: (59, 59.5, 56, 57.6), 15: (57.2, 62.2, 56.8, 61.8)})
    d = Chart(cs, (48, 78), fig=fig, rect=R(2), pad=1.5, fs=.62, ts=.82, w=.7)
    d.zone(55, 59, GREEN, x1=-0.5, x2=24)
    d.note('Bullish engulfing:\nentry trigger', (9, 72), (15, 61.5), GREEN, 13)
    d.hline(54.2, RED, x1=11, x2=24)
    d.text(18.5, 52, 'Stop below the zone', RED, 12)
    fig.add_artist(plt.Line2D([.328, .328], [.15, .8], color=EDGE, lw=1.5, transform=fig.transFigure))
    fig.add_artist(plt.Line2D([.653, .653], [.15, .8], color=EDGE, lw=1.5, transform=fig.transFigure))
    d.save('pa-15-topdown')


@reg
def pa_15_align():
    wps = [(0, 28), (6, 50), (9, 44), (14, 66), (17, 58), (19, 52), (20, 51), (21, 55), (24, 66), (29, 82)]
    over = {20: (53, 53.6, 40, 52.8)}
    cs = candles(path(wps, 1.2, 14), 1.0, 15, over)
    c = Chart(cs, (15, 95), 'When every timeframe agrees', 'A higher-timeframe zone plus a small-timeframe trigger', pad=9)
    c.zone(44, 52, GREEN, 'Daily demand\nzone')
    c.hline(55, BLUE, 'Entry above\nthe pin bar', x1=21)
    c.hline(39, RED, 'Stop below\nthe tail', x1=19)
    c.hline(82, GREEN, 'Target: old high', x1=21)
    c.note('Higher timeframe\nbias: up. Buy only.', (5, 78), (9, 50), BLUE)
    c.note('Pin bar rejects\nthe zone: trigger', (14, 27), (20, 41), YEL)
    c.save('pa-15-align')


# ---------- Lesson 16: head and shoulders ----------
def hs(inv, name):
    F = f_inv if inv else (lambda v: v)
    up = -1 if inv else 1
    wps = [(0, 30), (5, 52), (8, 42), (14, 70), (19, 42), (24, 54), (27, 43), (29, 36), (31, 43), (33, 32), (36, 22)]
    over = {}
    cl = path(mw(wps) if inv else wps, 1.1, 16)
    cs = candles(cl, 1.0, 17)
    c = Chart(cs, (F(85), F(5)) if inv else (5, 85), 'Inverse head and shoulders' if inv else 'Head and shoulders', 'Three peaks with a middle peak higher: a classic sign of a tired uptrend' if not inv else 'Three troughs with a middle trough lower: a classic sign of a tired downtrend', pad=9)
    for x, y, t in [(5, 52, 'Left\nshoulder'), (14, 70, 'Head'), (24, 54, 'Right\nshoulder')]:
        c.text(x, F(y) + up * 8, t, GREY if False else (BLUE if True else BLUE), 15)
    c.hline(F(42), YEL, 'Neckline', x1=8)
    c.hline(F(56), RED, 'Stop above the\nright shoulder' if not inv else 'Stop below the\nright shoulder', x1=27)
    c.hline(F(14), GREEN, 'Target: height of\nthe head', x1=27)
    c.note('Close beyond the\nneckline', (F(22) if False else (16 if not inv else 16), F(24) if not inv else F(24)), (27.5, F(42)), YEL)
    c.note('Retest = entry', (F(60) if False else 33, F(58)), (31, F(43.5)), BLUE)
    c.save(name)


@reg
def pa_16_hs():
    hs(False, 'pa-16-hs')


@reg
def pa_16_inverse():
    hs(True, 'pa-16-inverse')


if __name__ == '__main__':
    import sys
    for k, f in CH.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            f()
