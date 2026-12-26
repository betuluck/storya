-- Harden RPC execution privileges for API roles.
-- Supabase local initialization grants EXECUTE to API roles by default;
-- revoke the anonymous path explicitly while preserving authenticated access.
revoke execute on function public.submit_story_for_review(uuid) from public, anon;
grant execute on function public.submit_story_for_review(uuid) to authenticated;

revoke execute on function public.review_publisher_application(uuid, text, text) from public, anon;
grant execute on function public.review_publisher_application(uuid, text, text) to authenticated;
