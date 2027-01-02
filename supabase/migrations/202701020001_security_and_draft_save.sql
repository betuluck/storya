begin;

alter table public.chapters drop constraint if exists chapters_status_check;
alter table public.chapters add constraint chapters_status_check check (status in ('draft','pending_review','published','rejected','archived'));
alter table public.pages drop constraint if exists pages_status_check;
alter table public.pages add constraint pages_status_check check (status in ('draft','pending_review','published','rejected','archived'));

drop policy if exists stories_insert_authenticated_own on public.stories;
create policy stories_insert_authenticated_own on public.stories for insert to authenticated
with check (
  author_profile_id = auth.uid()
  and status = 'draft'
  and (publisher_id is null or exists (
    select 1 from public.publishers p
    where p.id = publisher_id and p.owner_profile_id = auth.uid()
  ))
);

drop policy if exists stories_update_author_or_publisher on public.stories;
create policy stories_update_author_or_publisher on public.stories for update
using (public.is_admin() or (author_profile_id = auth.uid() and status in ('draft','rejected')))
with check (
  public.is_admin()
  or (author_profile_id = auth.uid() and status in ('draft','rejected')
      and (publisher_id is null or exists (
        select 1 from public.publishers p
        where p.id = publisher_id and p.owner_profile_id = auth.uid()
      )))
);

drop policy if exists chapters_insert_story_owner on public.chapters;
create policy chapters_insert_story_owner on public.chapters for insert to authenticated
with check (
  status = 'draft' and exists (
    select 1 from public.stories s where s.id = story_id
    and s.author_profile_id = auth.uid() and s.status in ('draft','rejected')
  )
);
drop policy if exists pages_insert_story_owner on public.pages;
create policy pages_insert_story_owner on public.pages for insert to authenticated
with check (
  status = 'draft' and exists (
    select 1 from public.chapters c join public.stories s on s.id = c.story_id
    where c.id = chapter_id and s.author_profile_id = auth.uid()
    and s.status in ('draft','rejected')
  )
);

drop policy if exists copyright_complaints_insert_authenticated on public.copyright_complaints;
create policy copyright_complaints_insert_authenticated on public.copyright_complaints
for insert to authenticated with check (complainant_profile_id is null or complainant_profile_id = auth.uid());

drop policy if exists comments_insert_own on public.comments;
create policy comments_insert_own on public.comments for insert to authenticated
with check (profile_id = auth.uid() and status = 'pending');
drop policy if exists comments_update_own on public.comments;
create policy comments_update_own on public.comments for update to authenticated
using (profile_id = auth.uid() and status = 'pending')
with check (profile_id = auth.uid() and status = 'pending');

create or replace function public.save_story_draft(
  p_story_id uuid, p_title text, p_summary text, p_cover_position text,
  p_category text, p_chapters jsonb, p_rights_holder text,
  p_declaration_type text, p_declaration_text text
) returns public.stories language plpgsql security definer set search_path = public as $$
declare result public.stories; item jsonb; new_chapter public.chapters;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_story_id is null then
    insert into public.stories(author_profile_id,title,slug,summary,status,cover_position)
    values (auth.uid(), btrim(p_title), lower(regexp_replace(btrim(p_title),'[^a-zA-Z0-9]+','-','g')) || '-' || extract(epoch from now())::bigint,
            nullif(btrim(p_summary),''), 'draft', p_cover_position) returning * into result;
  else
    update public.stories set title=btrim(p_title), summary=nullif(btrim(p_summary),''), cover_position=p_cover_position, status='draft'
    where id=p_story_id and author_profile_id=auth.uid() and status in ('draft','rejected') returning * into result;
    if result.id is null then raise exception 'Story cannot be edited'; end if;
  end if;
  delete from public.chapters where story_id=result.id;
  for item in select * from jsonb_array_elements(coalesce(p_chapters,'[]'::jsonb)) loop
    insert into public.chapters(story_id,title,position,status)
    values (result.id,btrim(item->>'title'),(item->>'position')::int,'draft') returning * into new_chapter;
    insert into public.pages(chapter_id,position,content,status)
    select new_chapter.id,(v->>'position')::int,v->>'content','draft'
    from jsonb_array_elements(coalesce(item->'pages','[]'::jsonb)) v;
  end loop;
  insert into public.story_rights(story_id,declaration_type,rights_holder,declaration_text,declared_by)
  values(result.id,p_declaration_type,btrim(p_rights_holder),btrim(p_declaration_text),auth.uid())
  on conflict (story_id) do update set declaration_type=excluded.declaration_type, rights_holder=excluded.rights_holder,
    declaration_text=excluded.declaration_text, declared_by=excluded.declared_by, updated_at=now();
  delete from public.story_categories where story_id=result.id;
  insert into public.story_categories(story_id,category_id) select result.id,id from public.categories where name=p_category;
  return result;
end; $$;
revoke all on function public.save_story_draft(uuid,text,text,text,text,jsonb,text,text,text) from public, anon;
grant execute on function public.save_story_draft(uuid,text,text,text,text,jsonb,text,text,text) to authenticated;

create or replace function public.add_chapter_to_published_story(p_story_id uuid, p_title text, p_content text)
returns public.chapters language plpgsql security definer set search_path = public as $$
declare new_chapter public.chapters;
begin
  if auth.uid() is null or not exists (select 1 from public.stories s where s.id=p_story_id and s.author_profile_id=auth.uid() and s.status='published') then
    raise exception 'Only the owner of a published story may add a chapter';
  end if;
  insert into public.chapters(story_id,title,position,status) select p_story_id,btrim(p_title),coalesce(max(position),0)+1,'pending_review' from public.chapters where story_id=p_story_id returning * into new_chapter;
  insert into public.pages(chapter_id,position,content,status) values(new_chapter.id,1,btrim(p_content),'pending_review');
  return new_chapter;
end; $$;
revoke all on function public.add_chapter_to_published_story(uuid,text,text) from public, anon;
grant execute on function public.add_chapter_to_published_story(uuid,text,text) to authenticated;

commit;
