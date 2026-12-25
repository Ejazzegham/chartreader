# PoiReader

Website and app for live forex, crypto and Deriv charts, paper trading, a trading journal, a risk calculator, news, community and courses.
Languages: English and Urdu (Roman English is fine in chat). It has no chart analysis or trade signals.

## Folders
- `app/`, `components/`, `site/`: Next.js website, Learn courses and CMS
- `src/`: the trading app screens (React Native Web / Expo)
- `worker/`: Cloudflare Worker (accounts, community, alerts, market proxy)

## Run
    npm ci
    npm run dev          # website on http://localhost:3000
    npm run expo:start   # app in Expo
    npm run typecheck
    npm run build        # production website

## Deploy
Deploy the website with your host after `npm run build`.
Deploy the worker from `worker/` with `npx wrangler deploy` (settings in `worker/wrangler.jsonc`).

## Trading rule
Paper trades against a spike are blocked: no Sell on Boom or DEX Up, no Buy on Crash or DEX Down (`src/spike.ts`).

Paper trading is practice only and is not financial advice.
