# Move PoiReader to the new accounts (data transfer)

## 1. Firebase users (same UIDs, so every user keeps all their data)
    npm i -g firebase-tools
    firebase login            # old account
    firebase login:add        # new account
    HASH_KEY='...' SALT_SEP='...' sh scripts/migrate-firebase-users.sh chart-reader-45c13 poireader
Hash values: OLD project > Authentication > Users > 3 dots > Password hash parameters.
Users sign in again once (login sessions do not move). Google-login users and email users both move.

## 2. Cloudflare data (users, plans, backups, chat, community)
The old Worker needs the new `worker/src/hub.js` (it has `/__export`), and a secret:
    cd worker                                   # logged in to the OLD Cloudflare account
    npx wrangler secret put IMPORT_SECRET       # skip if already set
    npx wrangler deploy -c wrangler.old.jsonc   # the OLD settings (old Firebase project, no custom domain). Never plain 'wrangler deploy' on the old account.
    node scripts/export-data.js https://chart-reader-api.chartreader.workers.dev <OLD IMPORT_SECRET> ../old-data
Then the NEW Cloudflare account (the new Worker must NOT have been opened yet, not even /health):
    npx wrangler logout && npx wrangler login
    npx wrangler secret put IMPORT_SECRET
    npx wrangler deploy
    node scripts/import-data.js ../old-data https://api.poireader.com <NEW IMPORT_SECRET>
    # then open https://api.poireader.com/health  -> firebase:true, geminiKey:true
If the import says "already running", the Worker was opened first: delete it in the dashboard and deploy again.
Final data copy: do steps 1 and 2 again right before you switch the website, so new signups are included.

## 3. Switch
Vercel: add the .env values, add the domain www.poireader.com, Redeploy. Make the new Android build. Keep the old Worker on until most people updated.
