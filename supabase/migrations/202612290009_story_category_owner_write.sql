-- Allow authors to maintain the category of their own stories.
alter table public.story_categories enable row level security;

drop policy if exists story_categories_owner_insert on public.story_categories;
create policy story_categories_owner_insert on public.story_categories
for insert to authenticated
with check (
  exists (
    select 1 from public.stories s
    where s.id = story_id
      and (s.author_profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists story_categories_owner_update on public.story_categories;
create policy story_categories_owner_update on public.story_categories
for update to authenticated
using (
  exists (
    select 1 from public.stories s
    where s.id = story_id
      and (s.author_profile_id = auth.uid() or public.is_admin())
  )
)
with check (
  exists (
    select 1 from public.stories s
    where s.id = story_id
      and (s.author_profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists story_categories_owner_delete on public.story_categories;
create policy story_categories_owner_delete on public.story_categories
for delete to authenticated
using (
  exists (
    select 1 from public.stories s
    where s.id = story_id
      and (s.author_profile_id = auth.uid() or public.is_admin())
  )
);
