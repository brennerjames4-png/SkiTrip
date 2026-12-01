-- 005: a fourth ski level, "expert" (skis anything, including off-piste). The app records off-piste descents as runs for
-- expert skiers. Not applied yet: run on Neon only when the owner says to release it.
alter table trip_members drop constraint if exists trip_members_skill_check;
alter table trip_members add constraint trip_members_skill_check check (skill in ('beginner','intermediate','advanced','expert'));
