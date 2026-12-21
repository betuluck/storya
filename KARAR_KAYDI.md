# Storya — Faz 1 karar kaydı

**Durum:** Faz 1 tamamlandı; Faz 2'ye geçiş kullanıcı onayını bekliyor  
**Kaynak:** `ROADMAP.md` ve faz-4–faz-15 gereksinimleri. Makale kaynak dosyası bu çalışma klasöründe bulunmadığından aşağıdaki kararlar mevcut yol haritası ve faz belgelerine dayanır.

## 1. Ürün hedefi ve MVP kararı

Storya, okuyucuların hikâyeleri keşfedip okuyabildiği; bireysel yazarların içerik gönderdiği; onaylı yayınevlerinin basılı eser kataloglarını ve telif beyanlarını yönettiği; yöneticilerin yayın ve güvenlik süreçlerini denetlediği bir hikâye platformudur.

**MVP'de olacaklar**

- E-posta/parola hesabı, e-posta doğrulama, profil ve güvenli oturum.
- Hikâye keşfi: başlık/yazar/kategori araması, kategori filtreleme, sıralama ve sayfalama; yalnız yayımlanmış içerik.
- Okuma: sayfa/bölüm gezinmesi, yazı boyutu ve tema, kütüphaneye kaydetme ve okuma ilerlemesi.
- Bireysel yazar stüdyosu: hikâye ve taslak oluşturma/düzenleme, önizleme ve moderasyona gönderme.
- Yayın kararında insan denetimi; durum, gerekçeli ret ve yeniden gönderme akışı. AI denetimi varsa yardımcı sinyaldir, nihai karar değildir.
- Yayınevi başvurusu ve yönetici onayı; onaylı yayınevlerinin kendi eser metadata'sı, kapak dosyası ve telif beyanlarını yönetmesi.
- Sayfa yorumları, uygunsuz içerik/telif bildirimi ve yönetici incelemesi.
- Yetki denetimi sunucu tarafında ve veritabanı RLS ile; yönetici ve yayınevi kararları denetim izinde.
- İçerik sınırları: bölüm başına en fazla 10 sayfa, sayfa başına en fazla 250 kelime.

**MVP dışında**

- Çevrimdışı okuma, PWA ve ilerleme senkronizasyonu.
- Reklam gösterimi ve reklam sağlayıcısı entegrasyonu.
- Otomatik kişiselleştirilmiş öneriler, sosyal takip/mesajlaşma, ücretli üyelik ve ödeme.
- AI'nin otomatik yayın/ret kararı vermesi.
- Yayınevi onayı olmadan kurumsal katalog veya basılı eser kaydı açılması.

## 2. Varsayımlar ve kararlar

1. Bu sürüm web tabanlı, mobil uyumlu MVP'dir; yerel mobil uygulama hedeflenmez.
2. Kayıt olan hesap okuyucu yetkisiyle başlar. Bireysel yazar yetkisi aynı hesapta okuyuculuğu koruyarak etkinleştirilebilir; kullanıcı kendi içeriği dışında yazma yetkisi kazanmaz.
3. Yayınevi yetkisi başvurudan sonra yönetici onayıyla verilir. Bekleyen/reddedilen hesap katalog eseri yayımlayamaz.
4. Yönetici yetkisi herkese açık kayıtla alınamaz; güvenilir operasyonel atama ile verilir ve ayrıcalıklı işlemler kaydedilir.
5. Bir hesap birden çok rol taşıyabilir; yetki, rolün yanı sıra kaynak sahipliği ve yayınevi onay durumuna bağlıdır.
6. Yalnız yayımlanmış içerik herkese açık keşif/okuma kapsamındadır. Taslak ve inceleme içeriği yazarına ve yetkili inceleyicilere sınırlıdır.
7. İlk MVP'de içerik moderasyonu insana aittir. AI sağlayıcısı, reklam sağlayıcısı ve çevrimdışı eşitleme MVP'nin çalışması için önkoşul değildir.
8. MVP ücretsiz kullanım odaklıdır; reklam ve ödeme kararı sonraki fazlarda ayrıca ele alınır.
9. Sayfa kelime sayımı, metindeki Unicode boşluk karakterlerine göre ayrılan boş olmayan parçalarla yapılır; editör ve sunucu aynı kuralı uygular.

## 3. Roller ve izin sınırları

| Rol | İzin verilenler | Açıkça yasaklananlar / sınır |
|---|---|---|
| Okuyucu | Yayımlanmış hikâyeleri keşfetme/okuma; kendi kütüphanesini ve ilerlemesini yönetme; yorum yazma ve bildirim gönderme | Başka kullanıcının kütüphane/ilerleme/profil verisini değiştiremez; taslak ve inceleme içeriğine erişemez |
| Bireysel yazar | Okuyucu izinleri + kendi hikâye/taslak/bölümlerini oluşturma, düzenleme, önizleme ve incelemeye gönderme; kendi inceleme durumunu görme | Başkasının içeriğini düzenleyemez; kendi içeriğini doğrudan yayımlayamaz veya moderasyon kararını değiştiremez |
| Yayınevi | Yayınevi onayı sonrası kendi kuruluşuna ait eser metadata'sı, kapak ve telif beyanı ekleme/düzenleme; kendi katalog ve inceleme durumunu görme | Onay öncesi eser kaydı açamaz; başka yayınevinin kayıtlarına erişemez; onay/ret veya telif şikâyeti kararını veremez |
| Yönetici | Yayınevi başvurularını, içerik kuyruğunu ve bildirimleri inceleme; gerekçeli karar verme; rol/izin ve kayıtlı denetim işlemlerini yürütme | Kullanıcı parolası/oturum sırrına erişemez; denetim izi olmadan ayrıcalıklı işlem yapamaz |

**Yetki uygulama kararı:** Arayüzde eylem gizlemek yetki kontrolü sayılmaz. Her yazma/okuma işlemi sunucu tarafında kullanıcı kimliği, rol, kaynak sahipliği ve gerekiyorsa yayınevi onayını doğrular. Veritabanında varsayılanı kapalı RLS ve en az yetki ilkesi uygulanır; istemciden gelen rol/kurum kimliği tek başına güvenilir kabul edilmez.

## 4. Temel kullanıcı akışları

1. **Okuyucu — keşfet ve oku:** arama/kategori → sonuçları gör veya boş durum → yayımlanmış hikâyeyi aç → sayfaları oku → ilerleme/kütüphane kaydı → kaldığı yerden dön.
2. **Okuyucu — topluluğa katkı:** okuma sayfası → yorum yaz veya uygunsuz içerik/telif bildir → doğrulama ve başarı/hata bildirimi → inceleme durumunu gör (bildirim için).
3. **Bireysel yazar — taslaktan incelemeye:** yazar alanını aç → hikâye/taslak oluştur → bölümlere sayfa ekle → sınır ve doğrulama hatalarını düzelt → önizle/kaydet → incelemeye gönder → durum/gerekçe gör → gerekiyorsa düzeltip yeniden gönder.
4. **Yayınevi — katalog kaydı:** kuruluş başvurusu ve kurumsal e-posta doğrulaması → yönetici kararı → onaylı hesapla eser/künye/kapak/telif beyanı ekle → kendi kayıt durumunu takip et.
5. **Yönetici — incele ve karar ver:** yetkili kuyruğu aç → başvuru/içerik/bildirimi incele → onayla veya gerekçeli ret/işlem → kararı ve aktörü denetim izine kaydet.

Her akışta yükleniyor, boş, hata ve başarı durumu bulunur; hata mesajı kullanıcıya düzeltilebilir sonraki adımı söyler. Moderasyon veya reklam hatası temel okuma/yazma deneyimini sessizce bozmaz.

## 5. Erişilebilirlik, UX ve performans hedefleri

- Hedef: temel akışlarda WCAG 2.2 AA. Klavye ile tüm işlevlere erişim, görünür odak, doğru etiket/başlık yapısı, yeterli kontrast, ekran okuyucu duyuruları ve `prefers-reduced-motion` desteği sağlanır.
- Otomatik erişilebilirlik taramasında temel akışlarda ciddi/kritik ihlal kalmaz; klavye ile manuel kontrol yapılır. Otomatik tarama tek başına WCAG uygunluğu kanıtı sayılmaz.
- Responsive kabul boyutları: 360×800 ve 1280×800; temel akışlarda yatay sayfa kaydırması olmaz. Mobil düzen önce tasarlanır.
- Üretim benzeri mobil ölçümde Core Web Vitals p75 hedefleri: LCP ≤2,5 sn, INP ≤200 ms, CLS ≤0,1.
- 10.000 örnek yayımlanmış hikâye veri kümesinde en az 100 arama/liste isteğiyle ölçülen sunucu yanıtı p95 ≤500 ms; sayfa başına en fazla 20 sonuç. Ölçüm ortamı ve sonuçları kaydedilir.
- Yükleme, boş, hata ve başarı durumları; düşük bağlantı ve form doğrulama durumları her ilgili akışta görünürdür. Kaydedilmemiş taslak için kayıp önleme uyarısı verilir.

## 6. Doğrulanabilir kabul ölçütleri

| ID | Rol / akış | Kabul ölçütü |
|---|---|---|
| A1 | Okuyucu / hesap | Doğrulanmamış veya oturumsuz kullanıcı kişisel kayıtları değiştiremez; kullanıcı yalnız kendi profilini düzenleyebilir. Yetkisiz istek sunucuda reddedilir. |
| A2 | Okuyucu / keşfet | Başlık/yazar/kategori araması, kategori filtresi ve sıralama çalışır; sonuçlar en fazla 20 kayıtlık sayfalanır. Taslak/incelemede olan içerik arama ve doğrudan URL ile görünmez. |
| A3 | Okuyucu / okuma | Yayımlanmış bir hikâyede bölüm/sayfa gezinmesi, yazı boyutu ve tema kontrolleri çalışır; ilerleme ve kütüphane kaydı oturum yenilemesinden sonra aynı kullanıcı için korunur. Başka kullanıcının kayıtlarına erişim reddedilir. |
| A4 | Okuyucu / yorum-bildirim | Yorum doğru hikâye sayfasına bağlanır; uygunsuz içerik/telif bildirimi kuyruğa alınır; boş/geçersiz girdi açıklanır; gönderim kullanıcıya başarı veya kurtarılabilir hata durumu verir. |
| A5 | Bireysel yazar / editör | Yazar kendi taslağını oluşturup düzenleyebilir; başka yazara ait taslağı okuma ve değiştirme istekleri reddedilir. |
| A6 | Bireysel yazar / içerik sınırı | 11. sayfa eklenemez ve Unicode boşluklarına göre sayılan 251. kelime kaydedilemez/gönderilemez; sınır kullanıcıya işlem anında açıklanır. |
| A7 | Bireysel yazar / moderasyon | Gönderim durumu görünür; yazar doğrudan yayımlayamaz. Ret gerekçesi görünür ve düzeltilen içerik yeniden gönderilebilir. |
| A8 | Yayınevi / başvuru-katalog | Onaysız yayınevi katalog kaydı açamaz; onaylı yayınevi yalnız kendi kuruluş kaydını yönetebilir. Başka kuruma ait kaynak kimliğiyle istek reddedilir; kapak yüklemesinde izinli tür ve yapılandırılmış boyut sınırı sunucuda doğrulanır. |
| A9 | Yönetici / karar | İçerik, yayınevi başvurusu ve bildirim kararı yalnız yönetici tarafından verilebilir; aktör, zaman ve karar/gerekçe denetim izine yazılır. |
| A10 | Tüm roller / erişilebilirlik | 360×800 ve 1280×800'de yatay taşma olmaz; temel akışlar klavyeyle tamamlanır; odak görünürdür; form alanlarının erişilebilir adı vardır, hata/başarı durumu ekran okuyucuya duyurulur; otomatik taramada ciddi/kritik ihlal yoktur. |
| A11 | Tüm roller / kalite | Temel ekranlarda yükleniyor, boş, hata ve başarı durumları doğrulanır; performans hedefleri Bölüm 5'teki veri kümesi ve p75 ölçümüyle sınanır. |

## 7. Başlıca riskler ve azaltımlar

| Risk | Azaltım / doğrulama |
|---|---|
| Rol yükseltme veya başka kullanıcının verisine erişim | Sunucu tarafı yetki kontrolü + varsayılan kapalı RLS; rol/sahiplik için negatif erişim testleri |
| Yayınevi kimliği/telif beyanının sahte veya hatalı olması | Kurumsal e-posta ve yönetici onayı; yükleme türü/boyutu kontrolü; karar ve değişiklik denetim izi |
| AI moderasyon hatası veya sağlayıcı kesintisi | AI yalnız yardımcı sinyal; insan kararı; hata/tekrar deneme insan incelemesini veya yayını atlatmaz |
| Okunabilirlik ve erişilebilirlik sorunları | WCAG 2.2 AA hedefi, klavye/ekran okuyucu kontrolleri, kontrast ve mobil testleri |
| Yavaş arama, büyük kapak veya liste yükü | Sayfalama, 20 kayıt sınırı, uygun indeks/görsel boyutlandırma; p95 ve Core Web Vitals ölçümü |
| Fazların genişlemesi ve entegrasyon yükü | MVP dışı özellikleri (offline, reklam, ödeme, öneri) açıkça ertele; faz geçişlerinde kapsamı yeniden onayla |
| Faz 2 teknoloji sürüm uyuşmazlığı | Başlangıçta `faz-2.md` ve `ROADMAP.md` farklı Node sürümleri belirtiyordu. Yol haritası sürüm kaynağı kabul edilerek Faz 2 değerleri Node.js 24.24.0, Next.js 16.5.0, React 19.3.0, TypeScript 6.0.2 ve npm 11.21.3 olarak uzlaştırıldı. TypeScript 6.0.0 npm kayıt defterinde bulunmadığından yayımlanmış 6.0.2 sürümü sabitlendi. |

## 8. Faz 1 kararı ve geçiş kapısı

Bu karar kaydı MVP kapsamını ve her ana gereksinimin rolünü, akışını ve doğrulama ölçütünü tanımlar. Faz 1 çıktısı tamamlanmıştır. Faz 2'ye başlamadan önce kullanıcı incelemesi ve açık onayı alınmalıdır. Makale kaynağı daha sonra sağlanırsa ürün vizyonu ile bu kararlar arasındaki farklar ayrıca incelenir.
