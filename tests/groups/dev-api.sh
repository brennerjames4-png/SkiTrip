#!/bin/sh
# Local dev harness for the group features: the built page (repo root) at http://127.0.0.1:${DEV_PORT:-8781}/ with the
# trip API from db/api/index.mjs on a throwaway local Postgres (never Neon) and sign-in faked. See dev-api.mjs.
# Needs initdb / pg_ctl / psql on PATH and `npm install` in this folder (for pg).
set -e
cd "$(dirname "$0")"
D=$(mktemp -d "${TMPDIR:-/tmp}/skitrip-dev.XXXXXX")
PORT=${PG_TEST_PORT:-54335}
initdb -D "$D/data" -U postgres -A trust >/dev/null
pg_ctl -D "$D/data" -o "-p $PORT -k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap 'pg_ctl -D "$D/data" -m fast stop >/dev/null 2>&1; rm -rf "$D"' EXIT INT TERM
export PG_TEST_HOST="$D" PG_TEST_PORT="$PORT"
M=../../db/migrations
PGOPTIONS=--client-min-messages=warning psql -h "$D" -p "$PORT" -U postgres -q -v ON_ERROR_STOP=1 \
  -c 'create schema neon_auth; create table neon_auth."user" (id text primary key);' \
  -f $M/001_schema.sql -f $M/002_seed.sql -f $M/003_location_sharing.sql -f $M/005_expert_level.sql -f $M/007_plan_item_region.sql -f $M/014_live_reads.sql \
  -f $M/016_plan_item_party_size.sql -f $M/015_advanced_plus.sql postgres
node dev-api.mjs
