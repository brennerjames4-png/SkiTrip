#!/bin/sh
# Runs catalogue.test.mjs against a throwaway local Postgres cluster (never Neon).
# Needs initdb / pg_ctl / psql on PATH (e.g. brew install postgresql@17) and `npm install` in this folder (for pg).
set -e
cd "$(dirname "$0")"
D=$(mktemp -d "${TMPDIR:-/tmp}/skitrip-pg.XXXXXX")
PORT=${PG_TEST_PORT:-54331}
initdb -D "$D/data" -U postgres -A trust >/dev/null
pg_ctl -D "$D/data" -o "-p $PORT -k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap 'pg_ctl -D "$D/data" -m fast stop >/dev/null 2>&1; rm -rf "$D"' EXIT
export PG_TEST_HOST="$D" PG_TEST_PORT="$PORT"
# the schema and the seed the live database has today (001, 002); the test applies 006, 008 and 009 itself
PGOPTIONS=--client-min-messages=warning psql -h "$D" -p "$PORT" -U postgres -q -v ON_ERROR_STOP=1 \
  -c 'create schema neon_auth; create table neon_auth."user" (id text primary key);' \
  -f ../../db/migrations/001_schema.sql -f ../../db/migrations/002_seed.sql postgres
node --test catalogue.test.mjs
