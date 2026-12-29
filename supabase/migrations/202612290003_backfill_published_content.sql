-- Repair content belonging to stories that were already marked published.
update public.chapters
set status = 'published'
where status = 'draft'
  and story_id in (select id from public.stories where status = 'published');

update public.pages
set status = 'published'
where status = 'draft'
  and chapter_id in (
    select c.id from public.chapters c
    join public.stories s on s.id = c.story_id
    where s.status = 'published'
  );
