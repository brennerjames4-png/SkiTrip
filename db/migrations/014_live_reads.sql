-- 014: live status sources read at most once a day (region.json live.every = "daily"; Les 3 Vallées first).
-- One row per area per local calendar day (the area's time zone). The trip API claims a try in one statement before it
-- contacts the source (db/api/index.mjs liveDaily), so two requests at the same moment, or a restarted or second function
-- instance, can never both read it. tried_at: every try that day (at most 2: the read and one retry 60 minutes after a
-- failed one); ok_at / items: the reading that day, once one succeeded. Items are kept only for that day: the next day's
-- first try clears older days' items (the tries stay, as the record of how often the source was read).
-- Not applied yet: run on Neon only when the owner says to release it. Safe to re-run.
begin;
create table if not exists live_reads (
  region   text        not null,
  day      date        not null,
  tried_at timestamptz[] not null,
  ok_at    timestamptz,
  items    jsonb,
  primary key (region, day)
);
-- a hard ceiling under the API's own rule: never more than 2 tries a day
do $$ begin
  alter table live_reads add constraint live_reads_tries_ck check (cardinality(tried_at) between 1 and 2);
exception when duplicate_object then null; end $$;
comment on table live_reads is 'live status sources read once a day: tries and the day''s reading per area (trip API lift_status)';
commit;
