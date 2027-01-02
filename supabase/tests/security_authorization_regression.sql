-- Run with `supabase db test` against the local database.
-- These checks verify the database rejects the three unauthorised write paths.
begin;
do $$
begin
  if exists (select 1 from pg_policies where tablename='copyright_complaints' and policyname='copyright_complaints_insert_authenticated' and roles @> array['anon']::name[]) then
    raise exception 'anon may insert copyright complaints';
  end if;
  if not exists (select 1 from pg_policies where tablename='stories' and policyname='stories_insert_authenticated_own' and with_check like '%status = ''draft''%') then
    raise exception 'story insert does not enforce draft';
  end if;
  if not exists (select 1 from pg_policies where tablename='comments' and policyname='comments_insert_own' and with_check like '%status = ''pending''%') then
    raise exception 'comment insert does not force pending';
  end if;
  if not exists (select 1 from pg_policies where tablename='comments' and policyname='comments_update_own' and with_check like '%status = ''pending''%') then
    raise exception 'comment owner may publish their own comment';
  end if;
end $$;
rollback;
