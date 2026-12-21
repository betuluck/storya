# Reklam sağlayıcısı ve veri ilkeleri

Faz 13, `AdAdapter` sınırı üzerinden sağlayıcı bağımsızdır. Şu an dış ağ çağrısı yapmayan `houseAdAdapter` kullanılır; gerçek sağlayıcı seçildiğinde yalnızca bu adaptör değişir.

## Sınırlar

- Reklam isteği yalnızca `placement`, hikâye kimliği ve sayfa numarasını taşır.
- İçerik metni, yorumlar, e-posta, oturum sırrı ve hassas kullanıcı verisi sağlayıcıya gönderilmez.
- Sağlayıcı yapılandırması sunucu tarafında doğrulanmalı; istemciye yalnızca izin verilen, herkese açık yapılandırma aktarılmalıdır.
- Reklam hatası `failed` olayıyla ölçülür ancak okuma durmaz.

## UX ve ölçüm

Okuma ekranında her 2 sayfada bir, son sayfa hariç, 10 saniyelik bir slot gösterilir. Süre `NEXT_PUBLIC_AD_DURATION_SECONDS` ile 1–30 saniye aralığında yapılandırılabilir. `requested`, `loaded`, `failed` ve `completed` olayları `storya:ad:*` CustomEvent olarak yayınlanır; analitik hedefi belirlendiğinde bu sınırdan güvenli biçimde taşınmalıdır.
