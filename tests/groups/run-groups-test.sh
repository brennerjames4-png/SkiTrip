#!/bin/sh
# Runs groups.test.mjs against a throwaway local Postgres cluster (never Neon); auth is mocked in-process.
# Needs initdb / pg_ctl / psql on PATH (e.g. brew install postgresql@17) and `npm install` in this folder (for pg).
set -e
cd "$(dirname "$0")"
D=$(mktemp -d "${TMPDIR:-/tmp}/skitrip-pg.XXXXXX")
PORT=${PG_TEST_PORT:-54333}
initdb -D "$D/data" -U postgres -A trust >/dev/null
pg_ctl -D "$D/data" -o "-p $PORT -k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap 'pg_ctl -D "$D/data" -m fast stop >/dev/null 2>&1; rm -rf "$D"' EXIT
export PG_TEST_HOST="$D" PG_TEST_PORT="$PORT"
# what the live database has (001-013 applied on 2 Dec 2026, 014_live_reads since; here 001-003 + 014_live_reads, 002 = the seed group of six placeholders); the test applies 016 (was 014) and 015
PGOPTIONS=--client-min-messages=warning psql -h "$D" -p "$PORT" -U postgres -q -v ON_ERROR_STOP=1 \
  -c 'create schema neon_auth; create table neon_auth."user" (id text primary key);' \
  -f ../../db/migrations/001_schema.sql -f ../../db/migrations/002_seed.sql -f ../../db/migrations/003_location_sharing.sql -f ../../db/migrations/014_live_reads.sql postgres
node --test groups.test.mjs
