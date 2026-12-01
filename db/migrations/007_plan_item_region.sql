-- 007: saved routes record which ski area's map they were planned on. The app (plan.js) writes route.region = the area
-- slug from Phase 0 on; this exposes it as a column so plans can be filtered per area. Routes saved before have none
-- (they are all Campiglio's, the trip's own region). Not applied yet: run on Neon only when the owner says to release it.
alter table plan_items add column if not exists region_slug text generated always as (route->>'region') stored;
create index if not exists plan_items_region_idx on plan_items(region_slug) where region_slug is not null;
