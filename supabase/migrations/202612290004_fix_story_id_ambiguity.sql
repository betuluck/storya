-- Fully qualify story_id references in moderation paths.
create or replace function public.review_story(story_id uuid, decision text, reason text default null)
returns public.stories language plpgsql security definer set search_path = public as $$
declare result public.stories;
begin
  if auth.uid() is null or review_story.story_id is null or decision is null then
    raise exception 'Required argument missing';
  end if;
  if not public.is_admin() then raise exception 'Only administrators may review stories'; end if;
  if decision not in ('approved', 'rejected') then raise exception 'Invalid decision'; end if;
  if decision = 'rejected' and nullif(btrim(reason), '') is null then raise exception 'Rejection reason required'; end if;

  update public.stories as s
    set status = case when decision = 'approved' then 'published' else 'rejected' end
    where s.id = review_story.story_id and s.status = 'pending_review'
    returning s.* into result;
  if result.id is null then raise exception 'Pending story not found'; end if;

  if decision = 'approved' then
    update public.chapters as c set status = 'published' where c.story_id = result.id;
    update public.pages as p
      set status = 'published'
      where p.chapter_id in (
        select c.id from public.chapters as c where c.story_id = result.id
      );
  end if;

  update public.content_reviews as cr
    set human_decision = decision, reviewer_id = auth.uid(),
        rejection_reason = nullif(btrim(reason), ''), reviewed_at = now(), updated_at = now()
    where cr.story_id = result.id and cr.human_decision is null;
  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'story_' || decision, 'story', result.id, jsonb_build_object('reason', reason));
  return result;
end;
$$;

revoke all on function public.review_story(uuid, text, text) from public, anon;
grant execute on function public.review_story(uuid, text, text) to authenticated;

drop policy if exists content_reviews_author_or_admin on public.content_reviews;
create policy content_reviews_author_or_admin on public.content_reviews for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.stories as s
      where s.id = content_reviews.story_id and s.author_profile_id = auth.uid()
    )
  );
