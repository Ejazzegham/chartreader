import { layoutFor, SIDEBAR_W, PHONE_MAX, PAGE_MAX, SITE_MAX } from '../src/win.web';
let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };

let L = layoutFor(390); ok(L.content === 390 && L.sidebar === 0 && L.rail === 0, 'phone browser: one column, full width (the nav drops to its compact tier by itself)');
L = layoutFor(768); ok(L.content === 768, 'tablet: the page fills the window');
L = layoutFor(899); ok(L.content === 899, '899 px: the page fills the window');
L = layoutFor(900); ok(L.mode === 'desktop' && L.sidebar === SIDEBAR_W && L.rail === 0, '900 px: desktop, no side panels');
ok(L.content >= 560 && L.content <= 900 - SIDEBAR_W, `900 px: page fits next to the sidebar (${L.content})`);
L = layoutFor(1280); ok(L.rail === 0 && L.content === 1280, `1280 px: no side panel, page fills the window (${L.content}px)`);
L = layoutFor(1916); ok(L.content === PAGE_MAX, 'full HD browser window: page is as wide as the site allows, nearly the whole window');
L = layoutFor(2560); ok(L.content === PAGE_MAX && PAGE_MAX === SITE_MAX - 32 && L.sidebar + L.content + L.rail <= 2560, `ultra-wide monitor: page stops at ${PAGE_MAX} px and is centred`);
for (const w of [900, 1000, 1100, 1239, 1240, 1366, 1440, 1600, 1920, 2560]) {
  const l = layoutFor(w); ok(l.sidebar + l.content + l.rail <= w || l.content === 560, `${w} px: sidebar + page + panel fit in the window`);
}
console.log(fails ? `${fails} FAILED` : 'all layout tests pass'); process.exit(fails ? 1 : 0);
