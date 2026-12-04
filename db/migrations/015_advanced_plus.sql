-- 015: Advanced Plus replaces Expert (owner, 2 Dec 2026). Levels: beginner / intermediate / advanced / advanced_plus.
-- 005 (already applied on Neon) added 'expert'; this swaps it for 'advanced_plus' and moves any 'expert' rows across once.
-- Re-runnable. NOT applied: run on Neon only when the owner says to release (the app falls back to saving 'advanced' on the
-- server, and keeping Advanced Plus on the phone, until this is applied).
begin;
alter table trip_members drop constraint if exists trip_members_skill_check;
update trip_members set skill = 'advanced_plus' where skill = 'expert';
alter table trip_members add constraint trip_members_skill_check check (skill in ('beginner','intermediate','advanced','advanced_plus'));
commit;
