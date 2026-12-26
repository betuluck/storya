# Storya Güvenlik Raporu

Tarih: 2026-12-26

## Doğrulananlar

- `supabase/.temp/storya-valid.dump` izole PostgreSQL 17.12 ortamına geri yüklendi; `pg_restore` exit code 0.
- Restore doğrulaması: 17 public tablo, 13 satır, 17 RLS etkin tablo, 38 policy ve 11 public function.
- `npm.cmd run lint`: başarılı.
- `npm.cmd run typecheck`: başarılı.
- `npm.cmd audit --omit=dev --audit-level=moderate`: **0 vulnerabilities** (registry erişimi yetkili yeniden denemede başarılı).
- `202612260005_copyright_complaint_auth_hardening.sql` yerel Supabase stack’e uygulandı.
- `supabase/tests/security_regression.sql`: `security_regression_passed = true`.
- Profil, yayınevi başvurusu, telif şikâyeti ve admin rol yönetimi için yeni ekranların mevcut RLS/RPC bağlantıları incelendi.
- Yeni güvenlik incelemesinde React çıktılarında ham HTML enjeksiyonu, parametrik olmayan SQL sorgusu veya istemciye gizli anahtar sızıntısı bulunmadı.
- E2E config düzeltildi; 12 testten 10'u başarılı, 2'si eksik test hesap env'leri nedeniyle başarısız.

## Supabase `pg_net` lint

`supabase db lint --local`, `extensions.apply_pg_net_grants()` içindeki `grant_pg_net_api_access(name, regprocedure[])` overload'ının bulunamadığını bildiriyor (SQLSTATE 42883). Bu image/CLI bootstrap uyumsuzluğudur; managed extension elle değiştirilmedi.

## Canlı yedek ve migration

Canlı veritabanı yedeği alınmadı; canlıya yazan veya ücretli işlem başlatılmadı. Yetkili erişim ve kullanıcı onayı gerekir. Yerel migration dosyaları ve dump incelendi; CLI migration listesi sandbox telemetry yazma izni nedeniyle çalışmadı, canlı geçmişi doğrulanmış sayılmıyor.

Önceki production build başarılıydı ve gereksiz tekrar edilmedi. Commit/push yapılmadı.

## Açık kalanlar

Canlı backup/PITR/Auth kapsamı, uyumlu CLI/image ile pg_net lint ve canlı migration geçmişi doğrulaması.

## Üçüncü soru güvenlik değerlendirmesi

### Giderilen sorunlar

| Seviye | Bulgu | Düzeltme | Durum |
|---|---|---|---|
| Orta | `submit_copyright_complaint` RPC’si `anon` rolüne de açıkken arayüz oturum gerektiriyordu. Arayüz atlatılarak anonim spam şikâyet ve audit kaydı üretilebilirdi. | `202612260005_copyright_complaint_auth_hardening.sql` ile `anon/public` EXECUTE kaldırıldı, yalnız `authenticated` bırakıldı. | Yerelde uygulandı ve regresyon sorgusu geçti; canlıya uygulanmadı. |

### Yeni kapsamda güvenli bulunanlar

- Profil güncellemesi yalnızca istemci oturumundaki kullanıcının kendi `profiles.id` kaydına gider; RLS `profiles_update_own` sınırını korur.
- Yayınevi başvurusu INSERT’i `applicant_profile_id = auth.uid()` ve `status = 'pending'` koşullarıyla sınırlandırılmıştır.
- Yayınevi onay/ret işlemi `review_publisher_application` içinde admin kontrolü ve karar beyaz listesiyle korunur; rol atama RPC içinde gerçekleşir.
- Kullanıcı rol değişiklikleri doğrudan `profile_roles` yazımıyla değil, yalnız admin yetkili `set_profile_role` RPC’siyle yapılır. Son admin’in kaldırılması engellenir.
- Telif inceleme RPC’si admin kontrolü ve izinli durum değerleriyle korunur; audit kaydı üretir.
- Admin sayfaları oturum ve `is_admin()` kontrolü olmadan içerik göstermeden yönlendirir.
- React metin çıktıları ham HTML olarak işlenmediği için bu akışlarda XSS sink’i bulunmadı. SQL çağrıları Supabase parametreleri/RPC ile yapılmaktadır; string birleştirmeli SQL bulunmadı.
- CSRF açısından mutasyonlar Supabase istemci oturumuyla yetkilendirilir; ayrıca RPC/RLS sınırları arayüz kontrollerinden bağımsızdır. Moderasyon endpoint’inde origin kontrolü korunmuştur.
- Gizli anahtarlar istemci koduna eklenmedi; publishable key dışındaki sırlar `.env*` sunucu ortamında kalır. Token veya parola raporlara yazılmadı.

### Güvenlik regresyon kontrolleri

- Daha önce doğrulanmış yerel dump geri yükleme sonucu korundu; yeniden çalıştırılmadı.
- Önceden başarılı RLS/RPC sertleştirme kontrolleri gereksiz yere tekrarlanmadı.
- `npm.cmd run typecheck`: başarılı.
- `npm.cmd run lint`: başarılı.
- `npm.cmd run build`: başarılı.
- `npm.cmd audit --omit=dev --audit-level=moderate`: **0 vulnerabilities**; uyumluluğu bozacak bağımlılık değişikliği gerekmedi.

### Giderilemeyen/doğrulanamayanlar

- Canlı yedekleme/PITR ve Auth sağlayıcı ayarları canlı erişim ve kullanıcı onayı olmadan doğrulanamaz; değiştirilmedi.
- `pg_net` lint hatası önceki rapordaki managed extension/CLI image uyumsuzluğu olarak kaldı. Extension grant’leri elle değiştirilmedi.
- `202612260005` canlıda uygulandı; anonim RPC erişimi SQL Editor ile kapatıldığı doğrulandı.

### Canlı yedek, dry-run ve pg_net durumu

- Kullanıcı terminalinde oluşturulan canlı dump dosyaları: `supabase/.temp/storya-live-schema.sql` (51.211 bayt) ve `supabase/.temp/storya-live-data.sql` (27.372 bayt). Hassas içerik terminale veya bu rapora yazdırılmadı.
- Dosyalar `supabase/.temp/` için mevcut `.gitignore` kuralıyla Git tarafından izlenmiyor; `git check-ignore` ile doğrulandı.
- Yedekler ayrı Docker PostgreSQL 17.12 test konteynerinde restore edilmeye çalışıldı. Standart PostgreSQL imajında Supabase’e ait `extensions/auth` şemaları bulunmadığı için restore durdu; Supabase PostgreSQL imajında ise dump’ın `public` şema sahipliği/managed başlangıç şeması beklentisi nedeniyle restore tamamlanamadı. Bu nedenle uçtan uca geri yüklenebilirlik **başarılı kabul edilmedi**.
- `comments` tablosundaki `parent_comment_id → comments.id` self-reference/circular foreign key uyarısı beklenen bağımlılık sıralama durumudur. Restore doğrulaması için aynı Supabase sürümünün tam backup formatı veya Auth/Storage şemalarını da içeren izole Supabase stack gerekir; foreign key gevşetme yapılmadı.
- Kapsam kontrolü: `public.roles` ve `public.profile_roles` ile uygulama tabloları schema dump’ında mevcut. Auth kullanıcıları/`auth` şeması ve Storage nesneleri/`storage` şeması bu iki dump dosyasında bulunmuyor. Auth, Storage bucket/object metadata ve rollerin yönetilen kapsamı için bu yedekler tek başına yeterli değildir.
- Canlı migration dry-run başarılıydı; yalnızca `202612260005_copyright_complaint_auth_hardening.sql` listelendi. Migration canlıda uygulandıktan sonra yetki sonucu ayrıca doğrulandı.
- `202612260005` yalnızca `public.submit_copyright_complaint(uuid,text,text,text)` fonksiyonunun EXECUTE ACL’sini değiştirir: `anon/public` kaldırılır, `authenticated` korunur. Tablo, kolon, veri, RLS policy, function body veya foreign key değiştirmez; `DROP`, `DELETE`, `TRUNCATE`, `ALTER TABLE` içermez.
- Korunan canlı schema dump’ında migration öncesi ACL kaydı: `PUBLIC` revoke, `anon`/`authenticated`/`service_role` execute grant. Geri dönüş SQL’i: `supabase/rollback/202612260005_copyright_complaint_auth_hardening_rollback.sql`. Bu dosya canlıda çalıştırılmadı.
- SQL Editor son kontrolü: `submit_copyright_complaint`; `anon_execute = false`; `authenticated_execute = true`.
- Linked Supabase erişimi salt-okunur `public` schema dump ile doğrulandı; geçici kontrol dosyası doğrulama sonrasında kaldırıldı. Mevcut canlı schema/data dump’ları korunuyor.

### Eksik Auth/Storage yedeğini tamamlama durumu

- `auth.users` ve Auth metadata’sı veritabanı dump’ında yer almıyor. Bunları güvenli biçimde almak için Supabase Dashboard’dan kullanıcı export’u veya yalnızca yetkili VS Code terminalinde service-role anahtarıyla Admin API export’u gerekir. Service-role anahtarı bu çalışma alanında yok ve rapora yazılmadı.
- Storage bucket/object metadata’sı ve dosya içerikleri iki SQL dump’ında yer almıyor. Storage dosyaları SQL ile değil, Storage API/S3 uyumlu export veya Dashboard bucket export’u ile alınmalıdır. Bucket listesi ve nesne indirme işlemi için service-role yetkisi gerekir.
- `public.roles`, `public.profile_roles` ve uygulama tabloları mevcut schema/data dump’ında kapsamda; ancak Auth kullanıcıları olmadan bu roller tek başına geri yüklenebilir bir kimlik sistemi oluşturmaz.

Erişim sağlandığında VS Code terminalinde, sırları dosyaya veya çıktıya yazdırmadan uygulanacak sıra:

```powershell
# 1) Auth + uygulama verisi: Supabase Dashboard’dan Auth kullanıcı export’unu
#    güvenli yerel bir klasöre indirin; service-role değerini terminal geçmişine yazmayın.

# 2) Storage: Dashboard Storage export’u veya Supabase Storage/S3 export aracıyla
#    bucket metadata + dosyaları ayrı, Git dışı bir klasöre alın.

# 3) Uygulama şeması/verisi zaten mevcut dosyalarda; yeniden üretmeden koruyun.

# 4) İzole Supabase stack başlatıp schema/data → Auth export → Storage export
#    sırasıyla restore edin; comments.parent_comment_id self-FK uyarısını yalnızca
#    bu izole restore aracının deferred/constraint sıralamasıyla yönetin.
```

Bu ortamda service-role/Auth export ve Storage dosya export yetkisi bulunmadığı için eksik yedekler tamamlanmış kabul edilmedi. Canlı veritabanına, Auth’a veya Storage’a yazma/reset/repair yapılmadı.
- `pg_net` lint sorunu managed extension bootstrap’ındaki eksik overload olarak kaldı. Yönetilen extension nesnelerine grant/function müdahalesi yapılmadı; uyumlu Supabase CLI/image ile yeniden doğrulanması gerekir.

## Sonuç

Üçüncü soru kapsamındaki kaynak kodu güvenlik incelemesi tamamlandı. Orta seviyeli anonim telif RPC yetkisi düzeltildi, migration canlıda uygulandı ve SQL Editor yetki kontrolü geçti; kritik bağımlılık açığı bulunmadı. Free Plan nedeniyle tam kapsamlı canlı yedekleme ve `pg_net` lint sorunu çözülmemiş sınırlamalar olarak korunmaktadır.

**Üçüncü soru: TAMAMLANDI.**

## Free Plan ve canlı uygulama notu

Supabase Dashboard doğrulamasına göre proje Free Plan’dadır ve otomatik veritabanı yedeklemesi yoktur. Ücretli plana geçilmedi. Manuel `storya-live-schema.sql` ve `storya-live-data.sql` dosyaları korunmaktadır; bunlar tam Auth/Storage yedeği değildir.

Canlı migration için kullanıcı terminalinde, dry-run çıktısı tekrar kontrol edildikten sonra çalıştırılacak komut:

```powershell
$env:SUPABASE_CLI_TELEMETRY_DISABLED = "true"
npx.cmd supabase db push --linked
```

Bu komut canlı değişiklik yapar ve yalnızca açık kullanıcı onayından sonra çalıştırılmalıdır. Migration kullanıcı terminalinde başarıyla uygulandı; rollback çalıştırılmadı. Rollback gerekirse `supabase/rollback/202612260005_copyright_complaint_auth_hardening_rollback.sql` dosyası, aynı fonksiyon imzası için yetkili SQL oturumunda uygulanır.
