# Storya operasyon ve teslim rehberi

Bu belge Faz 16 teslim paketinin üretim, izleme ve geri alma çalışma sözleşmesidir.

## Ortam değişkenleri

| Değişken | Üretim | Not |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | zorunlu | Supabase proje URL'si |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | zorunlu | Yalnızca publishable/anon anahtar; service-role anahtarı tarayıcıya verilmez |
| `AI_PROVIDER_URL` | moderasyon kullanılacaksa zorunlu | Güvenilen sağlayıcı endpoint'i |
| `AI_API_KEY` | moderasyon kullanılacaksa zorunlu | Secret manager içinde tutulur, loglanmaz |
| `AI_MODEL` | önerilir | Sağlayıcı model adı |
| `NEXT_PUBLIC_AD_DURATION_SECONDS` | isteğe bağlı | Reklam slotu süresi |

Üretimde secret'lar CI/CD secret store veya platform secret manager üzerinden verilir. `.env`, `.env.local` ve gerçek anahtarlar commit edilmez. Dağıtım öncesi eksik zorunlu değişkenler fail-fast kontrolüyle durdurulmalıdır.

## Dağıtım akışı

1. Node `.nvmrc` sürümünü ve npm lockfile'ı kullan: `npm.cmd ci`.
2. CI kapıları: `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run build`.
3. Supabase migration durumunu kontrol et; migration'ları sıralı ve yalnızca bir kez uygula.
4. Üretim deploy'unu yap ve `/`, `/kesfet`, `/kategori`, `/oku/demo` için 200 smoke testi çalıştır.
5. `/api/moderation/process` için GET=405, hatalı origin POST=403 beklentilerini doğrula.
6. Yanıt başlıklarında CSP, `nosniff`, `X-Frame-Options`, `Referrer-Policy` ve `Permissions-Policy` değerlerini kontrol et.
7. Chromium kuruluysa `npm.cmd run test:e2e` ile Playwright fonksiyonel ve uç durum testlerini çalıştır; raporu `playwright-report/` altında incele.

## Migration, yedekleme ve geri alma

- Migration öncesi Supabase dashboard/CLI ile veritabanı yedeği ve migration listesinin dışa aktarımı alınır; yedek kimliği ve deploy commit'i release kaydına yazılır.
- Önce staging'de `supabase db push`/eşdeğer migration akışı çalıştırılır; üretimde migration çıktısı saklanır.
- Migration başarısız olursa uygulama trafiği durdurulur, hata ve migration adı kaydedilir, sonraki migration çalıştırılmaz.
- Uygulama geri alması önceki bilinen iyi build'e dönerek yapılır. Şema geri alması için otomatik ters migration varsayılmaz: ilgili migration'a özel, gözden geçirilmiş SQL ile yedekten geri yükleme uygulanır.
- Geri alma sonrası `/`, auth, okuma ve moderasyon smoke testleri yeniden çalıştırılır.

## Güvenlik, performans ve gizlilik kontrolü

- Sunucu tarafında oturum, rol, origin ve Supabase RLS doğrulamaları korunur; istemciden gelen rol/erişim bilgisine güvenilmez.
- Moderasyon endpoint'i method, origin, kimlik, yönetici rolü ve rate limit kontrollerinden geçer. Rate limit'in tek süreç belleğinde olduğu bilinir; çoklu instance için platform/API gateway limiti gerekir.
- Üretimde CSP içindeki `'unsafe-eval'` ve `'unsafe-inline'` değerleri kullanılan Next.js çıktısı ile yeniden gözden geçirilir.
- Büyük kapak/içerik yükleri, gereksiz istemci istekleri ve yavaş sorgular izlenir; canlı Lighthouse/CWV ve sorgu planı henüz bu teslimde ölçülmemiştir.
- Loglarda e-posta, token, API anahtarı, hikâye metni, IP veya tam kullanıcı girdisi tutulmaz. Olay adı, sonuç (`ok`/`error`), HTTP status, süre, route ve varsa Supabase request id gibi düşük hassasiyetli alanlar kullanılabilir.
- Hatalar kullanıcıya genel mesajla gösterilir; sağlayıcı veya veritabanı ayrıntısı yalnızca erişimi kısıtlı sunucu gözlem sistemine gider.

## İzleme ve alarm önerileri

İzlenecek temel sinyaller: HTTP 5xx oranı, p95 yanıt süresi, moderasyon 4xx/5xx oranı, provider timeout oranı, migration/deploy sonucu ve Supabase bağlantı hataları. Alarm eşikleri canlı trafik görüldükten sonra belirlenmelidir; bu repo içinde üçüncü taraf APM bağlantısı yoktur.

## Bilinen sınırlamalar

Gerçek reklam sağlayıcısı, canlı CWV/Lighthouse ölçümü ve canlı sorgu planı bu ortamda yoktur. E2E test koşucusu Chromium kurulu Windows terminalinde `npm.cmd run test:e2e` ile çalıştırılmış ve 11/11 başarılı olmuştur. Teslim doğrulaması CI komutları, HTTP smoke testleri, Playwright senaryoları ve manuel demo akışından oluşur.
