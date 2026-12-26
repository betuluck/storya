-- Read-only regression checks for the content-state and RPC hardening migrations.
with checks as (
  select
    exists (select 1 from pg_policies where tablename = 'stories' and policyname = 'stories_update_author_or_publisher' and qual like '%draft%' and qual like '%rejected%' and with_check like '%draft%' and with_check like '%rejected%') as story_states,
    (select count(*) = 2 from pg_policies where tablename in ('chapters','pages') and policyname in ('chapters_update_story_owner','pages_update_story_owner') and (qual like '%draft%' or with_check like '%draft%') and (qual like '%rejected%' or with_check like '%rejected%')) as child_states,
    (select count(*) = 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'submit_story_for_review' and has_function_privilege('anon', p.oid, 'EXECUTE') = false and has_function_privilege('authenticated', p.oid, 'EXECUTE')) as submit_acl,
    (select count(*) = 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'review_story' and has_function_privilege('anon', p.oid, 'EXECUTE') = false and has_function_privilege('authenticated', p.oid, 'EXECUTE')) as review_acl
)
select story_states and child_states and submit_acl and review_acl as security_regression_passed from checks;
