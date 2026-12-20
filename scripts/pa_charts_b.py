from pa_engine import *

CH = {}
def reg(f):
    CH[f.__name__] = f
    return f


# ---------- Lesson 17: triangles ----------
@reg
def pa_17_symmetrical():
    wps = [(0, 50), (3, 82), (7, 24), (11, 74), (15, 32), (19, 66), (22, 40), (25, 60), (27, 48), (29, 55), (31, 70), (34, 86)]
    cs = candles(path(wps, 1.1, 21), 1.0, 22)
    c = Chart(cs, (8, 100), 'Symmetrical triangle', 'Lower highs and higher lows squeeze price toward a point', pad=9)
    c.line((3, 82), (30, 55), BLUE, lw=3)
    c.line((7, 24), (30, 48.5), BLUE, lw=3)
    c.text(14, 84, 'Lower highs', RED, 16)
    c.text(14, 21, 'Higher lows', GREEN, 16)
    c.note('Close outside the triangle:\nbreakout', (22, 92), (31.2, 71), YEL)
    c.hline(48.5, RED, 'Stop inside the\ntriangle', x1=31)
    c.save('pa-17-symmetrical')


@reg
def pa_17_ascending():
    wps = [(0, 40), (3, 70), (7, 45), (11, 69), (14, 53), (18, 70), (21, 62), (23, 69), (25, 77), (27, 71), (30, 90)]
    cs = candles(path(wps, 1.0, 23), 1.0, 24)
    c = Chart(cs, (28, 100), 'Ascending triangle', 'A flat ceiling with rising lows: buyers keep pressing', pad=9)
    c.hline(70, RED, 'Flat resistance', x1=2.5, x2=27)
    c.line((7, 45), (23, 63.5), BLUE, lw=3)
    c.note('Higher lows: buyers get\nmore urgent each time', (9, 87), (14, 52), BLUE)
    c.note('Breakout, retest\nand entry', (21, 90), (27, 72), YEL)
    c.hline(61, RED, 'Stop below\nthe last low', x1=26)
    c.save('pa-17-ascending')


# ---------- Lesson 18: wedges ----------
def wedge(inv, name):
    F = f_inv if inv else (lambda v: v)
    wps = [(0, 80), (2, 88), (5, 60), (8, 76), (11, 53), (14, 64), (17, 46), (20, 52), (22, 41), (24, 56), (27, 70), (30, 80)]
    cl = path(mw(wps) if inv else wps, 1.1, 25)
    cs = candles(cl, 1.0, 26)
    yl = (5, 75) if inv else (25, 95)
    t = 'Rising wedge' if inv else 'Falling wedge'
    s = 'Price keeps rising, but each push up is weaker: a bearish warning' if inv else 'Price keeps falling, but each push down is weaker: a bullish warning'
    c = Chart(cs, yl, t, s, pad=9)
    c.line((2, F(88)), (23.5, F(46)), BLUE, lw=3)
    c.line((5, F(60)), (23.5, F(40)), BLUE, lw=3)
    if inv:
        c.note('Both lines rise, but the upper\none is flatter: buyers are tiring', (9, F(33)), (12, F(55)), BLUE)
        c.note('Close below the lower line:\nbreakout', (21, F(90)), (25.5, F(58)), YEL)
        c.hline(F(61), RED, 'Stop above the\nwedge', x1=24)
    else:
        c.note('Both lines fall, but the lower\none is flatter: sellers are tiring', (9, F(33)), (12, F(55)), BLUE)
        c.note('Close above the upper line:\nbreakout', (21, F(90)), (25.5, F(58)), YEL)
        c.hline(F(36), RED, 'Stop below the\nwedge', x1=24)
    c.save(name)


@reg
def pa_18_falling():
    wedge(False, 'pa-18-falling')


@reg
def pa_18_rising():
    wedge(True, 'pa-18-rising')


# ---------- Lesson 19: moving average ----------
@reg
def pa_19_bounce():
    wps = [(0, 30), (6, 48), (9, 42), (15, 62), (18, 55), (24, 76), (27, 69), (33, 88), (36, 82), (39, 92)]
    cs = candles(path(wps, 1.1, 27), .9, 28)
    c = Chart(cs, (12, 104), 'A moving average as dynamic support', 'In a strong trend, pullbacks often stop near a rising average', pad=9, w=.6)
    e = c.ma(10, BLUE)
    c.rlabel(e[-1], 'Rising average:\nmoving support', BLUE)
    for k, x in enumerate([9, 18, 27, 36], 1):
        c.num(x, cs[x][2] - 5.5, k, YEL, 15)
    c.note('Price pulls back to the average,\nthen buyers step in again', (14, 94), (18, 58), YEL)
    c.save('pa-19-bounce')


@reg
def pa_19_chop():
    wps = [(0, 50), (3, 58), (6, 44), (9, 57), (12, 45), (15, 56), (18, 46), (21, 58), (24, 47), (27, 55), (30, 50), (33, 58), (36, 46)]
    cs = candles(path(wps, 1.2, 29), 1.0, 30)
    c = Chart(cs, (28, 74), 'A moving average in a sideways market', 'A flat average that price keeps crossing gives no edge', pad=9, w=.6)
    e = c.ma(10, BLUE)
    last = None
    for x, k in zip(c.xs, cs):
        side = k[3] > e[x]
        if last is not None and side != last:
            c.cross(x, e[x] if abs(e[x] - k[3]) < 99 else k[3], RED)
        last = side
    c.rlabel(e[-1], 'Flat average', BLUE)
    c.note('The average is flat and price crosses it again and again:\nno trend, so no pullback trade', (18, 69))
    c.save('pa-19-chop')


# ---------- Lesson 20: supply and demand ----------
def zones(inv, name):
    F = f_inv if inv else (lambda v: v)
    wps = [(0, 62), (5, 50), (8, 45), (13, 45.5), (14, 60), (15, 70), (18, 76), (22, 64), (26, 52), (27, 47), (28, 51), (33, 80)]
    over = {8: (None, 47, 44, 45), 9: (None, 47, 44, 45.6), 10: (None, 46.8, 43.8, 44.8), 11: (None, 46.5, 44, 45.3), 12: (None, 47, 44, 45.2), 13: (None, 46.6, 44.2, 45.5),
            14: (None, 62, 45, 60.5), 15: (None, 72, 59, 70), 27: (None, 50, 43.5, 47)}
    if inv:
        wps, over = mw(wps), mo(over)
    cl = path(wps, 1.1, 31, calm=[(8, 13, .2)])
    cs = candles(cl, .9, 32, over)
    t = 'Supply zone: base, impulse, return' if inv else 'Demand zone: base, impulse, return'
    s = 'Sellers left orders behind. Price returns to the zone and falls again' if inv else 'Buyers left orders behind. Price returns to the zone and rises again'
    c = Chart(cs, (5, 70) if inv else (30, 95), t, s, pad=9)
    col = RED if inv else GREEN
    c.zone(F(48), F(43), col, 'Supply zone' if inv else 'Demand zone', x1=7.5)
    c.note('Base: tight candles,\norders build up', (6.5, F(66)), (10.5, F(48.2)), BLUE)
    c.note('Impulse: a strong\nmove away', (11, F(88)), (14.6, F(64)), YEL)
    c.note('First return: the zone\nis defended', (23, F(34)), (27.2, F(43.5)), col)
    c.save(name)


@reg
def pa_20_demand():
    zones(False, 'pa-20-demand')


@reg
def pa_20_supply():
    zones(True, 'pa-20-supply')


if __name__ == '__main__':
    import sys
    for k, f in CH.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            f()
