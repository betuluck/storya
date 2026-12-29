-- Allow administrators to remove a published story through one audited RPC.
create or replace function public.delete_published_story(p_story_id uuid)
returns public.stories
language plpgsql
security definer
set search_path = public
as $$
declare
  removed public.stories;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only administrators may delete published stories';
  end if;

  delete from public.stories
    where id = p_story_id and status = 'published'
    returning * into removed;

  if removed.id is null then
    raise exception 'Published story not found';
  end if;

  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
    values (auth.uid(), 'story_deleted', 'story', removed.id,
            jsonb_build_object('title', removed.title));
  return removed;
end;
$$;

revoke all on function public.delete_published_story(uuid) from public, anon;
grant execute on function public.delete_published_story(uuid) to authenticated;
