-- Rollback only for 202612260005.
-- Restores the ACL recorded in supabase/.temp/storya-live-schema.sql.
revoke all on function public.submit_copyright_complaint(uuid, text, text, text) from public;
grant execute on function public.submit_copyright_complaint(uuid, text, text, text) to anon, authenticated, service_role;
