#!/bin/sh
# Verifier: runs daily_break.test.mjs against a throwaway local Postgres (never Neon), like tests/live/run-daily-test.sh.
set -e
cd "$(dirname "$0")"
[ -d ../../../../tests/live/node_modules/pg ] || (cd ../../../../tests/live && npm install --silent)
D=$(mktemp -d "${TMPDIR:-/tmp}/skitrip-pg.XXXXXX")
PORT=${PG_TEST_PORT:-54333}
initdb -D "$D/data" -U postgres -A trust >/dev/null
pg_ctl -D "$D/data" -o "-p $PORT -k $D -c listen_addresses='' -c timezone=UTC" -l "$D/log" -w start >/dev/null
trap 'pg_ctl -D "$D/data" -m fast stop >/dev/null 2>&1; rm -rf "$D"' EXIT
export PG_TEST_HOST="$D" PG_TEST_PORT="$PORT"
node --test daily_break.test.mjs
