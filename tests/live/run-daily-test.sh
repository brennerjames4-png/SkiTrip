#!/bin/sh
# Runs daily.test.mjs (the once-a-day live status rule) against a throwaway local Postgres cluster (never Neon).
# Needs initdb / pg_ctl on PATH (e.g. brew install postgresql@17) and `npm install` in this folder (for pg).
# The parser and per-area tests need nothing: node --test tests/live/live.test.mjs
set -e
cd "$(dirname "$0")"
[ -d node_modules/pg ] || npm install --silent
D=$(mktemp -d "${TMPDIR:-/tmp}/skitrip-pg.XXXXXX")
PORT=${PG_TEST_PORT:-54332}
initdb -D "$D/data" -U postgres -A trust >/dev/null
pg_ctl -D "$D/data" -o "-p $PORT -k $D -c listen_addresses='' -c timezone=UTC" -l "$D/log" -w start >/dev/null
trap 'pg_ctl -D "$D/data" -m fast stop >/dev/null 2>&1; rm -rf "$D"' EXIT
export PG_TEST_HOST="$D" PG_TEST_PORT="$PORT"
node --test daily.test.mjs
