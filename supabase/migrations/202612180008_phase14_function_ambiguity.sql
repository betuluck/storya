-- PostgreSQL ON CONFLICT bağlamında story_id parametre/table adı çakışmasını kaldırır.
drop function if exists public.submit_story_for_review(uuid);

create function public.submit_story_for_review(story_id uuid)
returns public.content_reviews
language plpgsql
security definer
set search_path = public
as $$
declare
  review public.content_reviews;
begin
  perform pg_advisory_xact_lock(hashtextextended(story_id::text, 0));

  update public.stories
  set status = 'pending_review'
  where public.stories.id = submit_story_for_review.story_id
    and author_profile_id = auth.uid()
    and status in ('draft', 'rejected');
  if not found then raise exception 'Story cannot be submitted'; end if;

  select * into review
  from public.content_reviews
  where content_reviews.story_id = submit_story_for_review.story_id
    and human_decision is null
  for update;
  if found then
    update public.content_reviews
    set ai_status = 'queued', updated_at = now()
    where content_reviews.id = review.id
    returning * into review;
  else
    insert into public.content_reviews(story_id)
    values (submit_story_for_review.story_id)
    returning * into review;
  end if;
  return review;
end;
$$;

revoke all on function public.submit_story_for_review(uuid) from public;
grant execute on function public.submit_story_for_review(uuid) to authenticated;
