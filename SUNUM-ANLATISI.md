# Final sunum anlatısı

Storya, hikâye keşfi ve okuma deneyimini yazar/yayınevi akışlarıyla birleştiren bir web uygulamasıdır. Kullanıcı keşfeder, okur ve kütüphanesini yönetir; üretici içerik yükler; yönetici moderasyon ve yayın akışını kontrol eder.

Teknik omurga Next.js App Router, Supabase Auth/PostgreSQL/RLS ve kontrollü moderasyon endpoint'idir. Güvenlik yaklaşımı istemciye güvenmemek, sunucuda rol/origin doğrulamak ve veritabanında RLS sınırlarını korumaktır. Faz 15 CI ve HTTP kontrolleriyle derleme ve temel akışlar doğrulanmıştır.

Teslimin sınırları da nettir: rate limit tek süreç belleğindedir; canlı reklam, CWV/Lighthouse, sorgu planı ve E2E altyapısı henüz bağlı değildir. Bu nedenle sonraki operasyonel yatırım çoklu-instance rate limit, APM ve E2E testleridir.
