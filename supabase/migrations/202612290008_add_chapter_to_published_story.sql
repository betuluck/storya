create or replace function public.add_chapter_to_published_story(p_story_id uuid, p_title text, p_content text)
returns public.chapters language plpgsql security definer set search_path = public as $$
declare new_chapter public.chapters;
begin
  if auth.uid() is null or p_story_id is null or char_length(btrim(p_title)) < 2 or char_length(btrim(p_content)) < 1 then
    raise exception 'Chapter title and content are required';
  end if;
  if not exists (select 1 from public.stories as s where s.id = p_story_id and s.author_profile_id = auth.uid() and s.status = 'published') then
    raise exception 'Only the owner of a published story may add a chapter';
  end if;
  update public.stories set status = 'pending_review' where id = p_story_id;
  insert into public.chapters(story_id, title, position, status)
    select p_story_id, btrim(p_title), coalesce(max(c.position), 0) + 1, 'draft'
    from public.chapters as c where c.story_id = p_story_id returning * into new_chapter;
  insert into public.pages(chapter_id, position, content, status) values (new_chapter.id, 1, btrim(p_content), 'draft');
  insert into public.content_reviews(story_id) values (p_story_id)
    on conflict (story_id) where human_decision is null do update set ai_status = 'queued', updated_at = now();
  return new_chapter;
end;
$$;
revoke all on function public.add_chapter_to_published_story(uuid, text, text) from public, anon;
grant execute on function public.add_chapter_to_published_story(uuid, text, text) to authenticated;
