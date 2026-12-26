-- Restrict anonymous access to administrative RPC functions.

BEGIN;

REVOKE EXECUTE ON FUNCTION
public.review_copyright_complaint(uuid, text, text)
FROM PUBLIC, anon;

REVOKE EXECUTE ON FUNCTION
public.review_story(uuid, text, text)
FROM PUBLIC, anon;

REVOKE EXECUTE ON FUNCTION
public.set_profile_role(uuid, text, boolean)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
public.review_copyright_complaint(uuid, text, text)
TO authenticated;

GRANT EXECUTE ON FUNCTION
public.review_story(uuid, text, text)
TO authenticated;

GRANT EXECUTE ON FUNCTION
public.set_profile_role(uuid, text, boolean)
TO authenticated;

COMMIT;