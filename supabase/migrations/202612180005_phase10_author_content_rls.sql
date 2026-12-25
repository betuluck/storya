-- Yazarlar yalnızca kendi hikâyesinin içerik ağacına yazabilir.
drop policy if exists stories_insert_author_or_publisher on public.stories;
create policy stories_insert_author_or_publisher on public.stories for insert
with check (author_profile_id = auth.uid() and (public.has_role('author') or public.has_role('publisher') or public.is_admin()));

drop policy if exists chapters_insert_story_owner on public.chapters;
create policy chapters_insert_story_owner on public.chapters for insert
with check (exists (select 1 from public.stories s where s.id = story_id and (s.author_profile_id = auth.uid() or public.is_admin())));

drop policy if exists pages_insert_story_owner on public.pages;
create policy pages_insert_story_owner on public.pages for insert
with check (exists (select 1 from public.chapters c join public.stories s on s.id = c.story_id where c.id = chapter_id and (s.author_profile_id = auth.uid() or public.is_admin())));
