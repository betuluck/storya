# Vercel yayın öncesi kontrol raporu

## Kapsam

Bu rapor yalnızca yayın öncesi salt-okunur kontrolleri içerir. Vercel'e yayın yapılmamış ve proje kodu değiştirilmemiştir.

## Gizli dosyalar ve Git

- `.gitignore`, `.env*` dosyalarını dışlıyor; yalnızca `.env.example` istisna tutuluyor.
- `.next/`, `node_modules/`, test çıktıları, Vercel klasörü ve TypeScript build çıktıları da dışlanıyor.
- Çalışma klasöründe `.git` dizini bulunmadığı için Git indeksinde veya Git commit geçmişinde doğrulama yapılamadı. GitHub'a yüklemeden önce gerçek Git deposunda şu kontroller yapılmalı:

```powershell
git status --short
git ls-files .env .env.local
git log -S"sk-" --all --oneline
git log -S"service_role" --all --oneline
```

- Çalışma ağacındaki kaynak dosyalarında, environment dosyaları ve üretilmiş Playwright raporu dışında açık secret kalıbı tespit edilmedi. `playwright-report/index.html` üretilmiş test çıktısıdır; Git'e dahil edilmemelidir.

## Vercel ortam değişkenleri

Vercel'de yalnızca aşağıdaki değişken adları gereklidir:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `AI_PROVIDER_URL`
- `AI_API_KEY`
- `AI_MODEL`
- `NEXT_PUBLIC_AD_DURATION_SECONDS`

E2E değişkenleri (`E2E_USER_EMAIL`, `E2E_USER_PASSWORD`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`) canlı Vercel ortamına eklenmemeli; yalnızca ayrı test ortamında kullanılmalıdır. `SUPABASE_ACCESS_TOKEN` da Vercel'e eklenmemelidir.

## Supabase RLS ve admin yetkisi

- Uygulama tablolarında RLS etkinleştiriliyor.
- Profil, kütüphane ve okuma ilerlemesi sahiplik kontrolleriyle sınırlandırılmış.
- Hikâye, bölüm, sayfa ve telif işlemleri kullanıcı rolü/sahipliğiyle korunuyor.
- Moderasyon, yayıncı başvuruları, telif şikâyetleri ve audit kayıtları admin kontrollerine bağlı.
- `is_admin()` ve ilgili güvenlik tanımlı RPC fonksiyonları `search_path = public` ile tanımlanmış; hassas fonksiyonlarda public yetkileri geri alınıp yalnızca authenticated erişimi veriliyor.
- Next.js `/yonetim` sayfası hem oturum hem admin rolü kontrol ediyor. E2E doğrulamasında normal kullanıcı reddediliyor, admin moderasyon kuyruğunu açabiliyor.

Yayın öncesi Supabase Dashboard'da migration'ların production projesine uygulandığı ve RLS lint sonuçlarının temiz olduğu ayrıca doğrulanmalıdır.

## Vercel/Next.js uyumluluğu

- Next.js App Router kullanılıyor.
- `next build` başarıyla tamamlanıyor.
- Vercel uyumlu `build` ve `start` komutları mevcut.
- Supabase SSR cookie yönetimi server/client ayrımıyla uygulanmış.
- `proxy.ts`, Next.js proxy/middleware akışına uygun şekilde oturum yenileme yapıyor.
- Dosya tabanlı route'lar ve API route'u Vercel'in Next.js çalışma modeliyle uyumlu.
- Production secret'ları Vercel Environment Variables üzerinden verilmelidir; `.env.local` deploy edilmemelidir.

## Ücretli veya harici hizmetler

- Vercel planı, Supabase planı, AI provider kullanımı ve gerçek reklam sağlayıcısı maliyet doğurabilir; bu raporda hiçbir ücretli işlem yapılmadı.
- Gerçek reklam sağlayıcısı henüz entegre değil; mevcut adapter placeholder'dır.
- Merkezi production rate limit için Redis/Upstash veya Vercel KV benzeri harici bir hizmet gerekir; onay olmadan eklenmemelidir.

## Sonuç

Kod tarafında yayın öncesi belirgin bir Vercel uyumsuzluğu görülmedi. En önemli açık kontrol, bu çalışma klasöründe `.git` bulunmadığı için GitHub'a gidecek gerçek commit geçmişinin doğrulanamamış olmasıdır. GitHub push öncesi history secret taraması, Vercel environment değişkenlerinin production/preview/development kapsamlarının ayrılması ve Supabase migration/RLS durumunun canlı projede doğrulanması zorunludur.
