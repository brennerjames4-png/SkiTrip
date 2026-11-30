-- URCskitrip schema v1
-- Conventions: uuid ids, lat/lon (WGS84) never the app's local x/z, timestamptz,
-- every trip-scoped table carries trip_id so RLS can later become "member of this trip",
-- soft delete via archived_at where people might want to undo.

create extension if not exists pgcrypto;

-- ---------- regions and their places (shared, not per trip) ----------
create table regions (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  country      text not null,
  timezone     text not null,                -- e.g. 'Europe/Rome'; day plans show local time
  center_lat   double precision not null,
  center_lon   double precision not null,
  bbox_minlat  double precision, bbox_minlon double precision,
  bbox_maxlat  double precision, bbox_maxlon double precision,
  map_version  text,                         -- which built map bundle / data version
  created_at   timestamptz not null default now()
);

create table region_areas (
  id            uuid primary key default gen_random_uuid(),
  region_id     uuid not null references regions(id) on delete cascade,
  name          text not null,
  season_open   date,
  season_close  date,
  notes         text,
  unique (region_id, name)
);

create table places (
  id                uuid primary key default gen_random_uuid(),
  region_id         uuid not null references regions(id) on delete cascade,
  map_key           text,                    -- stable link to the map bundle, e.g. 'hut:rifugio-graffer', 'spot:bar-suisse'
  kind              text not null check (kind in ('hut','apres','restaurant','bar','town_spot','town',
                                                  'lift_station','run_top','accommodation','other')),
  name              text not null,
  lat               double precision not null,
  lon               double precision not null,
  elevation_m       integer,
  area_id           uuid references region_areas(id) on delete set null,
  hours_text        text,
  hours             jsonb,                   -- optional structured hours for later logic
  phone             text,
  website           text,
  google_maps_query text,
  is_apres          boolean not null default false,
  description       text,
  source            text,
  verified_at       timestamptz,
  created_at        timestamptz not null default now(),
  unique (region_id, map_key)
);
create index places_region_idx on places(region_id);

-- ---------- people and trips ----------
create table profiles (
  id            uuid primary key default gen_random_uuid(),
  display_name  text not null,
  avatar_url    text,
  default_gear  text check (default_gear in ('ski','board')),
  auth_user_id  text unique,                 -- null until real login arrives
  created_at    timestamptz not null default now()
);

create table trips (
  id                 uuid primary key default gen_random_uuid(),
  region_id          uuid not null references regions(id),
  name               text not null,
  start_date         date,
  end_date           date,
  created_by         uuid references profiles(id),
  basecamp_place_id  uuid references places(id) on delete set null,
  invite_code        text not null unique,   -- gates all access until real auth exists
  status             text not null default 'planning' check (status in ('planning','active','done')),
  created_at         timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table trip_members (
  trip_id     uuid not null references trips(id) on delete cascade,
  profile_id  uuid not null references profiles(id) on delete cascade,
  role        text not null default 'member' check (role in ('owner','admin','member')),
  status      text not null default 'joined' check (status in ('invited','joined','declined')),
  gear        text check (gear in ('ski','board')),
  skill       text check (skill in ('beginner','intermediate','advanced')),
  joined_at   timestamptz not null default now(),
  primary key (trip_id, profile_id)
);

-- ---------- planning ----------
create table plan_items (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references trips(id) on delete cascade,
  day         date not null,
  start_time  time,
  end_time    time,
  kind        text not null check (kind in ('ski_route','lunch','apres','dinner','lesson','rental',
                                            'transfer','meetup','free','custom')),
  title       text not null,
  place_id    uuid references places(id) on delete set null,
  notes       text,
  route       jsonb,      -- ski_route: {from, to, stops:[{place, stay_min}], mode, leave}
  sort_order  integer not null default 0,
  created_by  uuid references profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  archived_at timestamptz
);
create index plan_items_trip_day_idx on plan_items(trip_id, day, sort_order) where archived_at is null;

create table plan_item_people (
  plan_item_id uuid not null references plan_items(id) on delete cascade,
  profile_id   uuid not null references profiles(id) on delete cascade,
  status       text not null default 'going' check (status in ('going','maybe','out')),
  primary key (plan_item_id, profile_id)
);

create table reservations (
  id                uuid primary key default gen_random_uuid(),
  trip_id           uuid not null references trips(id) on delete cascade,
  kind              text not null check (kind in ('accommodation','restaurant','ski_pass','rental',
                                                  'lesson','transport','other')),
  title             text not null,
  place_id          uuid references places(id) on delete set null,
  provider          text,
  confirmation_code text,
  starts_at         timestamptz,
  ends_at           timestamptz,
  address           text,
  lat               double precision,
  lon               double precision,
  party_size        integer,
  cost              numeric(10,2),
  currency          text default 'EUR',
  paid_by           uuid references profiles(id),
  notes             text,
  attachment_url    text,
  created_by        uuid references profiles(id),
  created_at        timestamptz not null default now(),
  archived_at       timestamptz
);
create index reservations_trip_idx on reservations(trip_id);

create table reservation_people (
  reservation_id uuid not null references reservations(id) on delete cascade,
  profile_id     uuid not null references profiles(id) on delete cascade,
  primary key (reservation_id, profile_id)
);

create table trip_pins (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references trips(id) on delete cascade,
  created_by  uuid references profiles(id),
  name        text not null,
  lat         double precision not null,
  lon         double precision not null,
  note        text,
  created_at  timestamptz not null default now(),
  archived_at timestamptz
);
create index trip_pins_trip_idx on trip_pins(trip_id);

-- ---------- designed now, built later ----------
create table polls (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references trips(id) on delete cascade,
  question    text not null,
  kind        text not null default 'text' check (kind in ('place','time','text')),
  multi       boolean not null default false,
  closes_at   timestamptz,
  created_by  uuid references profiles(id),
  status      text not null default 'open' check (status in ('open','closed')),
  created_at  timestamptz not null default now()
);

create table poll_options (
  id        uuid primary key default gen_random_uuid(),
  poll_id   uuid not null references polls(id) on delete cascade,
  label     text not null,
  place_id  uuid references places(id) on delete set null,
  at        timestamptz
);

create table poll_votes (
  poll_id     uuid not null references polls(id) on delete cascade,
  option_id   uuid not null references poll_options(id) on delete cascade,
  profile_id  uuid not null references profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (poll_id, option_id, profile_id)   -- single-choice enforced in the API when polls.multi = false
);

create table member_locations (            -- latest position per member (upsert)
  trip_id      uuid not null references trips(id) on delete cascade,
  profile_id   uuid not null references profiles(id) on delete cascade,
  lat          double precision not null,
  lon          double precision not null,
  accuracy_m   real,
  heading      real,
  speed        real,
  source       text not null default 'app' check (source in ('app','telegram','owntracks')),
  recorded_at  timestamptz not null default now(),
  primary key (trip_id, profile_id)
);

create table member_location_history (
  id           bigint generated always as identity primary key,
  trip_id      uuid not null references trips(id) on delete cascade,
  profile_id   uuid not null references profiles(id) on delete cascade,
  lat          double precision not null,
  lon          double precision not null,
  accuracy_m   real,
  source       text not null default 'app',
  recorded_at  timestamptz not null default now()
);
create index member_location_history_idx on member_location_history(trip_id, profile_id, recorded_at desc);

-- updated_at maintenance
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger plan_items_touch before update on plan_items for each row execute function touch_updated_at();
