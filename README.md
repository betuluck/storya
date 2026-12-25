# Storya

Storya, hikâyeleri keşfetme ve okuma ile yazar ve yayınevi akışlarını desteklemek üzere geliştirilen web uygulamasıdır.

## Geliştirme ortamı

- Node.js `24.24.0` LTS (`.nvmrc`)
- npm `11.21.3` (Node.js dağıtımına dahildir)
- Next.js `16.5.0`, React `19.3.0`, TypeScript `6.0.2`

Node sürümünü `.nvmrc` dosyasını destekleyen bir sürüm yöneticisiyle seçin veya Node.js `24.24.0` sürümünü kurun. Windows PowerShell örneklerinde, PowerShell betik ilkesi farklılıklarını önlemek için `npm.cmd` kullanılır.

## Kurulum ve çalıştırma

```powershell
npm.cmd ci
npm.cmd run dev
```

Uygulamayı `http://localhost:3000` adresinde açın. Üretim derlemesini yerel olarak doğrulamak için:

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```

E2E doğrulaması için Chromium kurulu bir Windows terminalinde `npm.cmd run test:e2e` çalıştırılır. Son yerel doğrulama 11/11 Playwright testiyle 9,7 saniyede tamamlanmıştır.

Yerel Lighthouse ölçümleri: mobilde Performance 94, Accessibility 100, Best Practices 96, SEO 100; FCP/LCP 0,8 saniye. Desktop seçimi doğrulanması gereken ikinci ölçümde Performance 100, Accessibility 100, Best Practices 96, SEO 100; FCP/LCP 0,2 saniye ölçülmüştür. Bu değerler canlı üretim performansını temsil etmez.

Geliştirme ortamı değişkenleri için `.env.example` dosyasını `.env.local` olarak kopyalayın. Henüz harici servis bağlantısı yapılandırılmadığından örnek değerler boştur. Gerçek sırları `.env.local` veya başka bir `.env*` dosyasında tutun; bu dosyalar Git tarafından yok sayılır.

## Veri modeli

Faz 4 PostgreSQL/Supabase veri modeli Supabase migration ve seed dosyalarında bulunur:

- `supabase/migrations/202612180001_phase4_data_model.sql`
- `supabase/seed.sql`
- `database/QUERY_PATTERNS.md`

Migration'ın Supabase projesinde uygulanabilmesi için Supabase CLI/bağlantısı gereklidir. Seed dosyası varsayılan kategorileri ve yayınevlerini ekler; kimlik doğrulama kullanıcıları Supabase Auth tarafından oluşturulduğundan örnek profil/yorum/kütüphane verisi içermez.

## Örnek veri

`src/lib/sample-data.ts`, arayüz ve sonraki geliştirme fazlarında kullanılabilecek kurgusal örnek hikâye metadata'sı içerir. Gerçek kullanıcı verisi veya kimlik bilgisi içermez.

## Faz 16 teslim paketi

- [D adimi guncel dogrulama notu](D-DOGRULAMA-NOTU.md)

- [Operasyon ve dağıtım rehberi](OPERATIONS.md): değişkenler, migration/yedek/geri alma, güvenlik-performans ve gizlilik dostu loglama.
- [Mimari şema](ARCHITECTURE.md): uygulama, Supabase, moderasyon ve offline sınırları.
- [Tekrarlanabilir demo senaryosu](DEMO-SENARYOSU.md): hazırlık, akış ve başarı ölçütü.
- [Final sunum anlatısı](SUNUM-ANLATISI.md): ürün, güvenlik yaklaşımı ve bilinen sınırlamalar.
- [Final teslim raporu](FINAL-TESLIM.md): son doğrulama sonuçları ve teslim durumu.
