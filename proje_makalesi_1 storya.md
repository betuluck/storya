# Storya — Ücretsiz Hikaye Yazma, Okuma ve Yayıncılık Platformu

## 1. Özet ve Proje Vizyonu

Dijitalleşmenin hızlanmasıyla birlikte okuma ve yazma alışkanlıkları geleneksel basılı materyallerden web ve mobil tabanlı platformlara doğru evrilmiştir. Ancak mevcut dijital platformların bir kısmı içerik kalitesini ve kategori düzenini denetlemekte yetersiz kalırken, diğer bir kısmı amatör yazarlar ile profesyonel yayınevlerini aynı çatı altında güvenilir bir doğrulama mekanizmasıyla buluşturamamaktadır.

**Storya**, bireysel yazarların kendi kurgularını tamamen ücretsiz bir ortamda oluşturup okuyucularla buluşturabildiği, kurumsal yayınevlerinin ise onaylı hesaplar aracılığıyla basılı eserlerini dijital ortama aktarabildiği hibrit bir okuma ve yayıncılık ekosistemidir. Yapay zekâ (AI) tabanlı içerik denetimi, katı sayfa/kelime optimizasyonu, çevrimdışı erişim mimarisi ve dengeli reklam modeliyle Storya; hem okuyucu deneyimini hem de içerik üretim disiplinini üst seviyeye taşımayı hedefler.

## 2. Problem Tanımı

Günümüz dijital hikaye ve kitap platformlarında gözlemlenen temel yapısal sorunlar şu başlıklar altında toplanmaktadır:

1. **İçerik Kalitesi ve Kategori Tutarsızlığı:** Kullanıcı tabanlı platformlarda hikayelerin yanlış kategorilerde paylaşılması, kelime ve sayfa düzeninin olmaması okuyucuların aradıkları içeriğe ulaşmasını zorlaştırmakta ve okuma akışını bozmaktadır.

2. **Kurumsal Doğrulama ve Telif Güvenliği Eksikliği:** Basılı kitapların dijital mecralarda paylaşılması sürecinde yayınevi kimliğinin doğrulanmaması, yetkisiz paylaşımlara ve telif hakkı ihlallerine zemin hazırlamaktadır.

3. **Kesintisiz Okuma Deneyimi Sorunu:** İnternet bağlantısının zayıf olduğu veya hiç bulunmadığı ortamlarda (toplu taşıma, seyahat vb.) kullanıcıların daha önce okumaya başladıkları içeriklere erişememesi platform bağlılığını düşürmektedir.

4. **Yazar-Okuyucu Etkileşiminin Yüzeyselliği:** Uzun bölümlerin en altına sıkıştırılan genel yorumlar, okuyucunun tam olarak hangi sayfada veya sahnede ne hissettiğini yazara doğrudan iletmesini engellemektedir.

5. **Erişim Engelleri:** Birçok platformun temel okuma ve çevrimdışı erişim özelliklerini yüksek abonelik duvarlarının arkasına gizlemesi, özellikle genç okuyucuların ve öğrencilerin içeriklere erişimini kısıtlamaktadır.

## 3. Hedef Kitle Analizi

Storya, tamamen ücretsiz erişim modeliyle üç ana kullanıcı segmentine hitap etmektedir:

* **Bireysel Yazarlar:** Kurgusal veya kurgu dışı hikayelerini belirli bir disiplin içinde bölüm bölüm yayınlamak, kategori sıralamalarında yükselerek geniş kitlelere ulaşmak ve sayfa bazlı okuyucu yorumlarıyla eserlerini geliştirmek isteyen içerik üreticileri.

* **Okuyucular:** Herhangi bir abonelik ücreti ödemeden, kısa ve sindirilebilir sayfa yapısıyla (maksimum 250 kelime/sayfa) günün her anında hikaye okumak isteyen, okuma geçmişini ve kaydettiği eserleri tek ekrandan takip etmeyi seven kullanıcılar.

* **Kurumsal Yayınevleri:** Resmi ve onaylı e-posta adresleri üzerinden kimlik doğrulaması yaparak mevcut basılı kitap kataloğunu dijital okurlarla buluşturmak isteyen yayıncılık kuruluşları.

## 4. Çözüm Mimarisi ve Temel İşleyiş Kuralları

### 4.1. Hesap Yönetimi ve Rol Tabanlı Yetkilendirme

* **Bireysel Kullanıcı Hesapları:** Standart kayıt süreciyle ücretsiz olarak oluşturulur. Bu hesaplar hikaye okuma, kütüphaneye kaydetme, bölüm yazma ve sayfa altı yorum yapma yetkilerine sahiptir.

* **Onaylı Yayınevi Hesapları:** Basılı kitapların platforma yüklenmesi yalnızca kurumsal alan adına sahip, yöneticiler tarafından onaylanmış yayınevi e-posta hesapları aracılığıyla gerçekleştirilir. Bu sayede basılı eserlerin güvenilirliği ve telif bütünlüğü korunur.

### 4.2. Ana Ekran ve Dinamik Kategori Sıralaması

* **Kişiselleştirilmiş Ana Ekran:** Kullanıcı uygulamayı açtığında doğrudan **en son okuduğu hikayeye** kaldığı yerden devam edebilir ve daha önce okuyup **kaydettiği hikayeleri** düzenli bir liste halinde görüntüleyebilir.

* **Kategori Mimarisi ve Sıralama Algoritması:** Her hikaye oluşturulurken tanımlı edebi kategorilerden (Bilim Kurgu, Fantastik, Polisiye, Dram, Tarih vb.) birine atanır. Hikayeler okunma sayısı, etkileşim oranı ve okuma tamamlama istatistiklerine göre kendi kategorilerinin sıralama listesinde konumlanır.

### 4.3. Bölüm, Sayfa Yapısı ve Mikro Etkileşim

* **Yapılandırılmış İçerik Sınırları:** Hikayelerde bölüm sayısı sınırsızdır; ancak okuma ergonomisini korumak amacıyla **her bölüm en fazla 10 sayfa**, **her sayfa ise en fazla 250 kelime** olacak şekilde sınırlandırılmıştır.

* **Sayfa Altı Yorum Sistemi:** Okuyucular bölüm sonunu beklemek zorunda kalmadan her sayfanın altında bulunan yorum alanını kullanarak o sayfaya özel düşüncelerini paylaşabilir ve yazarla doğrudan etkileşim kurabilir.

### 4.4. Yayın Öncesi Yapay Zekâ (AI) Denetim Mekanizması

Yazarlar tarafından oluşturulan yeni bölümler doğrudan yayına alınmaz. Sistem arka planda metni yapay zekâ denetim motorundan geçirir:

* **Kategori Uygunluk Analizi:** Metnin içeriği, teması ve üslubunun yazarın seçtiği kategori ile tutarlı olup olmadığı doğrulanır.

* **Format ve Kelime Sınırı Doğrulaması:** Sayfa başına 250 kelime ve bölüm başına 10 sayfa kurallarına uyulup uyulmadığı denetlenir. Onay alan içerikler yayına açılır.

### 4.5. Çevrimdışı (Offline) Çalışma ve Sürdürülebilir Reklam Modeli

* **Çevrimdışı Önbellekleme:** Kullanıcı internet bağlantısına sahipken okuduğu içerikler yerel cihaz depolamasına (önbelleğe) indirilir. İnternet bağlantısı kesildiğinde kullanıcılar **yalnızca daha önce okumaya başladıkları** ve cihazlarına inmiş olan hikayeleri okuyabilir.

* **Dengeli Reklam Gösterimi:** Uygulamanın tamamen ücretsiz olarak sürdürülebilmesi amacıyla okuma akışı içerisinde her **2-3 sayfada bir 10 saniyelik** kısa reklam gösterimleri uygulanır.

## 5. Beklenen Kazanımlar ve Değer Önerisi

* **Okuma ve Yazma Disiplini:** 10 sayfa / 250 kelime kuralı, yazarları gereksiz uzatmalardan kaçınarak vurucu kurgular üretmeye teşvik ederken okuyuculara da mobil cihazlarda yorulmadan okuma konforu sunar.

* **Yüksek İçerik Güvenilirliği:** Yayın öncesi AI denetimi spam ve yanlış kategorilendirmeyi engellerken, onaylı yayınevi hesapları basılı literatürün dijital ortama güvenli biçimde taşınmasını sağlar.

* **Ücretsiz ve Erişilebilir Yapı:** Herhangi bir abonelik duvarı olmadan tüm kullanıcıların okuma, yazma ve yarım kalan hikayelerine çevrimdışı erişim imkânına sahip olması fırsat eşitliği yaratır.

* **Sürdürülebilir Yazılım Mimarisi:** Rol tabanlı yetkilendirme, yerel veri senkronizasyonu, yapay zekâ içerik analizi ve dengeli reklam modeli bir araya getirilerek modern yazılım mühendisliği standartlarına uygun, sade ve ölçeklenebilir bir uygulama ortaya konur.