-- SkiTrip 004: Strava connection and automatic ski-day uploads.
-- Tokens live only here (read by the trip API, never sent to the app). The app only learns the athlete's name and id.
-- On disconnect or account deletion the rows are deleted (Strava API Agreement: delete within 30 days of a revoke).

create table if not exists strava_connections (
  profile_id     uuid primary key references profiles(id) on delete cascade,
  athlete_id     bigint not null unique,           -- one SkiTrip profile per Strava athlete
  athlete_name   text,
  scope          text not null default '',         -- as granted, e.g. 'read,activity:write'
  access_token   text not null,
  refresh_token  text not null,                    -- Strava may rotate it on refresh: always keep the latest
  expires_at     timestamptz not null,
  connected_at   timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- One row per recorded ski day (track) a member sent. unique (profile_id, track_id) is what stops a day going up twice.
create table if not exists strava_uploads (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null references profiles(id) on delete cascade,
  track_id     text not null check (track_id ~ '^\d{4}-\d{2}-\d{2}(-\d{1,2})?$'),   -- the day, plus -2, -3 for a second session
  day          date not null,
  name         text,
  sport_type   text check (sport_type in ('AlpineSki','Snowboard')),
  upload_id    bigint,                              -- Strava upload id (poll it until processed)
  activity_id  bigint,                              -- the Strava activity, once ready
  status       text not null default 'processing' check (status in ('processing','ready','duplicate','error')),
  error        text,
  runs         int,
  vertical_m   int,
  distance_m   int,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (profile_id, track_id)
);
create index if not exists strava_uploads_profile_idx on strava_uploads (profile_id, created_at desc);
