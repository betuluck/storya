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

- [x] **Faz 1: Kapsam, gereksinimler ve kabul ölçütleri** — `faz-1.md`; [karar kaydı](./KARAR_KAYDI.md) tamamlandı, Faz 2 öncesi kullanıcı incelemesi bekleniyor.
- [ ] **Faz 2: Proje iskeleti ve geliştirme ortamı** — `faz-2.md`
- [ ] **Faz 3: Tasarım sistemi ve gezinme** — `faz-3.md`
- [ ] **Faz 4: Veri modeli ve veritabanı** — `faz-4.md`
- [ ] **Faz 5: Kimlik doğrulama ve hesaplar** — `faz-5.md`
- [ ] **Faz 6: Rol ve yayınevi doğrulama** — `faz-6.md`
- [ ] **Faz 7: Hikaye keşfi, arama ve kategoriler** — `faz-7.md`
- [ ] **Faz 8: Yazar stüdyosu ve içerik editörü** — `faz-8.md`
- [ ] **Faz 9: Okuma deneyimi ve ilerleme** — `faz-9.md`
- [ ] **Faz 10: Yayın akışı ve içerik denetim kuyruğu** — `faz-10.md`
- [ ] **Faz 11: Yayınevi katalog ve telif kayıtları** — `faz-11.md`
- [ ] **Faz 12: Çevrimdışı okuma ve senkronizasyon** — `faz-12.md`
- [ ] **Faz 13: Reklam akışı ve ücretsiz kullanım** — `faz-13.md`
- [ ] **Faz 14: Güvenlik, performans ve erişilebilirlik sertleştirmesi** — `faz-14.md`
- [ ] **Faz 15: Doğrulama, hata düzeltme ve içerik** — `faz-15.md`
- [ ] **Faz 16: Dağıtım, izleme ve final sunumu** — `faz-16.md`

## Ortak ilkeler

Her fazda güvenlik, performans ve hız, kullanıcı deneyimi (UX), frontend tasarım kalitesi kabul ölçütleriyle gözden geçirilir. Ayrıntılı ve her sohbette uygulanacak kurallar `.cursor/rules/` içindedir. Faz 14 toplu sertleştirme kapısıdır. Her faz ayrı yapay zekâ sohbetinde yürütülebilecek şekilde kendi amaç, görev ve tamamlanma ölçütünü taşır.

## GitHub çalışma düzeni

Kod deposunu GitHub'a yükleyip çalışmayı düzenli biçimde oradan sürdürme adımları ve kanıt checklist'i `GITHUB_GELISTIRME_AKISI.md` içindedir. Bu ZIP yol haritası ve gerekli kuralları içerir; deponun gerçekten GitHub'a yüklendiği ancak repo adresi, commit geçmişi ve PR kayıtlarıyla doğrulanabilir.
