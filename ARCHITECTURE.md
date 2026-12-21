# Storya mimarisi

```mermaid
flowchart TD
  U[Kullanıcı tarayıcısı] --> N[Next.js 16 App Router]
  N --> P[proxy.ts: oturum cookie/proxy]
  N --> R[Server ve Client sayfaları]
  R --> S[Supabase SSR client]
  S --> D[(PostgreSQL + RLS)]
  R --> SW[Service worker / offline okuma]
  N --> M[/api/moderation/process]
  M --> A[AI sağlayıcısı]
  M --> D
  D --> C[Migration + seed]
```

## Sınırlar

- Tarayıcı yalnızca publishable Supabase anahtarı kullanır; yetki ve veri sınırı veritabanı RLS'i ve sunucu kontrolleriyle uygulanır.
- Moderasyon isteği aynı-origin, kimlik ve yönetici rolü kontrollerinden sonra AI sağlayıcısına gider.
- Örnek hikâyeler `src/lib/sample-data.ts` içindedir; gerçek kullanıcı verisi değildir.
- Supabase migration'ları `supabase/migrations/` altında sıralıdır. Seed yalnızca varsayılan katalog verisini ekler.
