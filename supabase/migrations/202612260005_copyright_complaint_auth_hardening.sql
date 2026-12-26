-- Telif şikâyeti oluşturma arayüzü oturum gerektirir; RPC de aynı sınırı
-- veritabanı yetkisi seviyesinde uygulamalıdır.
revoke execute on function public.submit_copyright_complaint(uuid, text, text, text) from anon, public;
grant execute on function public.submit_copyright_complaint(uuid, text, text, text) to authenticated;
