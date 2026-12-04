-- 016 (was 014 until Session 5; main has 014_live_reads): how many people a lunch, dinner or après table is booked for (next update, workstream D3). The app shows a warning
-- next to the item when it is booked for fewer people than it's for (the group, minus anyone who marked themselves out).
-- Groups have no set size: the number is compared with the live member list, so it updates as people join or leave.
-- Re-runnable. NOT APPLIED. Run on Neon only when the owner says to release the next update, BEFORE deploying the trip API
-- that writes party_size (the API reads it in a way that works without the column, but saving needs it).
alter table plan_items add column if not exists party_size smallint;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'plan_items_party_size_chk') then
    alter table plan_items add constraint plan_items_party_size_chk check (party_size is null or party_size between 1 and 200);
  end if;
end $$;
