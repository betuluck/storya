# Storya Güvenlik Raporu

Tarih: 2026-12-26

## Sonuçlar

- E2E: kullanıcı tarafından VS Code terminalinde **12/12 başarılı, 9,5 saniye**.
- TypeScript, ESLint ve production build başarılı.
- Yerel güvenlik regresyonu: `security_regression_passed = true`.
- Canlı dry-run kullanıcı tarafından başarılı doğrulandı; üç bekleyen migration listelendi.
- `202612260002`, `202612260003` ve `202612260004` canlıya başarıyla uygulandı.
- Remote migration listesinde `260001–260004` tamamlandı.
- Remote RLS doğrulaması başarılı: stories update; chapters/pages update ve delete policy’leri mevcut.
- Remote RPC ACL doğrulaması başarılı: `anon_execute=false`, `authenticated_execute=true`.

## Yedek ve lint durumu

- Canlı yedek kontrolü: WAL-G etkin, ancak `PITR=false` ve listelenmiş fiziksel yedek yok. Geri yüklenebilir yedek doğrulanamadı.
- Yerel `supabase db lint --local` sonucu: `extensions.apply_pg_net_grants` içinde `extensions.grant_pg_net_api_access(name, regprocedure[])` bağımlılığı eksik.
- Bu lint hatası Storya tabloları/RLS/RPC’leriyle doğrudan ilişkili görünmüyor; schema lint yine de temiz değildir.

## Git güvenlik kontrolü

- `.env` ve `.env.local` Git tarafından izlenmiyor; `.gitignore` tarafından hariç tutuluyor.
- Git ile izlenen dosyalarda gerçek secret, token, private key veya kişisel e-posta tespit edilmedi.
- `.env.example` yalnızca örnek/placeholder yapılandırmadır.
- `git diff --check` yalnızca mevcut `.gitignore` satırında trailing whitespace uyarısı verdi.
- Push yapılmadı; commit oluşturulmadı.

## Commit/push hazırlığı

Çalışma ağacında çok sayıda mevcut değişiklik ve yeni dosya var. Bu nedenle commit/push için henüz hazır kabul etmiyorum; dosyaların son içerik incelemesi ve staging kapsamı ayrıca onaylanmalı. Canlı veritabanında ek değişiklik yapılmayacak.
