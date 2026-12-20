"""Small chart engine for the Price Action lesson pictures (1600x900 webp, dark theme).
All charts are simulated teaching examples, not market data."""
import io, os
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'lesson-images')
BG, GRID, EDGE = '#0b1220', '#16213a', '#1e2a4a'
GREEN, RED, BLUE, YEL, ORG, PUR = '#22c55e', '#ef4444', '#60a5fa', '#fbbf24', '#fb923c', '#a78bfa'
TXT, SUB, GREY = '#e6ebf7', '#8b97b3', '#64708f'
plt.rcParams['font.family'] = 'DejaVu Sans'


def f_inv(v):
    return 100 - v


def path(wps, noise=1.0, seed=1, calm=None):
    xs = [p[0] for p in wps]; ys = [p[1] for p in wps]; n = xs[-1] + 1
    base = np.interp(np.arange(n), xs, ys)
    nz = np.random.default_rng(seed).normal(0, noise, n)
    for a, b, k in (calm or []):
        nz[a:b + 1] *= k
    for x in xs:
        nz[x] = 0
    return base + nz


def candles(closes, wick=1.0, seed=2, over=None):
    over = over or {}
    rng = np.random.default_rng(seed)
    out, prev = [], closes[0]
    for i, cl in enumerate(closes):
        hh = abs(rng.normal(0, wick)) + .3; ll = abs(rng.normal(0, wick)) + .3
        o, c = prev, cl
        h = l = None
        if i in over:
            oo, h, l, cc = over[i]
            o = prev if oo is None else oo
            c = cl if cc is None else cc
        h = max(o, c) + hh if h is None else max(h, o, c)
        l = min(o, c) - ll if l is None else min(l, o, c)
        out.append((o, h, l, c)); prev = c
    return out


def mirror(cs):
    return [(f_inv(o), f_inv(l), f_inv(h), f_inv(c)) for o, h, l, c in cs]


def mo(d):  # mirror an overrides dict
    return {k: (None if o is None else f_inv(o), None if l is None else f_inv(l), None if h is None else f_inv(h), None if c is None else f_inv(c)) for k, (o, h, l, c) in d.items()}


def mw(wps):  # mirror waypoints
    return [(x, f_inv(y)) for x, y in wps]


class Chart:
    def __init__(s, cs, ylim, title=None, sub=None, xs=None, w=.62, pad=8, xlim=None, fig=None, rect=None, fs=1.0, grid=5, ts=None):
        s.cs, s.fs, s.ylim = cs, fs, ylim
        s.ts = fs if ts is None else ts
        s.standalone = fig is None
        if s.standalone:
            s.fig = plt.figure(figsize=(16, 9), dpi=100)
            s.fig.patch.set_alpha(0)
            s.fig.add_artist(FancyBboxPatch((.001, .002), .998, .996, boxstyle='round,pad=0,rounding_size=0.018', transform=s.fig.transFigure, fc=BG, ec=EDGE, lw=2, zorder=-10))
            rect = rect or [.025, .06, .95, .76]
            if title:
                s.fig.text(.027, .925, title, fontsize=30, weight='bold', color=TXT, va='center')
            if sub:
                s.fig.text(.027, .872, sub, fontsize=19, color=SUB, va='center')
        else:
            s.fig = fig
        s.ax = s.fig.add_axes(rect)
        s.ax.patch.set_alpha(0); s.ax.axis('off')
        n = len(cs); s.xs = list(xs) if xs is not None else list(range(n))
        s.xlim = xlim or (-1, s.xs[-1] + pad)
        s.ax.set_xlim(*s.xlim); s.ax.set_ylim(*ylim)
        for y in np.linspace(ylim[0], ylim[1], grid + 2)[1:-1]:
            s.ax.axhline(y, color=GRID, lw=1.5, zorder=0)
        s.right = s.xs[-1] + .9
        for x, (o, h, l, c) in zip(s.xs, cs):
            col = GREEN if c >= o else RED
            s.ax.plot([x, x], [l, h], color=col, lw=2.4 * fs, solid_capstyle='butt', zorder=4)
            s.ax.add_patch(Rectangle((x - w / 2, min(o, c)), w, max(abs(c - o), .35), fc=col, ec=col, zorder=5))

    # ---- drawing helpers ----
    def zone(s, y1, y2, col, label=None, x1=None, x2=None, a=.16):
        x1 = s.xlim[0] + .3 if x1 is None else x1; x2 = s.right - .2 if x2 is None else x2
        s.ax.add_patch(Rectangle((x1, y1), x2 - x1, y2 - y1, fc=col, ec=col, alpha=a, lw=0, zorder=1))
        s.ax.add_patch(Rectangle((x1, y1), x2 - x1, y2 - y1, fc='none', ec=col, alpha=.85, lw=1.6, zorder=1))
        if label:
            s.rlabel((y1 + y2) / 2, label, col)

    def hline(s, y, col, label=None, x1=None, x2=None, ls='--', lw=2.2):
        x1 = s.xlim[0] + .3 if x1 is None else x1; x2 = s.right - .2 if x2 is None else x2
        s.ax.plot([x1, x2], [y, y], color=col, ls=ls, lw=lw * s.fs, zorder=3, dash_capstyle='butt')
        if label:
            s.rlabel(y, label, col)

    def line(s, p1, p2, col, ls='-', lw=2.8):
        s.ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color=col, ls=ls, lw=lw * s.fs, zorder=3, solid_capstyle='round')

    def rlabel(s, y, t, col, size=15):
        s.ax.text(s.right, y, t, color=col, fontsize=size * s.ts, weight='bold', va='center', ha='left', zorder=9, linespacing=1.15)

    def text(s, x, y, t, col=TXT, size=16, ha='center', va='center'):
        s.ax.text(x, y, t, color=col, fontsize=size * s.ts, weight='bold', ha=ha, va=va, zorder=9, linespacing=1.15)

    def note(s, t, at, to=None, col=YEL, size=16):
        kw = dict(xy=to if to else at, xytext=at, ha='center', va='center', fontsize=size * s.ts, weight='bold', color=col, zorder=10, linespacing=1.2,
                  bbox=dict(boxstyle='round,pad=0.45', fc=BG, ec=col, lw=2))
        if to:
            kw['arrowprops'] = dict(arrowstyle='-|>', color=col, lw=2, shrinkA=0, shrinkB=3, mutation_scale=16)
        s.ax.annotate(t, **kw)

    def num(s, x, y, t, col=BLUE, size=16):
        s.ax.scatter([x], [y], s=620 * s.fs, c=col, zorder=8, linewidths=0)
        s.ax.text(x, y, str(t), color=BG, fontsize=size * s.ts, weight='bold', ha='center', va='center', zorder=9)

    def cross(s, x, y, col=RED):
        s.ax.plot([x], [y], marker='x', color=col, ms=15 * s.fs, mew=3.4, zorder=9)

    def dot(s, x, y, col=BLUE, r=60):
        s.ax.scatter([x], [y], s=r * s.fs, c=col, zorder=7, linewidths=0)

    def vspan(s, x1, x2, col=BLUE, a=.10):
        s.ax.axvspan(x1, x2, color=col, alpha=a, lw=0, zorder=0)

    def ma(s, period=10, col=BLUE, lw=3.2):
        c = [k[3] for k in s.cs]; e = [c[0]]; a = 2 / (period + 1)
        for v in c[1:]:
            e.append(e[-1] + a * (v - e[-1]))
        s.ax.plot(s.xs, e, color=col, lw=lw * s.fs, zorder=3, solid_capstyle='round')
        return e

    def save(s, name):
        buf = io.BytesIO()
        s.fig.savefig(buf, format='png', dpi=100, transparent=True)
        plt.close(s.fig)
        buf.seek(0)
        im = Image.open(buf).convert('RGBA')
        assert im.size == (1600, 900), im.size
        im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=82, method=6)
        print('saved', name)
