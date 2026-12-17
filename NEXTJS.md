# PoiReader on Next.js

The website is now a Next.js (App Router) project. Your React Native app code in `src/` and `App.tsx` is reused as it was
(react-native-web draws it), so the phone app and the website stay one codebase.

## Why AdSense showed a blank page
The old site was one empty `index.html` (`<div id="root">`) and every "page" was a tab inside JavaScript, with no address of its own.
A crawler that does not wait for the app saw nothing. Now:

* Every page has its own address: `/`, `/analysis`, `/markets`, `/journal`, `/risk-calculator`, `/history`, `/settings`,
  `/forex-market-hours`, `/trade-checklist`, `/news`, `/how-to-use`, `/about`, `/paper-trade`, `/prop-firms`, `/brokers`,
  `/crypto-exchanges`, `/community` (list: `site/routes.ts`). `/privacy`, `/terms`, `/disclaimer`, `/delete-account` are the HTML pages in `public/`.
* Each address is a real HTML page with its own title, description, heading, text and links (`components/SeoShell.tsx`),
  built at build time. The AdSense tag and `google-adsense-account` meta are in the HTML of every page (`app/layout.tsx`).
* As soon as the JavaScript loads, the app covers that text page and takes over. Clicking inside the app changes the address
  (`src/store.tsx`), the back / forward buttons work, and a refresh opens the same page.
* `/sitemap.xml` and `/robots.txt` are generated.

## Learning pages (articles)
* `/learn` lists the articles and `/learn/<name>` is one article per trading method (ICT, SMC, Top-Down, Scanner, Candlestick,
  Chart patterns, VSA, Risk management). They are plain server-rendered pages (no app on top), so the text always stays visible.
* All article text is in `site/articles.ts`. To add an article, add one object to `ARTICLES`; the page, the list, the related
  links and the sitemap update by themselves. Each article page also carries Article structured data.
* Links to `/learn` are in the top menu of the text pages and in the Quick Links of the in-app footer.

## Run it
```
npm install --legacy-peer-deps
npm run dev       # http://localhost:3000
npm run build && npm start
```
Phone app commands are still there: `npm run expo:start`, `npm run expo:android`.

## Before you deploy (important)
1. Set your real domain: environment variable `NEXT_PUBLIC_SITE_URL=https://your-domain.com` (used by the sitemap and canonical links).
   The default `https://poireader.com` is only a placeholder.
2. Deploy on Vercel (import the repo; it detects Next.js) or any Node host. Do NOT use the old `vercel.json` / `netlify.toml`
   "send everything to index.html" rules; they were removed because they would hide the new pages.
3. Keep `public/ads.txt`. In AdSense add the site and wait for the review.
4. Firebase console > Authentication > Authorized domains: add the new domain (same as before).
5. The `/mailer` address still forwards to your Netlify function (`next.config.mjs`). The old `api/` folder is not used by Next.js.

## Good to know
* **Analysis and Paper Trade ask a guest to create an account.** The text page for those addresses is real content, but after the
  app loads a guest sees the sign-up wall. AdSense wants pages with original content, so keep the main public pages
  (Home, How to use, About, News, Forex Market Hours, Markets) open to guests, as they are now.
* The text page is English only for now. The app itself still has all 6 languages. Translated addresses (`/ur/how-to-use` ...)
  can be added next from `src/guideContent.ts`, which already holds the text.
* The text pages are short. Google AdSense approves sites with plenty of useful written content, so adding longer articles
  (for example one page per trading method) will help more than anything else here.
* Edit page titles / descriptions / text in `site/routes.ts`.
