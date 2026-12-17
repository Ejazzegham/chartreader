# Learning and Articles, managed from the admin panel

The website has two pages that you update yourself, with text and as many pictures as you need, without a new deploy:

| Page | Address | What it is |
|---|---|---|
| **Learn** | `/learn`, `/learn/<name>` | Lessons: level, reading time, key takeaways, "previous / next lesson", ordered list |
| **Articles** | `/articles`, `/articles/<name>` | Articles: author, date, featured article at the top |

The 8 guides that were already on the website (`site/articles.ts`) stay as lessons, in the same new design. To replace one, write a lesson with the same web address (for example `ict-trading-concepts`).

## How to write a page

1. Log in on the **website** with your admin email and open the **Admin panel** the way you do today. There is a new tab, **Content**.
2. Choose **Learning** or **Articles**, then **+ New lesson / + New article**.
3. Fill in the title (the web address is made from it), a short summary, the category, and a cover picture.
4. Build the body from blocks: **Heading, Text, Picture, Gallery, List, Callout (tip / warning / note), Subheading, Quote**.
   - **Pictures:** use **Upload pictures** (choose many at once), or drag pictures anywhere on the page. One picture becomes a picture block, several become a gallery. You can add pictures to any block, in any order, and move them with the arrows.
   - In text you can use `**bold**`, `*italic*`, `` `code` `` and `[link](https://...)` (the B / I / Link buttons do it for you).
5. **Preview** to check, **Save draft** to keep it private, **Publish** (or **Update live page**) to show it to visitors. Visitors see changes within about a minute.

Publishing needs a summary of at least 30 characters and at least 50 words of text (thin pages do not help readers or search engines). Drafts are never public.

Pictures are made ready in your browser before upload: turned upright, shrunk to 2000 px, saved as WebP (JPEG/PNG where the browser cannot), and the hidden data phones add (such as the GPS place) is removed. Limit: 6 MB per picture, 80 pictures per page.

## What the reader gets

A sticky header, search and category / level filters, cards with cover pictures, a large cover, a "On this page" contents list that follows the reader, a reading-progress bar, pictures that open large (arrow keys or buttons, Esc to close), callouts, "previous / next lesson", related pages, and Google data (Article + breadcrumbs, Open Graph picture, sitemap entries). Pictures have their size stored, so the page does not jump while they load.

## Deploy (once)

1. **Worker** (new routes, the Cloudflare cache layer): `cd worker && npx wrangler deploy`
2. **Website**: deploy as usual. Only if your Worker address is not `https://poireader-api.chartreader.workers.dev`, set `NEXT_PUBLIC_API_URL` to it before building (same value as `EXPO_PUBLIC_API_URL`).

Nothing else to configure. No new secrets, packages or Cloudflare bindings.

## How it works

- `worker/src/server/content.js`: storage (own file `<db>.content.json`, pictures in `<db>.media/cms/`), checks on every field, public read routes, admin routes, picture upload and serving. Unused pictures are removed after a day.
- Public API (no login): `GET /public/cms/learn[/<slug>]`, `GET /public/cms/articles[/<slug>]`, `GET /cms/img/<id>`.
- Admin API (admin only): `POST /admin/cms/upload` (raw bytes) and `/admin/cms/list | get | save | status | delete | reorder`.
- `worker/src/index.js`: public pages and pictures go through Cloudflare's cache so visitors do not use the Durable Object's request allowance.
- `site/cms.ts` + `app/learn`, `app/articles`, `components/cms/*`: the website pages, drawn on the server (full text and pictures are in the HTML), refreshed every 30 seconds.
- `src/ContentManager.web.tsx` + `src/cms/*`: the editor. The phone app shows a short note, because the editor needs a big screen and drag and drop.

## Safety

Only a confirmed admin email can upload or write. The kind of a picture is decided from its first bytes (JPG, PNG, WebP, GIF; SVG is refused because it can carry a script). Text is stored as plain text and drawn by React, never as raw HTML; links may only be https, mailto, a page of this site or an anchor. Two admins editing the same page cannot overwrite each other (the second save is refused and asks for a reload).

## Notes

- Cloudflare's cache does not work on the free `*.workers.dev` address, only on your own domain. On `workers.dev` everything still works, but each picture view reaches the Worker (browsers keep pictures for a year, so a repeat view is free). If the lesson pages get many visitors, give the Worker its own domain (for example `api.yourdomain.com`) and set `NEXT_PUBLIC_API_URL` / `EXPO_PUBLIC_API_URL` to it.
- Tests: `node tests/content.test.js` (module + real server, no network) and `sh worker/test/run-cms.sh` (inside the real Worker runtime).
