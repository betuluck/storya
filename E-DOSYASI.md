# Storya — E/F Teslim ve Değerlendirme Formu

Bu belge, ekran görüntüsündeki teslim kontrol tablosunun Storya projesine uyarlanmış hâlidir.

| Kod | Aşama ve değerlendirme kriterleri | Durum | Danışman imza / onay |
| --- | --- | --- | --- |
| E | Sistem hatasız bir şekilde sunucuya yüklenmeye hazır hâle gelmiş mi?  
Üretim build hataları giderilmiş, `.env` ayarları tamamlanmış ve veritabanı geçişleri sorunsuz mu? | ☐ Evet  
☐ Hayır  
**Mevcut kanıt:** `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` ve `npm audit` kontrolleri başarılıdır. Supabase migration dosyaları ve üretim değişkenleri belgelenmiştir. |  |
| F | Proje sunucuya yüklenmiş ve çalıştırılmış mı?  
Canlı sunucuda SSL aktif, alan adı yönlendirilmiş ve sistem tüm fonksiyonlarıyla erişilebilir durumda mı? | ☐ Evet  
☒ Hayır / Bekliyor  
**Not:** Storya’nın canlı domain, SSL ve uzak sunucu smoke test doğrulaması bu teslim kapsamında tamamlanmamıştır. |  |

## Öğrenci beyanı ve imzası

Yukarıda belirtilen aşamaların Storya projesi kapsamında özgün olarak geliştirildiğini ve belirtilen doğrulama sonuçlarının proje kayıtlarıyla uyumlu olduğunu beyan ederim.

**Ad Soyad / İmza:** ____________________________________

## Danışman öğretim elemanı nihai onayı

Proje dosyası ve mevcut doğrulama kayıtları incelenmiştir. Canlıya alma ve F maddesinin tamamlanması, danışman onayına bırakılmıştır.

**Öğr. Gör. Celal DEMİR / İmza:** _________________________

## İlgili kanıt dosyaları

- `FINAL-TESLIM.md` — teslim özeti ve son doğrulama sonuçları
- `D-DOGRULAMA-NOTU.md` — güncel D adımı doğrulama notu
- `OPERATIONS.md` — üretim değişkenleri, dağıtım, migration ve geri alma prosedürü
- `README.md` — kurulum ve çalıştırma yönergeleri
- `.github/workflows/ci.yml` — CI doğrulama akışı
