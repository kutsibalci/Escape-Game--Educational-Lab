# Hocanın sürümü ile Last Pulse 1.1.0 karşılaştırması

Soldaki görüntüler ana depodaki oyunun bugünkü hali (`erselaktas/Escape-Game--Educational-Lab`, `main`, v0.4). Sağdakiler bu depodaki 1.1.0 sürümü. İki sürüm de aynı bilgisayarda, aynı pencere boyutunda (1600×900) ve sıfır kayıtla açıldı; ekranlar aynı adımlarla çekildi.

## 1. Ana menü

![Ana menü karşılaştırması](karsilastirma/1-ana-menu.jpg)

- Sağ üstte **BAŞARIMLAR 0/26** düğmesi var.
- Zorluk seçiminde dördüncü seviye **KABUS** var. Bölüm 4 bitince açılıyor.
- Bölüm satırında kazanılan **yıldızlar** (0–3) ve toplam yıldız gösteriliyor.
- **Günlük meydan okuma** kartı eklendi. Her gün herkes için aynı harita ve 2 değiştirici var.
- Alt satırda **HAKKINDA** bağlantısı ve sürüm numarası **v1.1.0** var (eskisi v0.4).

## 2. Ayarlar

![Ayarlar karşılaştırması](karsilastirma/2-ayarlar.jpg)

Eski sürümde 6 ayar vardı: ses, müzik, zorluk, grafik, kamera ve motor sesi. Yeni sürümde bunlara şunlar eklendi:

- **Dil:** Türkçe / English.
- **İlk oyun öğreticisini** yeniden gösterme.
- **FPS göstergesi.**
- **Kayıt dosyası:** ilerlemeyi dışa aktarma ve başka bilgisayarda içe aktarma.
- **Erişilebilirlik:** ekran sarsıntısı, hareketi azaltma, arayüz boyutu (%100–130), renk körü modu ve dokunmatik kontroller.

## 3. Oyun içi

![Oyun içi karşılaştırması](karsilastirma/3-oyun-ici.jpg)

- İlk seferde sağda **öğretici kartı** çıkıyor (6 adım, atlanabilir).
- Sağ üstte her seferde rastgele seçilen 2 **yan görev** var.
- Görüntüde görünmeyen farklar da var. Sürüşteki en kötü kare 72–119 ms'den yaklaşık 21 ms'ye indi. Yeni bölgeye girerken yaşanan takılmalar da kalktı.

## 4. Duraklatma

![Duraklatma karşılaştırması](karsilastirma/4-duraklatma.jpg)

- **Bu sefer** kutusu eklendi: süre, mesafe, devrilen zombi ve kurtarılan kişi sayısı.
- Zorluk seçiminde **KABUS** de var.

## Yalnızca yeni sürümde olan ekranlar

### Başarımlar

26 başarım, ilerleme çubukları, telsiz arşivi ve ömür boyu istatistikler.

![Başarımlar paneli](karsilastirma/5-basarimlar.jpg)

### Hakkında

Sürüm, proje, katkıda bulunanlar ve teknoloji bilgisi. Oyun bir kez bitince buradan final sahnesi yeniden izlenebiliyor.

![Hakkında paneli](karsilastirma/6-hakkinda.jpg)

### Yükleme ekranı

Yükleme sırasında 18 ipucundan biri gösteriliyor. Shader'lar bu ekranda önceden derlendiği için oyun takılmadan başlıyor.

![Yükleme ekranı](karsilastirma/7-yukleme-ekrani.jpg)

### Tam İngilizce

Oyuncunun gördüğü bütün metinlerin İngilizcesi var. Dil, oyun yeniden başlatılmadan anında değişiyor.

![İngilizce ana menü](karsilastirma/8-ingilizce.jpg)

### Bölüm 4 · Karlı Geçit

Yeni bölüm: kar yağışı, karlı zemin, buzda kayan araç ve Kar Bıçağı yükseltmesi.

![Bölüm 4](karsilastirma/9-bolum-4-karli-gecit.jpg)

### Sürü uyarısı

Sürü bölüm başında oyuncu yola çıkana kadar bekliyor (en fazla 10 saniye). Yaklaştığında ekranda uyarı çıkıyor.

![Sürü uyarısı](karsilastirma/10-suru-uyarisi.jpg)

## Ekranda görünmeyen farklar

- **Hata düzeltmeleri:**
  - Zorluk ayarı artık gerçekten uygulanıyor.
  - Sinematik düğmeleri çalışıyor.
  - Ölüm mesajı ölüm sebebine göre değişiyor.
  - Tuş ve mini harita hataları giderildi.
- **Kayıt güvenliği:** bozuk ya da daha yeni bir sürümden gelen kayıt silinmeden önce yedekleniyor.
- **Gamepad desteği** (Xbox düzeni, titreşim) var.
- **Final:** oyun bitince final sahnesi ve jenerik oynuyor.
- **Telsiz kayıtları:** bölümlere saklanmış 8 kayıt var; bulunanlar arşive ekleniyor.
- **Masaüstü sürümü:** Windows masaüstü sürümü güvenli hale getirildi. Geliştirici araçları kapalı, dış bağlantılar tarayıcıda açılıyor.
- **Testler:** 39 otomatik test var ve her push'ta GitHub Actions ile çalışıyor.

Ayrıntılı liste için [CHANGELOG.md](../CHANGELOG.md) dosyasına bakabilirsiniz.
