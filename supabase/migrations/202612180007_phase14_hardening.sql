-- Faz 14: linked production şemasındaki fonksiyon lint hatalarını düzeltir.
create or replace function public.submit_story_for_review(story_id uuid)
returns public.content_reviews
language plpgsql
security definer
set search_path = public
as $$
declare
  review public.content_reviews;
begin
  update public.stories
  set status = 'pending_review'
  where public.stories.id = submit_story_for_review.story_id
    and author_profile_id = auth.uid()
    and status in ('draft', 'rejected');
  if not found then raise exception 'Story cannot be submitted'; end if;

  insert into public.content_reviews(story_id)
  values (submit_story_for_review.story_id)
  on conflict (story_id) where human_decision is null
  do update set ai_status = 'queued', updated_at = now()
  returning * into review;
  return review;
end;
$$;

create or replace function public.review_publisher_application(
  application_id uuid,
  decision text,
  note text default null
)
returns public.publisher_applications
language plpgsql
security definer
set search_path = public
as $$
declare
  application public.publisher_applications;
begin
  if not public.is_admin() then
    raise exception 'Only administrators may review publisher applications';
  end if;
  if decision not in ('approved', 'rejected') then
    raise exception 'Invalid publisher application decision';
  end if;

  update public.publisher_applications
  set status = decision, reviewed_by = auth.uid(), reviewed_at = now(),
      review_note = nullif(btrim(note), ''), updated_at = now()
  where id = application_id and status = 'pending'
  returning * into application;
  if application.id is null then
    raise exception 'Pending publisher application not found';
  end if;

  insert into public.admin_audit_logs(actor_profile_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'publisher_application_' || decision, 'publisher_application', application.id,
          jsonb_build_object('organization_name', application.organization_name, 'note', application.review_note));

  if decision = 'approved' then
    insert into public.publishers(owner_profile_id, name, slug, description)
    values (application.applicant_profile_id, application.organization_name, application.slug, application.description)
    on conflict (slug) do update set owner_profile_id = excluded.owner_profile_id;
    insert into public.profile_roles(profile_id, role_id)
    select application.applicant_profile_id, r.id
    from public.roles r
    where r.name = 'publisher'
    on conflict do nothing;
  end if;
  return application;
end;
$$;
