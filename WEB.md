# Chart Reader as a website

The same app now also runs in a browser (Chrome, Safari, Edge, Firefox). The phone app is unchanged.

**Desktop website (browser window 900 px or wider)**
- Before login: a front page with the brand, a live candle chart, the six main features, the prices, and the login form next to it.
- After login, a trading dashboard:
  - **Left sidebar:** the whole menu (Analysis opens its method list), a Pro card, and your account.
  - **Top bar:** search for any market (press Ctrl+K), live status, notifications, PRO badge, your account.
  - **Home dashboard:** hero (Analyze / Plan / Execute), **Choose Analysis Method** tiles (ICT, SMC, Top-Down, Scanner, Candlestick), **Select Market** with **Watchlist / Forex / Crypto / Deriv** tabs and symbol cards, the chart panel (timeframes 1m to 1D; **Pro chart** = TradingView with its drawing tools, **Quick** = the app's own candle chart, which also works for Deriv), and Today's Analysis, Quick Tools and Risk Management cards. "Open ICT analysis" jumps to the full Analysis page with that pair and method.
  - **Right panel (from 1240 px):** Market Watch table (Forex / Crypto / Deriv, star to keep a market in your watchlist), Forex Sessions with local times, the news warning and a daily reminder.
- **Every other page** (Analysis, Markets, Journal, Risk & TP Planner, History, Forex Market Hours, Performance, Trade Checklist, News, Settings, How to use, About, and the method pages) has the same style as the dashboard: a header with a small title line, a big title, a subtitle and a chart picture; rounder cards; section titles with an icon circle; and the same sidebar, top bar and right panel.
- Pages that are a stack of cards (Settings, Forex Market Hours, Performance, Trade Checklist, Risk planner, How to use, About) are laid out in **two balanced columns**; the Markets list is two columns of rows. This is done by `Cols` in `src/ui.tsx`; inside a column every part sizes itself to the column.
- Pop-ups open as centred dialogs.

**Phone or tablet browser (under 900 px):** the phone layout with the bottom bar, full width (centred, at most 640 px on a tablet).
The layout rules are in `src/win.web.ts`; the sidebar, top bar and right panel are in `src/Desktop.web.tsx`; the home dashboard is `src/DesktopHome.web.tsx`; what the dashboard is showing (pair, method, timeframe, market) is in `src/dash.ts`; the landing page is `src/Landing.tsx`.

## 1. The server is the Cloudflare Worker

The website and the phone app talk to the Worker in the `worker/` folder (setup: `worker/README.md`). Nothing has to be switched on, and there is no tunnel.

- The Worker also answers `/proxy?u=...`: browsers block most sites (CORS), so the backup prices (Yahoo), the economic calendar and the headlines go through it. It only reads a short list of known sites over https, caches for 20 s, and limits each visitor to 240 requests a minute.
- The Worker allows the browser's pre-check (CORS is open), so the website calls it directly.
- The address in `src/license.ts` (`SERVER`) must be **https**. Visitors can also change it in Settings > Server address.

## 2. Build the website

```
npm install
npm run build:web        # creates the folder dist/
```

Test it on your computer: `npm run web` (development) or `npm run serve:web` (the built site).

## 3. Put it online

Upload the `dist` folder to any static host. Ready-made settings are included:

- **Vercel**: import the project, it reads `vercel.json` (build `npx expo export --platform web`, output `dist`).
- **Netlify**: import the project, it reads `netlify.toml`. Or drag the `dist` folder into netlify.com/drop.
- **Firebase Hosting / Cloudflare Pages / GitHub Pages**: publish `dist`; send every address to `index.html`.

The site must be served over **https** (the app's PIN hashing and the licence device id use the browser's crypto, which needs a secure page; `localhost` is fine for testing).

## 4. Firebase and Google settings (one time)

- Firebase console > Authentication > Settings > **Authorized domains**: add your website's domain.
- If the Firebase **Web API key** is restricted in Google Cloud (Credentials), add your website's address under "HTTP referrers".

## Real volume (app, website and server)

Volume tools (the volume pane, candlestick confirmation, the VSA Zone Strategy and VSA 1-Minute Scalp) read real traded volume, not spread. Crypto: Binance spot volume. Forex, gold, silver, DXY: volume of the matching CME / COMEX / ICE futures contract (spot forex has no central exchange). Deriv synthetic indices have no market volume, so nothing is guessed there. The screens name the volume source. Details: `src/volume.ts`, `src/volumeFeed.ts` and CHANGES.md.

After you change the analysis code in `src/`, run `npm run build:server` (it rebuilds `worker/src/server/analysis/`) and deploy the Worker (`cd worker`, then `npx wrangler deploy`). Until then the Worker's background alerts use the older copy of the analysis.

## What is different in the browser

| Phone | Website |
|---|---|
| Secure store (Keychain / Keystore) | The same values are kept in this browser's localStorage (`sec_...` keys), private to the site |
| Pop-ups are drawn over the whole phone | Pop-ups are centred dialogs inside the website; Escape closes them |
| Bottom bar + slide-out menu | Left sidebar on a wide screen (bottom bar on a phone browser) |
| Alert / Share dialogs | Browser confirm box; Share uses the browser share sheet, else copies to the clipboard |
| TradingView chart in a WebView | TradingView chart in an iframe (the pair cannot follow the chart's own symbol box, a browser cannot read inside another site) |
| Pinch zoom, touch-and-hold crosshair | Mouse wheel zooms around the pointer, hovering shows the crosshair, drag pans |
| Alarm sound + vibration | Alarm sound plays from the page (after the first click), desktop notification for price alerts (asked when you set the first alert) |
| Push alerts while the app is closed | Not available in a browser (alerts work while the page is open) |
| Fingerprint / face unlock | Not available (the PIN still works) |
| Yahoo / news / headlines read directly | Read through your server's `/proxy` |

## Tests

- `npm`-free unit tests: `npx tsx --tsconfig tests/tsconfig.json tests/proxy.test.ts` (and the other `tests/*.test.ts`).


## Keeping the website in step with the app (v2.11)

The website and the phone app are ONE codebase. Web-only files end in `.web.tsx` / `.web.ts` or are named in WEB.md above (Desktop, DesktopHome, Frame, Landing, LiveCandles, dash, dialog, net, win, secureStore, Modal). Everything else is the app's own code.
When the app changes, copy the new `src/` over and re-apply only these web hooks: App.tsx (Frame + DesktopShell), screens/Home.tsx (DesktopHome wrapper), ChartZoom.tsx (wheel + hover), markets.ts (dialog + IS_WEB), fallback.ts (xfetch), and the imports `Modal`, `showAlert`, `shareText`, `useWindowDimensions`, `secureStore` instead of the react-native / expo ones. Then run: `npx tsc --noEmit`, the tests, `npx expo export --platform web`, and `python3 tests/web/smoke.py` (serve `dist` on port 8099 first).


## Server address, rewrites and the device rule (v2.17)

- The website calls the Worker directly (`SERVER` in `src/license.ts`). Only `/mailer` goes through the host: `vercel.json` (Vercel) and `netlify.toml` (Netlify) pass it to the Netlify email function. Keep those two in step if that function's address changes.
- The Worker decides who may be signed in: one phone + one computer per email (see CHANGES.md).


## Look and feel (calm and classy)
- One page width everywhere: navbar, heroes, sections and footer are all 1280 px wide with 32 px sides (`PAGE_MAX` in `src/win.web.ts` is that width minus the page padding).
- One hero for every page: `HeroBanner` in `src/ui.tsx`. Same width and the same height (`HERO_H`), flat deep navy (`HERO_BG`) with a brass hairline (`HERO_BRASS`). The Home page uses it too, with its live chart in a section below.
- Flat everywhere: no gradients, glows, orbs or gloss. `src/FlatGradient.tsx` stands in for `LinearGradient` (it draws one flat colour), so any screen that still says `<LinearGradient>` stays flat.
- Icons are one quiet navy tint (`IconTile`, `MethodIcon`), not a rainbow. The only strong colours left are the meaningful ones: buy green, sell red, and amber warnings.
- Navbar: `TopNav` in `src/Desktop.web.tsx` (72 px, hairline, brass underline on the open page).


## TradingView page (tab 22)
- A new page, **TradingView**, sits right after **Markets** in the top bar (and in the phone menu). It is `src/screens/TradingView.tsx`: a market picker (Watchlist / Forex / Crypto / Deriv / Indices with live prices and a star) next to the full TradingView chart, with the timeframe, chart style, indicator and full-screen controls of `src/TradingViewPanel.tsx`.
- It is tab 22 in `src/nav.ts` (added last so older tab numbers stay the same) and the last entry of `COMPS` in `App.tsx`. The top-bar link is in `LINKS` in `src/Desktop.web.tsx`.
- The chart is created only the first time the page is opened, then it keeps its pair, timeframe and indicators.
- The top bar turns into the compact (menu button) version below 1280 px instead of 1180 px, because it now holds one more link.
- v2 of the page: its own animated hero (`tradingview` scene in `src/heroScenes.ts`), 1 / 2 / 4 charts to compare pairs (linked or own timeframes), a pro timeframe bar (1m to 1M), chart style, indicators with quick sets, time zone, compare presets and a compare strip. Full screen uses the browser Fullscreen API (key F); where it is missing, a full-window view opens instead. `tvHtml` in `src/tv.ts` got an optional time-zone argument.
- Every market on the TradingView page: the picker lists all Deriv markets and all Binance pairs the app already loads, plus (in `TV_EXTRA`, `src/tv.ts`) every forex pair (majors, minors, exotics), metals and energy, the world's stock indices and popular stocks. Deriv's own indices (OTC_*) are mapped to TradingView index symbols in `TV_FIXED`. Any other TradingView symbol can be typed as EXCHANGE:TICKER in the search box. Live prices show for markets the app's feed covers; the others show the chart only.
