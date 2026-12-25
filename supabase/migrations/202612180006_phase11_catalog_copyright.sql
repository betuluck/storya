-- Faz 11: yayinevi katalogu, dosya guvenligi ve telif kayitlari
create table if not exists public.story_rights (
  story_id uuid primary key references public.stories(id) on delete cascade,
  declaration_type text not null check (declaration_type in ('original','licensed','public_domain','translation')),
  rights_holder text not null check (char_length(btrim(rights_holder)) between 2 and 200),
  license_url text,
  declaration_text text not null check (char_length(btrim(declaration_text)) between 20 and 4000),
  declared_by uuid not null references public.profiles(id) on delete restrict,
  declared_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.copyright_complaints (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  complainant_profile_id uuid references public.profiles(id) on delete set null,
  contact_email text not null check (contact_email = lower(contact_email) and contact_email like '%@%'),
  reason text not null check (char_length(btrim(reason)) between 20 and 4000),
  evidence_url text,
  status text not null default 'open' check (status in ('open','investigating','resolved','dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.story_rights enable row level security;
alter table public.copyright_complaints enable row level security;

create policy story_rights_public_published on public.story_rights for select
using (exists (select 1 from public.stories s where s.id = story_id and s.status = 'published') or declared_by = auth.uid() or public.is_admin());
create policy story_rights_owner_insert on public.story_rights for insert
with check (declared_by = auth.uid() and exists (select 1 from public.stories s where s.id = story_id and s.author_profile_id = auth.uid()));
create policy story_rights_owner_update on public.story_rights for update
using (declared_by = auth.uid() or public.is_admin()) with check (declared_by = auth.uid() or public.is_admin());

create policy copyright_complaints_insert_authenticated on public.copyright_complaints for insert
with check (complainant_profile_id is null or complainant_profile_id = auth.uid());
create policy copyright_complaints_select_own_or_admin on public.copyright_complaints for select
using (complainant_profile_id = auth.uid() or public.is_admin());
create policy copyright_complaints_update_admin on public.copyright_complaints for update
using (public.is_admin()) with check (public.is_admin());

create or replace function public.submit_copyright_complaint(
  complaint_story_id uuid, complaint_email text, complaint_reason text, complaint_evidence_url text default null
) returns public.copyright_complaints
language plpgsql security definer set search_path = public as $$
declare result public.copyright_complaints;
begin
  if not exists (select 1 from public.stories where id = complaint_story_id and status = 'published') then
    raise exception 'Only published stories may receive complaints';
  end if;
  insert into public.copyright_complaints(story_id, complainant_profile_id, contact_email, reason, evidence_url)
  values (complaint_story_id, auth.uid(), lower(btrim(complaint_email)), btrim(complaint_reason), nullif(btrim(complaint_evidence_url), ''))
  returning * into result;
  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'copyright_complaint_created', 'copyright_complaint', result.id, jsonb_build_object('story_id', complaint_story_id));
  return result;
end; $$;
revoke all on function public.submit_copyright_complaint(uuid,text,text,text) from public;
grant execute on function public.submit_copyright_complaint(uuid,text,text,text) to anon, authenticated;

create or replace function public.review_copyright_complaint(complaint_id uuid, next_status text, note text default null)
returns public.copyright_complaints language plpgsql security definer set search_path = public as $$
declare result public.copyright_complaints;
begin
  if not public.is_admin() or next_status not in ('investigating','resolved','dismissed') then raise exception 'Unauthorized complaint review'; end if;
  update public.copyright_complaints set status=next_status, reviewed_by=auth.uid(), resolution_note=nullif(btrim(note),''), updated_at=now()
  where id=complaint_id returning * into result;
  if result.id is null then raise exception 'Complaint not found'; end if;
  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id) values (auth.uid(), 'copyright_complaint_'||next_status, 'copyright_complaint', result.id);
  return result;
end; $$;
revoke all on function public.review_copyright_complaint(uuid,text,text) from public;
grant execute on function public.review_copyright_complaint(uuid,text,text) to authenticated;

create index if not exists idx_copyright_complaints_status_created on public.copyright_complaints(status, created_at desc);
create index if not exists idx_story_rights_updated on public.story_rights(updated_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('story-covers', 'story-covers', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit=5242880, allowed_mime_types=excluded.allowed_mime_types;
create policy story_covers_public_read on storage.objects for select using (bucket_id = 'story-covers');
create policy story_covers_owner_upload on storage.objects for insert to authenticated
with check (bucket_id = 'story-covers' and (storage.foldername(name))[1] = auth.uid()::text);
create policy story_covers_owner_delete on storage.objects for delete to authenticated
using (bucket_id = 'story-covers' and (storage.foldername(name))[1] = auth.uid()::text);
