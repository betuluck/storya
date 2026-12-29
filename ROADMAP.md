# Storya — 16 Fazlı Ürün Yol Haritası

Bu belge, Storya makalesindeki gereksinimleri uygulanabilir sıraya koyar. Her fazın ayrıntısı ayrı dosyadadır; fazlar sırasıyla ilerlenir ve her fazın tamamlanma ölçütü karşılanmadan sonraki faza geçilmez.

## Teknoloji tabanı ve sürüm sabitleme

| Alan | Seçim | Sürüm / sabitleme |
|---|---|---|
| JavaScript çalışma ortamı | Node.js | 24.24.0 LTS; `.nvmrc` ve CI ile sabitle |
| Web çatısı | Next.js App Router | 16.5.0; `package-lock.json` ile sabitle |
| UI | React ve React DOM | 19.3.0; aynı sürümde |
| Dil | TypeScript | 6.0.2; `strict: true` |
| Paket yöneticisi | npm | Node 24 ile gelen npm sürümünü `packageManager` alanına tam sürüm yaz |
| Veri/kimlik/dosya | Supabase PostgreSQL, Auth, Storage | Yönetilen servis; SDK `@supabase/supabase-js` ve `@supabase/ssr` sürümleri ilk kurulum PR'ında lockfile'a tam çözülür |
| Çevrimdışı | Web App Manifest, Service Worker, IndexedDB | Tarayıcı standartları; önbellek politikasını faz 12'de uygula |
| Kalite | ESLint, Prettier, Vitest, Testing Library, Playwright | İlk kurulumda kararlı sürümler seçilir, lockfile'a tam yazılır |

Sürümler 15 Aralık 2026 tarihli resmi yayın/destek bilgilerine göre seçilmiştir: [Next.js destek politikası](https://nextjs.org/support-policy), [Next.js yayınları](https://github.com/vercel/next.js/releases), [React sürümleri](https://react.dev/versions), [TypeScript 6.0 notları](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html), [Node.js yayınları](https://nodejs.org/en/about/previous-releases). Tüm doğrudan ve dolaylı npm paketlerinin tam çözümü lockfile'a commit edilir; sürüm yükseltmeleri ayrı PR, değişiklik notu ve uyumluluk kontrolüyle yapılır. Supabase SSR ve RLS yaklaşımı [resmi Auth rehberine](https://supabase.com/docs/guides/auth) dayanır.

## Faz sırası

- [x] **Faz 1: Kapsam, gereksinimler ve kabul ölçütleri** — `fazlar/faz-1.md`; [karar kaydı](./KARAR_KAYDI.md) tamamlandı, Faz 2 öncesi kullanıcı incelemesi bekleniyor.
- [x] **Faz 2: Proje iskeleti ve geliştirme ortamı** — `fazlar/faz-2.md`
- [x] **Faz 3: Tasarım sistemi ve gezinme** — `fazlar/faz-3.md`
- [x] **Faz 4: Veri modeli ve veritabanı** — `fazlar/faz-4.md`
- [x] **Faz 5: Kimlik doğrulama ve hesaplar** — `fazlar/faz-5.md`
- [x] **Faz 6: Rol ve yayınevi doğrulama** — `fazlar/faz-6.md`
- [x] **Faz 7: Hikaye keşfi, arama ve kategoriler** — `fazlar/faz-7.md`
- [x] **Faz 8: Yazar stüdyosu ve içerik editörü** — `fazlar/faz-8.md`
- [x] **Faz 9: Okuma deneyimi ve ilerleme** — `fazlar/faz-9.md`
- [x] **Faz 10: Yayın akışı ve içerik denetim kuyruğu** — `fazlar/faz-10.md`
- [x] **Faz 11: Yayınevi katalog ve telif kayıtları** — `fazlar/faz-11.md`
- [x] **Faz 12: Çevrimdışı okuma ve senkronizasyon** — `fazlar/faz-12.md`
- [x] **Faz 13: Reklam akışı ve ücretsiz kullanım** — `fazlar/faz-13.md`
- [x] **Faz 14: Güvenlik, performans ve erişilebilirlik sertleştirmesi** — `fazlar/faz-14.md`
- [x] **Faz 15: Doğrulama, hata düzeltme ve içerik** — `fazlar/faz-15.md`
- [x] **Faz 16: Dağıtım, izleme ve final sunumu** — `fazlar/faz-16.md`

## Ortak ilkeler

Her fazda güvenlik, performans ve hız, kullanıcı deneyimi (UX), frontend tasarım kalitesi kabul ölçütleriyle gözden geçirilir. Ayrıntılı ve her sohbette uygulanacak kurallar `.cursor/rules/` içindedir. Faz 14 toplu sertleştirme kapısıdır. Her faz ayrı yapay zekâ sohbetinde yürütülebilecek şekilde kendi amaç, görev ve tamamlanma ölçütünü taşır.

## GitHub çalışma düzeni

Kod deposunu GitHub'a yükleyip çalışmayı düzenli biçimde oradan sürdürme adımları ve kanıt checklist'i `GITHUB_GELISTIRME_AKISI.md` içindedir. Bu ZIP yol haritası ve gerekli kuralları içerir; deponun gerçekten GitHub'a yüklendiği ancak repo adresi, commit geçmişi ve PR kayıtlarıyla doğrulanabilir.
