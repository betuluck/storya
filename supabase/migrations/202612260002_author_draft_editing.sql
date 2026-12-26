-- Author draft editing: allow owners to maintain their own unpublished content.
drop policy if exists chapters_update_story_owner on public.chapters;
create policy chapters_update_story_owner on public.chapters for update
using (exists (select 1 from public.stories s where s.id = story_id and (s.author_profile_id = auth.uid() or public.is_admin())))
with check (exists (select 1 from public.stories s where s.id = story_id and (s.author_profile_id = auth.uid() or public.is_admin())));

drop policy if exists chapters_delete_story_owner on public.chapters;
create policy chapters_delete_story_owner on public.chapters for delete
using (exists (select 1 from public.stories s where s.id = story_id and (s.author_profile_id = auth.uid() or public.is_admin())));

drop policy if exists pages_update_story_owner on public.pages;
create policy pages_update_story_owner on public.pages for update
using (exists (select 1 from public.chapters c join public.stories s on s.id = c.story_id where c.id = chapter_id and (s.author_profile_id = auth.uid() or public.is_admin())))
with check (exists (select 1 from public.chapters c join public.stories s on s.id = c.story_id where c.id = chapter_id and (s.author_profile_id = auth.uid() or public.is_admin())));

drop policy if exists pages_delete_story_owner on public.pages;
create policy pages_delete_story_owner on public.pages for delete
using (exists (select 1 from public.chapters c join public.stories s on s.id = c.story_id where c.id = chapter_id and (s.author_profile_id = auth.uid() or public.is_admin())));
