# Tekrarlanabilir demo senaryosu

## Hazırlık

1. `.env.local` değerlerini `.env.example` üzerinden doldur.
2. `npm.cmd ci` ve `npm.cmd run dev` çalıştır.
3. Tarayıcıda `http://localhost:3000` aç.

## Akış

1. Ana sayfadan keşfet ekranına geç; kategori ve arama ile örnek hikâyeyi bul.
2. Hikâyeyi aç; bölüm/sayfa ilerlet, okuma durumunu ve responsive görünümü göster.
3. Auth ekranını aç; oturum yokken korumalı kütüphane/studio davranışını göster.
4. Studio ekranında başlık, kategori, hak beyanı ve bölüm formunu göster; boş/hatalı durumları kontrol et.
5. Yönetim ekranında moderasyon sınırlarını göster. Gerçek provider yoksa sağlayıcı yokluğu güvenli genel hata olarak sunulur.
6. Tarayıcıyı çevrimdışı moda al; service worker ve offline durum göstergesini göster.

## Başarı ölçütü

Demo, gerçek secret veya kişisel veri kullanmadan aynı adımlarla tekrarlanır; kritik sayfalar açılır, korumalı akışlar erişimi sınırlar ve hata durumları kullanıcıya güvenli mesaj verir.
