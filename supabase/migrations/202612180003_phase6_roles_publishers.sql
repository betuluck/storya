-- Faz 6: rol, yayınevi başvurusu ve yönetici denetimi

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profile_roles pr
    join public.roles r on r.id = pr.role_id
    where pr.profile_id = auth.uid() and r.name = required_role
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$ select public.has_role('admin') or public.has_role('moderator'); $$;

create table if not exists public.publisher_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_profile_id uuid not null references public.profiles(id) on delete cascade,
  organization_name text not null check (char_length(btrim(organization_name)) between 2 and 160),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  corporate_email text not null check (corporate_email = lower(corporate_email) and corporate_email like '%@%'),
  website_url text,
  description text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists publisher_applications_active_slug
  on public.publisher_applications(slug) where status in ('pending', 'approved');
create unique index if not exists publisher_applications_one_pending
  on public.publisher_applications(applicant_profile_id) where status = 'pending';

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_profile_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.publisher_applications enable row level security;
alter table public.admin_audit_logs enable row level security;

drop policy if exists publisher_applications_select_own_or_admin on public.publisher_applications;
create policy publisher_applications_select_own_or_admin on public.publisher_applications
for select using (applicant_profile_id = auth.uid() or public.is_admin());

drop policy if exists publisher_applications_insert_own on public.publisher_applications;
create policy publisher_applications_insert_own on public.publisher_applications
for insert with check (applicant_profile_id = auth.uid() and status = 'pending');

drop policy if exists publisher_applications_update_admin on public.publisher_applications;
create policy publisher_applications_update_admin on public.publisher_applications
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_audit_logs_select_admin on public.admin_audit_logs;
create policy admin_audit_logs_select_admin on public.admin_audit_logs
for select using (public.is_admin());

create or replace function public.review_publisher_application(
  application_id uuid,
  decision text,
  note text default null
)
returns public.publisher_applications
language plpgsql
security definer
set search_path = public
as $$
declare
  application public.publisher_applications;
begin
  if not public.is_admin() then
    raise exception 'Only administrators may review publisher applications';
  end if;
  if decision not in ('approved', 'rejected') then
    raise exception 'Invalid publisher application decision';
  end if;

  update public.publisher_applications
  set status = decision, reviewed_by = auth.uid(), reviewed_at = now(),
      review_note = nullif(btrim(note), ''), updated_at = now()
  where id = application_id and status = 'pending'
  returning * into application;

  if application.id is null then
    raise exception 'Pending publisher application not found';
  end if;

  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'publisher_application_' || decision, 'publisher_application', application.id,
          jsonb_build_object('organization_name', application.organization_name, 'note', application.review_note));

  if decision = 'approved' then
    insert into public.publishers(owner_profile_id, name, slug, description)
    values (application.applicant_profile_id, application.organization_name, application.slug, application.description)
    on conflict (slug) do update set owner_profile_id = excluded.owner_profile_id;
    insert into public.profile_roles(profile_id, role_id)
    select application.applicant_profile_id, r.id from public.roles r where r.name = 'publisher'
    on conflict do nothing;
  end if;
  return application;
end;
$$;

revoke all on function public.review_publisher_application(uuid, text, text) from public;
grant execute on function public.review_publisher_application(uuid, text, text) to authenticated;

drop policy if exists publishers_read_public on public.publishers;
create policy publishers_read_public on public.publishers for select using (true);
drop policy if exists publishers_insert_admin_or_approved on public.publishers;
create policy publishers_insert_admin_or_approved on public.publishers for insert
with check (public.is_admin() or (owner_profile_id = auth.uid() and public.has_role('publisher')));
drop policy if exists publishers_update_owner_or_admin on public.publishers;
create policy publishers_update_owner_or_admin on public.publishers for update
using (public.is_admin() or owner_profile_id = auth.uid())
with check (public.is_admin() or owner_profile_id = auth.uid());

drop policy if exists stories_insert_author_or_publisher on public.stories;
create policy stories_insert_author_or_publisher on public.stories for insert
with check (
  author_profile_id = auth.uid()
  and (public.has_role('author') or public.has_role('publisher') or public.is_admin())
  and (publisher_id is null or exists (
    select 1 from public.publishers p where p.id = publisher_id
      and (p.owner_profile_id = auth.uid() or public.is_admin())
  ))
);
drop policy if exists stories_update_author_or_publisher on public.stories;
create policy stories_update_author_or_publisher on public.stories for update
using (author_profile_id = auth.uid() or public.is_admin())
with check (author_profile_id = auth.uid() or public.is_admin());

create index if not exists idx_publisher_applications_status_created
  on public.publisher_applications(status, created_at desc);
create index if not exists idx_admin_audit_logs_entity
  on public.admin_audit_logs(entity_type, entity_id, created_at desc);

