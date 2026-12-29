-- Every authenticated user may create their own stories.
-- Ownership is still enforced: users cannot create content for another profile.
drop policy if exists stories_insert_author_or_publisher on public.stories;
create policy stories_insert_authenticated_own on public.stories
for insert to authenticated
with check (author_profile_id = auth.uid());
