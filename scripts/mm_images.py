"""Draws the Money Management lesson pictures (28 images, 1600x900 webp, dark theme) into public/lesson-images/mm-*.webp
Needs: pip install matplotlib pillow numpy.   Run from the project folder:  python3 scripts/mm_images.py
All numbers are worked examples or simulated teaching examples, not market data."""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch, FancyArrowPatch, Circle
from PIL import Image
from pa_engine import Chart, path, candles, OUT, BG, GRID, EDGE, GREEN, RED, BLUE, YEL, ORG, PUR, TXT, SUB, GREY

SIM = 'Teaching example, not real market data'


def card(title, sub=None, foot=None):
    fig = plt.figure(figsize=(16, 9), dpi=100)
    fig.patch.set_alpha(0)
    fig.add_artist(FancyBboxPatch((.001, .002), .998, .996, boxstyle='round,pad=0,rounding_size=0.018', transform=fig.transFigure, fc=BG, ec=EDGE, lw=2, zorder=-10))
    fig.text(.027, .925, title, fontsize=30, weight='bold', color=TXT, va='center')
    if sub:
        fig.text(.027, .872, sub, fontsize=19, color=SUB, va='center')
    if foot:
        fig.text(.973, .028, foot, fontsize=12, color=GREY, va='center', ha='right')
    return fig


def free(fig):  # a full-card axes in a 160 x 90 grid (y up), no axis
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 160); ax.set_ylim(0, 90); ax.axis('off'); ax.patch.set_alpha(0)
    return ax


def plot_ax(fig, rect=(.085, .13, .87, .66)):
    ax = fig.add_axes(rect); ax.patch.set_alpha(0)
    for sp in ('top', 'right'):
        ax.spines[sp].set_visible(False)
    for sp in ('left', 'bottom'):
        ax.spines[sp].set_color(EDGE); ax.spines[sp].set_linewidth(2)
    ax.tick_params(colors=SUB, labelsize=15, length=0, pad=8)
    ax.grid(axis='y', color=GRID, lw=1.5); ax.set_axisbelow(True)
    return ax


def save(fig, name):
    buf = io.BytesIO()
    fig.savefig(buf, format='png', dpi=100, transparent=True)
    plt.close(fig)
    buf.seek(0)
    im = Image.open(buf).convert('RGBA')
    assert im.size == (1600, 900), im.size
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=84, method=6)
    print('saved', name)


def box(ax, x, y, w, h, col=BLUE, title=None, body=None, tsize=21, bsize=16, fill=.10, align='center', lw=2.4, tcol=None):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=1.6', fc=col, ec='none', alpha=fill, zorder=2))
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=1.6', fc='none', ec=col, lw=lw, zorder=3))
    ha = 'center' if align == 'center' else 'left'
    tx = x + w / 2 if align == 'center' else x + 2.2
    if title and body:
        ax.text(tx, y + h - 3.3, title, color=tcol or col, fontsize=tsize, weight='bold', ha=ha, va='center', zorder=5)
        ax.text(tx, y + (h - 6.6) / 2, body, color=TXT, fontsize=bsize, ha=ha, va='center', zorder=5, linespacing=1.35)
    elif title:
        ax.text(tx, y + h / 2, title, color=tcol or col, fontsize=tsize, weight='bold', ha=ha, va='center', zorder=5, linespacing=1.25)


def arrow(ax, p1, p2, col=GREY, lw=3, rad=0.0, ms=22):
    ax.add_patch(FancyArrowPatch(p1, p2, arrowstyle='-|>', mutation_scale=ms, color=col, lw=lw, connectionstyle=f'arc3,rad={rad}', zorder=4, shrinkA=0, shrinkB=0))


def badge(ax, x, y, t, col=BLUE, r=2.6, size=19):
    ax.add_patch(Circle((x, y), r, fc=col, ec='none', zorder=6)); ax.text(x, y, str(t), color=BG, fontsize=size, weight='bold', ha='center', va='center', zorder=7)


def T(ax, x, y, t, col=TXT, size=17, ha='center', va='center', weight='bold'):
    ax.text(x, y, t, color=col, fontsize=size, weight=weight, ha=ha, va=va, zorder=8, linespacing=1.3)


CH = {}
def ch(fn):
    CH[fn.__name__] = fn
    return fn


# ------------------------------------------------------------------ lesson 1
@ch
def mm_01_pillars():
    fig = card('The four parts of money management', 'Together they keep you in the game long enough for your edge to work')
    ax = free(fig)
    items = [(BLUE, '1', 'Risk per trade', 'How much of the account\nyou accept losing\non ONE trade.\nExample: 1%'),
             (GREEN, '2', 'Position size', 'The size of the trade is\ncalculated from the stop\nloss. The stop decides the\nsize, not your feelings.'),
             (YEL, '3', 'Loss limits', 'A cap per day, week and\nmonth. When it is hit,\nyou stop and review\ninstead of chasing.'),
             (PUR, '4', 'Plan and review', 'Written rules, a journal\nand a monthly review so\nyou fix the real problem,\nnot a guess.')]
    w, g, x0 = 35, 3.2, 5
    for i, (c, n, t, b) in enumerate(items):
        x = x0 + i * (w + g)
        box(ax, x, 27, w, 38, c, t, b, tsize=22, bsize=17)
        badge(ax, x + w / 2, 66.5, n, c, r=3.2, size=22)
        arrow(ax, (x + w / 2, 27), (x + w / 2, 21), c, lw=3)
    box(ax, 5, 8, 150, 13, GREEN, 'Result: you survive losing streaks and keep enough money to take the next good trade', tsize=21, fill=.16)
    save(fig, 'mm-01-pillars')


def _seq_equity(seq, risk, rr):
    e = [100.0]
    for w in seq:
        e.append(e[-1] * (1 + risk * rr) if w else e[-1] * (1 - risk))
    return e


SEQ1 = [1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1]  # 17 wins, 23 losses, one run of 7 losses


@ch
def mm_01_two_traders():
    fig = card('Same 40 trades, different risk', 'Both win 17 of 40 trades (42.5%) with a 1:1.5 reward. Only the risk per trade is different.', SIM)
    ax = plot_ax(fig)
    a = _seq_equity(SEQ1, .10, 1.5); b = _seq_equity(SEQ1, .01, 1.5)
    x = range(len(a))
    ax.plot(x, a, color=RED, lw=4, label='Trader A: risks 10% per trade')
    ax.plot(x, b, color=GREEN, lw=4, label='Trader B: risks 1% per trade')
    ax.axhline(100, color=GREY, lw=1.6, ls='--')
    ax.set_xlabel('Trade number', color=SUB, fontsize=16, labelpad=8)
    ax.set_ylabel('Account (start = 100)', color=SUB, fontsize=16)
    ax.legend(loc='lower left', frameon=False, labelcolor=TXT, fontsize=17)
    lo = min(a); i = a.index(lo)
    ax.annotate(f'A falls to {lo:.0f}\n(down {100 - lo:.0f}%)', xy=(i, lo), xytext=(i + 3, lo + 22), color=RED, fontsize=17, weight='bold', arrowprops=dict(arrowstyle='-|>', color=RED, lw=2), ha='left')
    ax.annotate(f'B ends at {b[-1]:.0f}\n(deepest fall {100 - min(b):.0f}%)', xy=(40, b[-1]), xytext=(33, b[-1] + 26), color=GREEN, fontsize=17, weight='bold', arrowprops=dict(arrowstyle='-|>', color=GREEN, lw=2), ha='center')
    ax.set_ylim(min(a) - 12, 135)
    print('  A end', round(a[-1], 1), 'min', round(lo, 1), '| B end', round(b[-1], 1), 'min', round(min(b), 1))
    save(fig, 'mm-01-two-traders')


# ------------------------------------------------------------------ lesson 2
@ch
def mm_02_recovery():
    fig = card('The harder you fall, the harder the climb back', 'The gain needed to get back to break-even after a loss')
    ax = plot_ax(fig)
    loss = [5, 10, 20, 30, 40, 50, 60, 75, 90]
    need = [l / (100 - l) * 100 for l in loss]
    cols = [GREEN if l <= 10 else (YEL if l <= 20 else (ORG if l <= 40 else RED)) for l in loss]
    bars = ax.bar([f'-{l}%' for l in loss], need, color=cols, width=.62)
    ax.set_yscale('symlog', linthresh=100); ax.set_ylim(0, 1300); ax.set_yticks([0, 25, 50, 100, 300, 900]); ax.set_yticklabels(['0', '25%', '50%', '100%', '300%', '900%'])
    for b, n in zip(bars, need):
        ax.text(b.get_x() + b.get_width() / 2, n * 1.06 + 2, f'+{n:.1f}%'.replace('.0%', '%'), ha='center', va='bottom', color=TXT, fontsize=17, weight='bold')
    ax.set_xlabel('Loss from your peak', color=SUB, fontsize=16, labelpad=10)
    save(fig, 'mm-02-recovery')


@ch
def mm_02_streak():
    fig = card('Ten losing trades in a row', 'What is left of the account if every one of 10 trades loses, at different risk per trade', 'Worked example: balance after n losses = (1 - risk)^n')
    ax = plot_ax(fig)
    n = np.arange(0, 11)
    for r, c in ((1, GREEN), (2, BLUE), (5, YEL), (10, ORG), (20, RED)):
        v = 100 * (1 - r / 100) ** n
        ax.plot(n, v, color=c, lw=4, marker='o', ms=7)
        ax.text(10.18, v[-1], f'{r}% risk: {v[-1]:.1f}% left', color=c, fontsize=16, weight='bold', va='center')
    ax.set_xlim(0, 13.4); ax.set_ylim(0, 106); ax.set_xticks(range(0, 11)); ax.set_yticks([0, 25, 50, 75, 100]); ax.set_yticklabels(['0', '25%', '50%', '75%', '100%'])
    ax.set_xlabel('Losing trades in a row', color=SUB, fontsize=16, labelpad=8)
    save(fig, 'mm-02-streak')


# ------------------------------------------------------------------ lesson 3
@ch
def mm_03_risk_table():
    fig = card('How much is 1%? Money at risk per trade', 'Balance multiplied by the risk percentage', 'Worked example')
    ax = free(fig)
    cols = ['Balance', '0.5% risk', '1% risk', '2% risk', '5% risk']
    pcts = [.005, .01, .02, .05]
    bals = [500, 1000, 5000, 10000, 50000]
    x0, y0, cw, rh = 8, 60, 28.5, 8.6
    for j, c in enumerate(cols):
        col = BLUE if j == 0 else (GREEN if j == 2 else (RED if j == 4 else SUB))
        ax.add_patch(Rectangle((x0 + j * cw, y0), cw - .6, rh - .6, fc=col, alpha=.18, ec='none'))
        T(ax, x0 + j * cw + cw / 2 - .3, y0 + rh / 2 - .3, c, col, 19)
    for i, bl in enumerate(bals):
        y = y0 - (i + 1) * rh
        for j in range(5):
            hi = j == 2
            ax.add_patch(Rectangle((x0 + j * cw, y), cw - .6, rh - .6, fc=GREEN if hi else EDGE, alpha=.14 if hi else .55, ec='none'))
            v = bl * pcts[j - 1] if j else bl
            t = f'${v:,.2f}' if v % 1 else f'${v:,.0f}'
            T(ax, x0 + j * cw + cw / 2 - .3, y + rh / 2 - .3, t, GREEN if hi else TXT, 21 if hi else 19)
    T(ax, 80, 6.5, 'A 1% risk on a 1,000 account is 10. The loss is small enough that a bad run does not hurt.', SUB, 17, weight='normal')
    save(fig, 'mm-03-risk-table')


@ch
def mm_03_streaks():
    fig = card('Losing streaks are normal', 'Chance of at least one losing streak of this length inside 100 trades', 'Exact probability for independent trades')
    ax = plot_ax(fig)
    ks = ['5 in a row', '8 in a row', '10 in a row', '12 in a row']
    data = {'40% win rate': [97.6, 49.0, 20.5, 7.7], '50% win rate': [81.0, 17.0, 4.4, 1.1], '60% win rate': [45.9, 3.6, 0.6, 0.1]}
    cs = [RED, YEL, GREEN]
    w = .26
    for i, (k, v) in enumerate(data.items()):
        xs = np.arange(4) + (i - 1) * w
        bars = ax.bar(xs, v, width=w - .02, color=cs[i], label=k)
        for b, val in zip(bars, v):
            ax.text(b.get_x() + b.get_width() / 2, val + 1.5, f'{val:g}%', ha='center', color=TXT, fontsize=14, weight='bold')
    ax.set_xticks(range(4)); ax.set_xticklabels(ks); ax.set_ylim(0, 112); ax.set_yticks([0, 25, 50, 75, 100]); ax.set_yticklabels(['0', '25%', '50%', '75%', '100%'])
    ax.legend(loc='upper right', frameon=False, labelcolor=TXT, fontsize=17)
    save(fig, 'mm-03-streaks')


# ------------------------------------------------------------------ lesson 4
@ch
def mm_04_formula():
    fig = card('The position size formula', 'Five steps for any forex trade. The stop loss decides the size.')
    ax = free(fig)
    steps = [(BLUE, 'Balance', '5,000'), (YEL, 'x Risk %', '1%'), (ORG, '= Money at risk', '50'), (PUR, '/ (Stop pips x\npip value per lot)', '25 x 10 = 250'), (GREEN, '= Lot size', '0.20')]
    w, g, x0 = 26, 5, 5.5
    for i, (c, t, v) in enumerate(steps):
        x = x0 + i * (w + g)
        box(ax, x, 34, w, 28, c, None, None, fill=.12)
        T(ax, x + w / 2, 53.5, t, c, 19)
        T(ax, x + w / 2, 41.5, v, TXT, 26)
        badge(ax, x + 3.4, 62, i + 1, c, r=2.5, size=18)
        if i < 4:
            arrow(ax, (x + w + .4, 48), (x + w + g - .4, 48), GREY, lw=3)
    T(ax, 80, 26, 'Lots = (Balance x Risk %) / (Stop distance in pips x Pip value per lot)', TXT, 22)
    T(ax, 80, 17.5, 'On EUR/USD one standard lot is worth about 10 per pip, so 0.20 lot is worth about 2 per pip.', SUB, 17, weight='normal')
    T(ax, 80, 10.5, 'Check the pip value for your pair and account currency in your broker platform.', SUB, 17, weight='normal')
    save(fig, 'mm-04-formula')


@ch
def mm_04_example():
    # drawn on a pip scale: 0 pips = 1.0800, so entry 1.0850 = 50, stop 1.0825 = 25, target 1.0900 = 100
    cl = path([(0, 68), (8, 86), (14, 58), (20, 52), (23, 50)], noise=1.4, seed=7)
    c = Chart(candles(cl, wick=1.6, seed=4), (4, 122), 'Worked example: EUR/USD long', 'Balance 5,000, risk 1% = 50, stop 25 pips: size = 50 / (25 x 10) = 0.20 lot', pad=30, fs=.95)
    c.ax.set_xlim(-1, 60); c.right = 60
    c.zone(25, 50, RED, None, x1=23, x2=46, a=.18)
    c.zone(50, 100, GREEN, None, x1=23, x2=46, a=.14)
    c.hline(50, BLUE, None, x1=23, x2=50, ls='-', lw=2.6)
    c.ax.text(50.8, 50, 'Entry 1.0850', color=BLUE, fontsize=15, weight='bold', va='center', ha='left')
    c.ax.text(50.8, 25, 'Stop 1.0825', color=RED, fontsize=15, weight='bold', va='center', ha='left')
    c.ax.text(50.8, 100, 'Target 1.0900', color=GREEN, fontsize=15, weight='bold', va='center', ha='left')
    c.text(34.5, 37.5, 'Risk: 25 pips = 50', RED, 17)
    c.text(34.5, 75, 'Reward: 50 pips = 100  (1:2)', GREEN, 17)
    c.note('Position size\n0.20 lot', (11, 30), None, YEL, 19)
    c.save('mm-04-example')


# ------------------------------------------------------------------ lesson 5
@ch
def mm_05_instruments():
    fig = card('One idea, three kinds of contract', 'The risk amount is the same. Only the size unit changes.')
    ax = free(fig)
    cols = [(BLUE, 'Forex', 'Size in lots', 'Lots =\nrisk / (stop pips\nx pip value per lot)', 'Pip value per lot\nLot step and minimum lot'),
            (YEL, 'Crypto', 'Size in coins', 'Coins =\nrisk / (entry price\n- stop price)', 'Minimum order size\nFees and funding rate'),
            (PUR, 'Indices and Deriv', 'Size in lots or contracts', 'Lots =\nrisk / (stop points\nx value per point)', 'Contract size and point value\nMinimum, step and maximum lot')]
    w, g, x0 = 47, 4.5, 5.5
    for i, (c, t, u, f, k) in enumerate(cols):
        x = x0 + i * (w + g)
        box(ax, x, 12, w, 62, c, None, None, fill=.09)
        T(ax, x + w / 2, 67, t, c, 25)
        T(ax, x + w / 2, 59, u, TXT, 18)
        ax.plot([x + 4, x + w - 4], [54.5, 54.5], color=c, lw=1.6, alpha=.6)
        T(ax, x + w / 2, 48, 'FORMULA', c, 14)
        T(ax, x + w / 2, 39.5, f, TXT, 17.5)
        T(ax, x + w / 2, 27, 'CHECK FIRST', c, 14)
        T(ax, x + w / 2, 19.5, k, SUB, 16.5, weight='normal')
    save(fig, 'mm-05-instruments')


@ch
def mm_05_crypto():
    fig = card('Crypto example: position value is not your risk', 'Balance 2,000. Risk 1% = 20. Buy BTC at 60,000 with a stop at 58,800 (1,200 away, 2%).', 'Worked example, fees ignored')
    ax = free(fig)
    sx = 85 / 2000
    rows = [('Account', 2000, BLUE), ('Position value', 1000, YEL), ('Money you can lose', 20, RED)]
    for i, (t, v, c) in enumerate(rows):
        y = 56 - i * 16
        ax.add_patch(Rectangle((40, y), max(v * sx, .6), 8, fc=c, ec='none', alpha=.9, zorder=3))
        T(ax, 38, y + 4, t, c, 19, ha='right')
        T(ax, 40 + max(v * sx, .6) + 2, y + 4, f'{v:,}' + ('  (1% of the account)' if v == 20 else '  (50% of the account)' if v == 1000 else ''), TXT, 18, ha='left')
    box(ax, 14, 5, 132, 11, GREEN, 'Coins = 20 / 1,200 = 0.0167 BTC   (0.0167 x 60,000 = about 1,000)', tsize=21, fill=.14)
    save(fig, 'mm-05-crypto')


# ------------------------------------------------------------------ lesson 6
@ch
def mm_06_atr():
    cl = path([(0, 98), (10, 101), (18, 104.4), (22, 104.3), (23, 103.6), (24, 103.9), (30, 108), (40, 112.5)], noise=.5, seed=11)
    cs = candles(cl, wick=.45, seed=5, over={24: (103.6, 104.4, 101.7, 104.1)})
    c = Chart(cs, (96, 115), 'Stop inside the noise vs a stop outside it', 'ATR (average true range) measures how far a candle normally travels. Place stops beyond that noise.', pad=26, fs=.95)
    c.ax.set_xlim(-1, 58); c.right = 58
    c.hline(104.2, BLUE, None, x1=19, x2=47, ls='-', lw=2.4)
    c.ax.text(47.3, 104.2, 'Entry', color=BLUE, fontsize=15, weight='bold', va='center')
    c.hline(102.8, RED, None, x1=19, x2=47)
    c.ax.text(47.3, 102.8, 'Tight stop', color=RED, fontsize=15, weight='bold', va='center')
    c.hline(100.9, GREEN, None, x1=19, x2=47)
    c.ax.text(47.3, 100.9, '1.5 x ATR stop', color=GREEN, fontsize=15, weight='bold', va='center')
    c.cross(24, 101.7, RED)
    c.note('The tight stop is hit by a normal wick,\nthen price goes on without you', (35, 98.2), (24.3, 101.5), RED, 15)
    c.note('The ATR stop survives\nand the trade works', (40, 110), (40, 111.8), GREEN, 15)
    c.save('mm-06-atr')


@ch
def mm_06_size_vs_stop():
    fig = card('A wider stop means a smaller position', 'Risk is fixed at 100 on every trade. EUR/USD, pip value 10 per lot.', 'Worked example')
    ax = plot_ax(fig)
    stops = [10, 20, 40, 50]
    lots = [100 / (s * 10) for s in stops]
    bars = ax.bar([f'{s} pip stop' for s in stops], lots, color=[GREEN, BLUE, YEL, ORG], width=.55)
    for b, l, s in zip(bars, lots, stops):
        ax.text(b.get_x() + b.get_width() / 2, l + .03, f'{l:.2f} lot', ha='center', color=TXT, fontsize=21, weight='bold')
        ax.text(b.get_x() + b.get_width() / 2, l / 2, f'Max loss\n= 100', ha='center', va='center', color=BG, fontsize=17, weight='bold')
    ax.set_ylim(0, 1.2); ax.set_yticks([0, .25, .5, .75, 1.0]); ax.set_yticklabels(['0', '0.25', '0.50', '0.75', '1.00 lot'])
    save(fig, 'mm-06-size-vs-stop')


# ------------------------------------------------------------------ lesson 7
@ch
def mm_07_breakeven():
    fig = card('What win rate do you need?', 'Break-even win rate = 1 / (1 + reward-to-risk), before costs', 'Worked example')
    ax = plot_ax(fig)
    rr = np.linspace(.4, 4.2, 200)
    be = 100 / (1 + rr)
    ax.fill_between(rr, be, 100, color=GREEN, alpha=.10); ax.fill_between(rr, 0, be, color=RED, alpha=.10)
    ax.plot(rr, be, color=TXT, lw=4)
    for r, lab, dy in ((.5, '1:0.5', 7), (1, '1:1', 7), (2, '1:2', 7), (3, '1:3', 7), (4, '1:4', 7)):
        v = 100 / (1 + r)
        ax.scatter([r], [v], s=220, color=YEL, zorder=6)
        ax.text(r + (.08 if r < 3 else 0), v + dy, f'{lab}  needs {v:.1f}%'.replace('.0%', '%'), color=YEL, fontsize=16, weight='bold', ha='left' if r < 3 else ('center' if r == 3 else 'right'))
    ax.text(3.0, 85, 'Profit zone (before costs)', color=GREEN, fontsize=19, weight='bold', ha='center')
    ax.text(1.5, 9, 'Losing zone', color=RED, fontsize=19, weight='bold', ha='center')
    ax.set_xlim(.3, 4.3); ax.set_ylim(0, 100); ax.set_yticks([0, 25, 50, 75, 100]); ax.set_yticklabels(['0', '25%', '50%', '75%', '100%'])
    ax.set_xlabel('Reward compared with risk (R)', color=SUB, fontsize=16, labelpad=8); ax.set_ylabel('Win rate you need', color=SUB, fontsize=16)
    save(fig, 'mm-07-breakeven')


@ch
def mm_07_rr():
    cl = path([(0, 100), (9, 101.4), (16, 100.6), (21, 100.4)], noise=.28, seed=3)
    c = Chart(candles(cl, wick=.25, seed=8), (97, 106.5), 'A 1:2 trade drawn on the chart', 'Risk 2 points to make 4 points. The stop and the target are placed before entry.', pad=36, fs=.95)
    c.ax.set_xlim(-1, 60); c.right = 60
    c.zone(98.4, 100.4, RED, None, x1=21, x2=47, a=.20)
    c.zone(100.4, 104.4, GREEN, None, x1=21, x2=47, a=.15)
    c.hline(100.4, BLUE, None, x1=21, x2=51, ls='-', lw=2.6)
    c.ax.text(51.8, 100.4, 'Entry', color=BLUE, fontsize=15, weight='bold', va='center')
    c.ax.text(51.8, 98.4, 'Stop', color=RED, fontsize=15, weight='bold', va='center')
    c.ax.text(51.8, 104.4, 'Target', color=GREEN, fontsize=15, weight='bold', va='center')
    c.text(34, 99.4, 'Risk = 1R', RED, 19)
    c.text(34, 102.4, 'Reward = 2R', GREEN, 19)
    c.note('Win 1 trade, lose 2:\nyou still break even', (10, 104.2), None, YEL, 16)
    c.save('mm-07-rr')


# ------------------------------------------------------------------ lesson 8
@ch
def mm_08_expectancy():
    fig = card('Expectancy: what one trade is worth on average', 'Expectancy = (win rate x average win) - (loss rate x average loss), measured in R', 'Worked example')
    ax = free(fig)
    hdr = ['System', 'Win rate', 'Average win', 'Average loss', 'Expectancy per trade']
    xs = [6, 36, 62, 87, 112]
    for x, h in zip(xs, hdr):
        T(ax, x, 68, h, SUB, 16.5, ha='left')
    ax.plot([5, 155], [64.5, 64.5], color=EDGE, lw=2)
    rows = [('A', .40, 3, 1, GREEN), ('B', .70, .5, 1, YEL), ('C', .55, 1, 1, YEL), ('D', .30, 2, 1, RED)]
    for i, (n, w, aw, al, c) in enumerate(rows):
        y = 56 - i * 12.5
        e = w * aw - (1 - w) * al
        T(ax, xs[0], y, n, TXT, 24, ha='left'); T(ax, xs[1], y, f'{w * 100:.0f}%', TXT, 22, ha='left')
        T(ax, xs[2], y, f'+{aw:g}R', GREEN, 22, ha='left'); T(ax, xs[3], y, f'-{al:g}R', RED, 22, ha='left')
        col = GREEN if e > .2 else (YEL if e >= 0 else RED)
        ax.add_patch(Rectangle((xs[4], y - 3), max(abs(e) * 32, .8), 6, fc=col, ec='none', alpha=.9))
        T(ax, xs[4] + max(abs(e) * 32, .8) + 1.5, y, f'{e:+.2f}R', col, 22, ha='left')
        print('  system', n, round(e, 3))
    T(ax, 80, 9, 'A wins only 4 times in 10 and still makes the most. D wins 3 times in 10 and loses money.', SUB, 17.5, weight='normal')
    save(fig, 'mm-08-expectancy')


R20 = [-1, -1, 2.1, -1, 3.0, -1, -1, 1.5, -1, 2.4, -1, -.5, 2.0, -1, -1, 3.2, 1.2, -1, 2.6, -1]


@ch
def mm_08_rmultiples():
    fig = card('20 trades written in R', 'Each bar is one trade. R is the amount you risked, so -1R is a full stop-out.', SIM)
    ax = plot_ax(fig)
    x = np.arange(1, 21)
    ax.bar(x, R20, color=[GREEN if r > 0 else RED for r in R20], width=.62)
    cum = np.cumsum(R20)
    ax.plot(x, cum, color=YEL, lw=4, marker='o', ms=7, label='Running total in R')
    ax.axhline(0, color=GREY, lw=1.6)
    ax.text(20.3, cum[-1], f'{cum[-1]:+.1f}R', color=YEL, fontsize=20, weight='bold', va='center')
    ax.set_xlim(.4, 21.8); ax.set_xticks(range(1, 21)); ax.set_ylim(-2, 8.4)
    ax.legend(loc='upper left', frameon=False, labelcolor=TXT, fontsize=17)
    ax.set_xlabel('Trade number', color=SUB, fontsize=16, labelpad=8)
    w = [r for r in R20 if r > 0]; l = [r for r in R20 if r <= 0]
    print('  20 trades net', sum(R20), 'wins', len(w), 'avg win', round(sum(w) / len(w), 3), 'avg loss', round(sum(l) / len(l), 3), 'exp', round(sum(R20) / 20, 3))
    save(fig, 'mm-08-rmultiples')


# ------------------------------------------------------------------ lesson 9
@ch
def mm_09_ladder():
    cl = path([(0, 100), (8, 100.6), (14, 100.1), (18, 100.05), (24, 102.4), (30, 104.6), (36, 106.4), (42, 105.6)], noise=.22, seed=6)
    c = Chart(candles(cl, wick=.22, seed=2), (97.2, 107.4), 'A take profit ladder', 'Risk 2 points (1R). Take profits at 1R, 2R and 3R and close the position in three parts.', pad=24, fs=.95)
    c.ax.set_xlim(-1, 58); c.right = 58
    c.zone(98, 100, RED, None, x1=18, x2=44, a=.18)
    c.hline(100, BLUE, None, x1=18, x2=47, ls='-', lw=2.6)
    c.ax.text(47.2, 100, 'Entry', color=BLUE, fontsize=15, weight='bold', va='center')
    c.ax.text(47.2, 98, 'Stop  -1R', color=RED, fontsize=15, weight='bold', va='center')
    for lv, lab in ((102, 'TP1  +1R\nclose 50%'), (104, 'TP2  +2R\nclose 25%'), (106, 'TP3  +3R\nclose 25%')):
        c.hline(lv, GREEN, None, x1=18, x2=47)
        c.ax.text(47.2, lv, lab, color=GREEN, fontsize=14, weight='bold', va='center', linespacing=1.1)
    c.save('mm-09-ladder')


@ch
def mm_09_flow():
    fig = card('Four ways the same trade can end', 'Ladder: close 50% at +1R, 25% at +2R, 25% at +3R. Stop goes to entry after TP1.', 'Result in R, before costs')
    ax = free(fig)
    rows = [(RED, 'Stopped out before TP1', 'The full stop loss is hit', '-1.00R'),
            (YEL, 'TP1, then price returns to entry', '50% closed at +1R, rest closed at entry', '+0.50R'),
            (BLUE, 'TP1 and TP2, then back to entry', '0.5 x 1R + 0.25 x 2R + 0.25 x 0R', '+1.00R'),
            (GREEN, 'All three targets reached', '0.5 x 1R + 0.25 x 2R + 0.25 x 3R', '+1.75R')]
    for i, (c, t, d, r) in enumerate(rows):
        y = 58 - i * 17
        box(ax, 5, y, 150, 14, c, None, None, fill=.10)
        badge(ax, 11, y + 7, i + 1, c, r=3)
        T(ax, 17, y + 9.8, t, c, 21, ha='left')
        T(ax, 17, y + 4.2, d, SUB, 16.5, ha='left', weight='normal')
        T(ax, 148, y + 7, r, c, 30, ha='right')
    save(fig, 'mm-09-flow')


# ------------------------------------------------------------------ lesson 10
@ch
def mm_10_margin():
    fig = card('Margin: the deposit your broker holds', 'Margin needed to open 1 standard lot of EUR/USD (100,000 units at 1.1000)', 'Worked example, USD account')
    ax = plot_ax(fig)
    levs = ['1:10', '1:30', '1:100', '1:500']
    m = [110000 / 10, 110000 / 30, 110000 / 100, 110000 / 500]
    bars = ax.bar(levs, m, color=[RED, ORG, YEL, GREEN], width=.55)
    for b, v in zip(bars, m):
        ax.text(b.get_x() + b.get_width() / 2, v + 250, f'{v:,.0f}', ha='center', color=TXT, fontsize=22, weight='bold')
    ax.set_ylim(0, 12800); ax.set_yticks([0, 3000, 6000, 9000, 12000]); ax.set_yticklabels(['0', '3,000', '6,000', '9,000', '12,000'])
    ax.set_xlabel('Leverage', color=SUB, fontsize=16, labelpad=8)
    ax.text(3.45, 12000, 'More leverage = less margin needed.\nIt does NOT change how much\nyou lose when the stop is hit.', color=YEL, fontsize=17, weight='bold', ha='right', va='top')
    save(fig, 'mm-10-margin')


@ch
def mm_10_lotsize():
    fig = card('What really blows accounts: the lot size', 'Account 1,000. Stop 30 pips. Pip value 10 per lot. Loss when the stop is hit:', 'Worked example')
    ax = plot_ax(fig)
    lots = [.03, .10, .30, 1.00]
    loss = [l * 30 * 10 for l in lots]
    pct = [v / 10 for v in loss]
    cols = [GREEN, YEL, ORG, RED]
    bars = ax.bar([f'{l:.2f} lot' for l in lots], pct, color=cols, width=.55)
    for b, p, v in zip(bars, pct, loss):
        ax.text(b.get_x() + b.get_width() / 2, p + .8, f'-{v:,.0f}  ({p:g}% of account)', ha='center', color=TXT, fontsize=18, weight='bold')
    ax.set_ylim(0, 36); ax.set_yticks([0, 10, 20, 30]); ax.set_yticklabels(['0', '10%', '20%', '30%'])
    save(fig, 'mm-10-lotsize')


# ------------------------------------------------------------------ lesson 11
@ch
def mm_11_limits():
    fig = card('Guardrails: one limit for every time frame', 'Example limits. Choose numbers that fit your account and write them down.')
    ax = free(fig)
    rows = [(GREEN, 'Per trade', '1%', 'The stop loss and position size', 40),
            (YEL, 'Per day', '3%', 'Stop trading for the day', 54),
            (ORG, 'Per week', '5%', 'Pause and review every trade', 68),
            (RED, 'Per month', '8%', 'Half size or demo until the review', 82)]
    for i, (c, t, p, a, w) in enumerate(rows):
        y = 60 - i * 17
        ax.add_patch(FancyBboxPatch((5, y), w, 13, boxstyle='round,pad=0,rounding_size=1.4', fc=c, ec='none', alpha=.22, zorder=2))
        ax.add_patch(FancyBboxPatch((5, y), w, 13, boxstyle='round,pad=0,rounding_size=1.4', fc='none', ec=c, lw=2.4, zorder=3))
        T(ax, 8, y + 6.5, t, c, 22, ha='left'); T(ax, 5 + w - 3, y + 6.5, p, TXT, 28, ha='right')
        T(ax, 5 + w + 3, y + 6.5, a, TXT, 18, ha='left', weight='normal')
    save(fig, 'mm-11-limits')


@ch
def mm_11_stack():
    fig = card('Three trades can be one big trade', 'Long EUR/USD, long GBP/USD and long AUD/USD all bet on a weaker US dollar', 'Worked example, 1% risk on each')
    ax = free(fig)
    for i, (n, c) in enumerate((('EUR/USD long', BLUE), ('GBP/USD long', PUR), ('AUD/USD long', YEL))):
        y = 58 - i * 11.5
        box(ax, 8, y, 30, 9, c, n, None, tsize=18, fill=.14)
        T(ax, 44, y + 4.5, '1%', c, 22, ha='left')
    for i, c in enumerate((BLUE, PUR, YEL)):
        ax.add_patch(Rectangle((68, 22 + i * 11), 28, 10.4, fc=c, ec='none', alpha=.85, zorder=3))
        T(ax, 82, 27.2 + i * 11, '1%', BG, 22)
    T(ax, 82, 59, 'Total open risk', TXT, 20)
    T(ax, 104, 38, '= 3%', RED, 36, ha='left')
    box(ax, 5, 5, 150, 11, GREEN, 'If the dollar rises, all three can hit their stops together. Treat related trades as ONE and cap the total.', tsize=16, fill=.12)
    save(fig, 'mm-11-stack')


# ------------------------------------------------------------------ lesson 12
@ch
def mm_12_compound():
    fig = card('Compounding: risk a percentage, not a fixed amount', 'Expected average path: 200 trades, 0.3R expectancy, start 1,000. Real results vary.', 'Worked example, not a promise')
    ax = plot_ax(fig)
    n = np.arange(0, 201)
    for r, c in ((.5, BLUE), (1, GREEN), (2, ORG)):
        v = 1000 * (1 + .3 * r / 100) ** n
        ax.plot(n, v, color=c, lw=4)
        ax.text(203, v[-1] + {.5: -90, 1: 110, 2: 0}[r], f'{r:g}% risk: {v[-1]:,.0f}', color=c, fontsize=15, weight='bold', va='center')
        print('  compound', r, round(v[-1]))
    fixed = 1000 + n * 3
    ax.plot(n, fixed, color=GREY, lw=3, ls='--')
    ax.text(203, fixed[-1] + 10, f'Fixed 10 per trade: {fixed[-1]:,.0f}', color=SUB, fontsize=15, weight='bold', va='center')
    ax.set_xlim(0, 262); ax.set_xticks([0, 50, 100, 150, 200]); ax.set_ylim(0, 3700)
    ax.set_yticks([0, 1000, 2000, 3000]); ax.set_yticklabels(['0', '1,000', '2,000', '3,000'])
    ax.set_xlabel('Trades', color=SUB, fontsize=16, labelpad=8)
    save(fig, 'mm-12-compound')


@ch
def mm_12_martingale():
    fig = card('The martingale trap: doubling after every loss', 'Start with 1% risk and double the risk after each loss', 'Worked example')
    ax = plot_ax(fig)
    k = np.arange(1, 8)
    nxt = 2.0 ** (k - 1)
    cum = np.cumsum(nxt)
    bars = ax.bar([f'After {i} loss' + ('es' if i > 1 else '') for i in k], nxt, color=[GREEN, GREEN, YEL, YEL, ORG, RED, RED], width=.6)
    for b, v in zip(bars, nxt):
        ax.text(b.get_x() + b.get_width() / 2, v + 1.5, f'{v:g}%', ha='center', color=TXT, fontsize=19, weight='bold')
    ax.set_ylim(0, 78); ax.set_yticks([0, 20, 40, 60]); ax.set_yticklabels(['0', '20%', '40%', '60%'])
    ax.tick_params(axis='x', labelsize=13)
    ax.text(.1, 66, 'Risk on the next trade', color=SUB, fontsize=17, weight='bold')
    ax.text(.1, 58, f'After 6 losses in a row you have lost {cum[5]:.0f}% of the account.\nThe next bet would need 64%, more than is left.', color=RED, fontsize=17, weight='bold', va='top')
    save(fig, 'mm-12-martingale')


# ------------------------------------------------------------------ lesson 13
@ch
def mm_13_tilt():
    fig = card('The tilt cycle', 'How one normal loss turns into a blown week')
    ax = free(fig)
    nodes = [(RED, 'A normal loss', 80, 70), (ORG, 'Anger and the need\nto win it back', 128, 52), (YEL, 'Bigger size,\nno real setup', 114, 20), (RED, 'A bigger loss', 46, 20), (ORG, 'Shame and more\nrisk to fix it', 32, 52)]
    pos = []
    for c, t, x, y in nodes:
        box(ax, x - 18, y - 6, 36, 12, c, t, None, tsize=17, fill=.14)
        pos.append((x, y))
    arrow(ax, (98.5, 68), (118, 58), GREY, 3, -.1)
    arrow(ax, (126, 46), (120, 26.5), GREY, 3, -.1)
    arrow(ax, (96, 20), (64.5, 20), GREY, 3, 0)
    arrow(ax, (42, 26.5), (36, 46), GREY, 3, -.1)
    arrow(ax, (40, 58), (62, 68), GREY, 3, -.1)
    box(ax, 56, 38, 48, 14, GREEN, 'Break the cycle here:\nstop for the day', None, tsize=18, fill=.2)
    T(ax, 80, 33, 'Rules decide, feelings do not', SUB, 15.5, weight='normal')
    save(fig, 'mm-13-tilt')


@ch
def mm_13_rules():
    fig = card('If-then rules you decide when you are calm', 'Write them before the trade, because you will not think clearly during a losing streak')
    ax = free(fig)
    rows = [(YEL, 'IF I lose 2 trades in a row', 'THEN take a 15-minute break and re-read my plan'),
            (ORG, 'IF I lose 3% in one day', 'THEN close the platform until tomorrow'),
            (RED, 'IF I want to double my size to win it back', 'THEN halve the size instead and write down why'),
            (BLUE, 'IF I break a rule', 'THEN log it in the journal and take no trade for one hour'),
            (PUR, 'IF I feel angry, tired or bored', 'THEN no new trades, only review')]
    for i, (c, a, b) in enumerate(rows):
        y = 60 - i * 13.2
        box(ax, 5, y, 150, 11, c, None, None, fill=.10, lw=2.2)
        T(ax, 8, y + 5.5, a, c, 19, ha='left'); T(ax, 80, y + 5.5, b, TXT, 18, ha='left', weight='normal')
        ax.plot([77.5, 77.5], [y + 2, y + 9], color=c, lw=1.5, alpha=.6)
    save(fig, 'mm-13-rules')


# ------------------------------------------------------------------ lesson 14
@ch
def mm_14_plan():
    fig = card('A one-page money management plan', 'Example. Fill in your own numbers and keep it where you can see it before every trade.')
    ax = free(fig)
    left = [('Risk per trade', '1% of the account'), ('Maximum open risk', '3% across all trades'), ('Daily loss limit', '3%, then stop for the day'), ('Weekly loss limit', '5%, then review the week')]
    right = [('Minimum reward to risk', '1:2 before entry'), ('Maximum trades per day', '3'), ('News rule', 'No new entry 15 min before high-impact news'), ('Review', 'Every Sunday and on the 1st of the month')]
    for col, items, x in ((GREEN, left, 5), (BLUE, right, 83)):
        for i, (k, v) in enumerate(items):
            y = 62 - i * 14
            box(ax, x, y, 72, 11.5, col, None, None, fill=.09, lw=2)
            T(ax, x + 3, y + 8, k, col, 16, ha='left'); T(ax, x + 3, y + 3.5, v, TXT, 18.5, ha='left', weight='normal')
    T(ax, 80, 9, 'Sign it, date it, and change it only at your monthly review, never in the middle of a trade.', SUB, 17, weight='normal')
    save(fig, 'mm-14-plan')


@ch
def mm_14_journal():
    fig = card('A journal that measures R', 'Eight trades and the numbers that matter at the monthly review', SIM)
    ax = free(fig)
    hdr = [('#', 6), ('Pair', 14), ('Side', 34), ('Risk', 48), ('Result', 62), ('Plan followed?', 80)]
    for h, x in hdr:
        T(ax, x, 70, h, SUB, 15, ha='left')
    ax.plot([5, 105], [66.5, 66.5], color=EDGE, lw=2)
    rows = [('EUR/USD', 'Buy', '1%', 2.0, 'Yes'), ('GBP/USD', 'Sell', '1%', -1, 'Yes'), ('XAU/USD', 'Buy', '1%', -1, 'No: moved stop'), ('USD/JPY', 'Sell', '1%', 1.5, 'Yes'),
            ('EUR/USD', 'Sell', '1%', -1, 'Yes'), ('BTC/USD', 'Buy', '0.5%', 3.0, 'Yes'), ('AUD/USD', 'Buy', '1%', -.5, 'Yes'), ('GBP/JPY', 'Sell', '1%', 1.0, 'Yes')]
    for i, (p, s, r, v, f) in enumerate(rows):
        y = 61 - i * 6.6
        col = GREEN if v > 0 else RED
        T(ax, 6, y, str(i + 1), SUB, 15, ha='left'); T(ax, 14, y, p, TXT, 15, ha='left'); T(ax, 34, y, s, TXT, 15, ha='left'); T(ax, 48, y, r, TXT, 15, ha='left')
        T(ax, 62, y, f'{v:+.1f}R', col, 16, ha='left'); T(ax, 80, y, f, GREEN if f == 'Yes' else RED, 14.5, ha='left')
    tot = sum(r[3] for r in rows); wins = sum(1 for r in rows if r[3] > 0)
    print('  journal total', tot, 'wins', wins, 'avg', tot / 8)
    box(ax, 112, 14, 43, 56, YEL, None, None, fill=.10)
    T(ax, 133.5, 64, 'Review', YEL, 22)
    for i, (k, v) in enumerate((('Trades', '8'), ('Win rate', f'{wins / 8 * 100:.0f}%'), ('Net result', f'{tot:+.1f}R'), ('Average', f'{tot / 8:+.3f}R'), ('Rules broken', '1 of 8'))):
        y = 54 - i * 8.6
        T(ax, 116, y, k, SUB, 16, ha='left'); T(ax, 152, y, v, TXT, 19, ha='right')
    save(fig, 'mm-14-journal')


if __name__ == '__main__':
    only = sys.argv[1:]
    for k, fn in CH.items():
        if not only or any(o in k for o in only):
            fn()
