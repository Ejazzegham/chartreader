#!/bin/sh
# Copies ALL Firebase Authentication users (same UIDs, passwords, Google links) from the OLD project to the NEW one.
# Needs:  npm i -g firebase-tools   and   being able to sign in to BOTH Google accounts (firebase login, then firebase login:add).
# Usage:  sh scripts/migrate-firebase-users.sh OLD_PROJECT_ID NEW_PROJECT_ID
# Before you run it, open the OLD project > Authentication > Users > the 3 dots (top right) > "Password hash parameters"
# and put the four values in these variables (or export them first). Without them password users must reset their password.
set -e
OLD="${1:-chart-reader-45c13}"; NEW="${2:-poireader}"
: "${HASH_KEY:?set HASH_KEY (base64_signer_key)}"; : "${SALT_SEP:?set SALT_SEP (base64_salt_separator)}"
ROUNDS="${ROUNDS:-8}"; MEM_COST="${MEM_COST:-14}"
firebase auth:export users.json --format=json --project "$OLD"
firebase auth:import users.json --hash-algo=SCRYPT --hash-key="$HASH_KEY" --salt-separator="$SALT_SEP" --rounds="$ROUNDS" --mem-cost="$MEM_COST" --project "$NEW"
echo "done. users.json holds password hashes: store it safely or delete it."
