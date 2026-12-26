-- Keep moderation state authoritative and limit author writes to unpublished work.
-- Admins retain the existing administrative workflow.

begin;

drop policy if exists stories_update_author_or_publisher on public.stories;
create policy stories_update_author_or_publisher on public.stories for update
using (
  public.is_admin()
  or (author_profile_id = auth.uid() and status in ('draft', 'rejected'))
)
with check (
  public.is_admin()
  or (author_profile_id = auth.uid() and status in ('draft', 'rejected'))
);

drop policy if exists chapters_update_story_owner on public.chapters;
create policy chapters_update_story_owner on public.chapters for update
using (
  public.is_admin()
  or exists (
    select 1 from public.stories s
    where s.id = chapters.story_id
      and s.author_profile_id = auth.uid()
      and s.status in ('draft', 'rejected')
  )
)
with check (
  public.is_admin()
  or (
    status in ('draft', 'rejected')
    and exists (
      select 1 from public.stories s
      where s.id = chapters.story_id
        and s.author_profile_id = auth.uid()
        and s.status in ('draft', 'rejected')
    )
  )
);

drop policy if exists chapters_delete_story_owner on public.chapters;
create policy chapters_delete_story_owner on public.chapters for delete
using (
  public.is_admin()
  or exists (
    select 1 from public.stories s
    where s.id = chapters.story_id
      and s.author_profile_id = auth.uid()
      and s.status in ('draft', 'rejected')
  )
);

drop policy if exists pages_update_story_owner on public.pages;
create policy pages_update_story_owner on public.pages for update
using (
  public.is_admin()
  or exists (
    select 1 from public.chapters c
    join public.stories s on s.id = c.story_id
    where c.id = pages.chapter_id
      and s.author_profile_id = auth.uid()
      and s.status in ('draft', 'rejected')
  )
)
with check (
  public.is_admin()
  or (
    status in ('draft', 'rejected')
    and exists (
      select 1 from public.chapters c
      join public.stories s on s.id = c.story_id
      where c.id = pages.chapter_id
        and s.author_profile_id = auth.uid()
        and s.status in ('draft', 'rejected')
    )
  )
);

drop policy if exists pages_delete_story_owner on public.pages;
create policy pages_delete_story_owner on public.pages for delete
using (
  public.is_admin()
  or exists (
    select 1 from public.chapters c
    join public.stories s on s.id = c.story_id
    where c.id = pages.chapter_id
      and s.author_profile_id = auth.uid()
      and s.status in ('draft', 'rejected')
  )
);

-- SECURITY DEFINER functions must reject missing/blank arguments before mutation.
create or replace function public.submit_story_for_review(story_id uuid)
returns public.content_reviews language plpgsql security definer set search_path = public as $$
declare review public.content_reviews;
begin
  if auth.uid() is null or story_id is null then raise exception 'Authentication and story id are required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(story_id::text, 0));
  update public.stories set status = 'pending_review'
    where public.stories.id = submit_story_for_review.story_id
      and author_profile_id = auth.uid() and status in ('draft','rejected');
  if not found then raise exception 'Story cannot be submitted'; end if;
  select * into review from public.content_reviews
    where content_reviews.story_id = submit_story_for_review.story_id and human_decision is null for update;
  if found then
    update public.content_reviews set ai_status='queued', updated_at=now() where id=review.id returning * into review;
  else
    insert into public.content_reviews(story_id) values (submit_story_for_review.story_id) returning * into review;
  end if;
  return review;
end; $$;

create or replace function public.review_story(story_id uuid, decision text, reason text default null)
returns public.stories language plpgsql security definer set search_path = public as $$
declare result public.stories;
begin
  if auth.uid() is null or story_id is null or decision is null then raise exception 'Required argument missing'; end if;
  if not public.is_admin() then raise exception 'Only administrators may review stories'; end if;
  if decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
  if decision = 'rejected' and nullif(btrim(reason),'') is null then raise exception 'Rejection reason required'; end if;
  update public.stories set status = case when decision='approved' then 'published' else 'rejected' end
    where id = review_story.story_id and status = 'pending_review' returning * into result;
  if result.id is null then raise exception 'Pending story not found'; end if;
  update public.content_reviews set human_decision=decision, reviewer_id=auth.uid(), rejection_reason=nullif(btrim(reason),''), reviewed_at=now(), updated_at=now()
    where content_reviews.story_id = review_story.story_id and human_decision is null;
  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'story_'||decision, 'story', result.id, jsonb_build_object('reason', reason));
  return result;
end; $$;

commit;
