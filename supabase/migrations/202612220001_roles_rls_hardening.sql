-- Roles and profile-role assignment hardening.
-- This migration preserves existing rows and does not grant roles automatically.

alter table public.roles enable row level security;
alter table public.profile_roles enable row level security;

drop policy if exists roles_read_authenticated on public.roles;
create policy roles_read_authenticated
on public.roles
for select
to authenticated
using (true);

drop policy if exists profile_roles_read_self_or_admin on public.profile_roles;
create policy profile_roles_read_self_or_admin
on public.profile_roles
for select
to authenticated
using (
  profile_id = auth.uid()
  or public.has_role('admin')
);

-- No direct INSERT/UPDATE/DELETE policy is intentionally provided for
-- profile_roles. Role assignments must go through this admin-only function.
create or replace function public.set_profile_role(
  target_profile_id uuid,
  target_role_name text,
  assign_role boolean default true
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_role_id uuid;
begin
  -- Moderators are not allowed to grant or revoke roles. Only the admin role
  -- can change authorization data.
  if auth.uid() is null or not public.has_role('admin') then
    raise exception 'Only administrators may change profile roles';
  end if;

  select id
    into target_role_id
  from public.roles
  where name = lower(btrim(target_role_name));

  if target_role_id is null then
    raise exception 'Unknown role';
  end if;

  if not assign_role and lower(btrim(target_role_name)) = 'admin'
     and (select count(*) from public.profile_roles pr
          join public.roles r on r.id = pr.role_id
          where r.name = 'admin') <= 1 then
    raise exception 'The last administrator cannot be removed';
  end if;

  if assign_role then
    insert into public.profile_roles(profile_id, role_id)
    values (target_profile_id, target_role_id)
    on conflict (profile_id, role_id) do nothing;
  else
    delete from public.profile_roles
    where profile_id = target_profile_id
      and role_id = target_role_id;
  end if;
end;
$$;

revoke all on function public.set_profile_role(uuid, text, boolean) from public;
grant execute on function public.set_profile_role(uuid, text, boolean) to authenticated;

-- Keep the base tables inaccessible for direct role mutations through the API.
revoke insert, update, delete on public.roles from anon, authenticated;
revoke insert, update, delete on public.profile_roles from anon, authenticated;

