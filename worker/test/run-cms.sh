#!/bin/sh
# Starts the Worker locally (workerd) and runs the Learning + Articles check (test/cms.js).
cd "$(dirname "$0")/.."
rm -rf /tmp/wstate-cms; printf 'IMPORT_SECRET=test-secret\nFIREBASE_JWK_URL=http://localhost:9911/\n' > .dev.vars
npx wrangler dev --port 8799 --local --persist-to /tmp/wstate-cms > /tmp/wr-cms.log 2>&1 &
WP=$!
for i in $(seq 1 40); do curl -s -m 2 localhost:8799/__ping >/dev/null && break; sleep 1; done
node test/cms.js
RC=$?
kill $WP 2>/dev/null; pkill -x workerd 2>/dev/null; rm -f .dev.vars
exit $RC
