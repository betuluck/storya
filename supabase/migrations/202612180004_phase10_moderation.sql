-- Faz 10: gönderim, insan incelemesi ve sağlayıcıdan bağımsız AI kuyruğu
alter table public.stories drop constraint if exists stories_status_check;
alter table public.stories add constraint stories_status_check
  check (status in ('draft', 'pending_review', 'published', 'rejected', 'archived'));

create table if not exists public.content_reviews (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  ai_status text not null default 'queued' check (ai_status in ('queued','processing','passed','flagged','failed')),
  ai_provider text not null default 'provider-agnostic',
  ai_result jsonb not null default '{}'::jsonb,
  retry_count smallint not null default 0 check (retry_count between 0 and 3),
  human_decision text check (human_decision in ('approved','rejected')),
  reviewer_id uuid references public.profiles(id) on delete set null,
  rejection_reason text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists content_reviews_one_open on public.content_reviews(story_id)
  where human_decision is null;
create index if not exists content_reviews_queue on public.content_reviews(ai_status, created_at);
alter table public.content_reviews enable row level security;
create policy content_reviews_author_or_admin on public.content_reviews for select
  using (exists (select 1 from public.stories s where s.id = story_id and s.author_profile_id = auth.uid()) or public.is_admin());
create policy content_reviews_admin_update on public.content_reviews for update
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.submit_story_for_review(p_story_id uuid)
returns public.content_reviews language plpgsql security definer set search_path = public as $$
declare review public.content_reviews;
begin
  update public.stories set status = 'pending_review'
    where id = p_story_id and author_profile_id = auth.uid() and status in ('draft','rejected');
  if not found then raise exception 'Story cannot be submitted'; end if;
  insert into public.content_reviews(story_id) values (p_story_id)
    on conflict (story_id) where human_decision is null do update set ai_status='queued', updated_at=now()
    returning * into review;
  return review;
end; $$;
revoke all on function public.submit_story_for_review(uuid) from public;
grant execute on function public.submit_story_for_review(uuid) to authenticated;

create or replace function public.review_story(story_id uuid, decision text, reason text default null)
returns public.stories language plpgsql security definer set search_path = public as $$
declare result public.stories;
begin
  if not public.is_admin() then raise exception 'Only administrators may review stories'; end if;
  if decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
  if decision = 'rejected' and nullif(btrim(reason),'') is null then raise exception 'Rejection reason required'; end if;
  update public.stories set status = case when decision='approved' then 'published' else 'rejected' end
    where id = story_id and status = 'pending_review' returning * into result;
  if result.id is null then raise exception 'Pending story not found'; end if;
  update public.content_reviews set human_decision=decision, reviewer_id=auth.uid(), rejection_reason=nullif(btrim(reason),''), reviewed_at=now(), updated_at=now()
    where content_reviews.story_id = review_story.story_id and human_decision is null;
  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'story_'||decision, 'story', result.id, jsonb_build_object('reason', reason));
  return result;
end; $$;
revoke all on function public.review_story(uuid,text,text) from public;
grant execute on function public.review_story(uuid,text,text) to authenticated;
