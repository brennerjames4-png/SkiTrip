-- SkiTrip 003: location sharing (opt-in) with enough detail to check background tracking works.
-- member_locations keeps the latest point per member; member_location_history keeps every point.
alter table member_locations
  add column if not exists app_state text check (app_state in ('foreground','background')),
  add column if not exists device text,
  add column if not exists received_at timestamptz not null default now();
alter table member_location_history
  add column if not exists heading real,
  add column if not exists speed real,
  add column if not exists altitude real,
  add column if not exists app_state text check (app_state in ('foreground','background')),
  add column if not exists device text,
  add column if not exists battery real,
  add column if not exists in_area boolean,
  add column if not exists received_at timestamptz not null default now();
alter table member_location_history drop constraint if exists member_location_history_source_check;
alter table member_location_history add constraint member_location_history_source_check check (source in ('app','web','telegram','owntracks'));
alter table member_locations drop constraint if exists member_locations_source_check;
alter table member_locations add constraint member_locations_source_check check (source in ('app','web','telegram','owntracks'));
-- whether a member currently shares, per trip (the in-app switch)
alter table trip_members add column if not exists sharing_location boolean not null default false;
create index if not exists member_location_history_recv_idx on member_location_history (profile_id, received_at desc);
