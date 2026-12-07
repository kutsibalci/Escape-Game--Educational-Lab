# Yol haritası

Başlangıç noktası: ana deponun `6c34f47` commit'i (Electron sarmalayıcısı eklenen sürüm).
Bulgular 2026-12-06'da oyun oynanarak, ölçülerek ve kod incelenerek çıkarıldı.
Her maddede dosya ve satır, o tarihteki koda göredir.

## Başlangıç ölçümleri (1280×800, orta grafik)

| Ölçüm | Değer | Not |
|---|---|---|
| Çizim çağrısı / kare | menüde ~1680, sürüşte 370–1145 | "Düşük" grafik ayarı bu sayıyı azaltmıyor |
| Üçgen / kare | 50 bin – 200 bin | |
| Render süresi / kare | ortanca 10–15 ms | 60 FPS sınırı 16,6 ms |
| En kötü kare | 158 ms | yeni bölgeye girerken takılma |
| JS belleği | ~60 MB (temizlikten sonra) | 5 yeniden başlatmada sızıntı yok |
| Ana JS paketi | 885 kB (gzip 241 kB) | Vite 500 kB uyarısı veriyor |

Her performans değişikliğinden sonra bu tablo yeniden ölçülecek.

---

## Faz 0 · Hazırlık
- [x] Fork'un `main`'i ana deponun son haline eşitlendi.
- [x] Eski dallar arşiv etiketiyle kaldırıldı (`arsiv/yaya-hareket`, `arsiv/menu-entegrasyon`).
- [x] README ve bu yol haritası.
- [ ] Ekip ve görev dağılımı (aşağıdaki tabloya yazılacak).

## Faz 1 · Kırık şeyler
- [ ] **Zorluk ayarı çalışmıyor.** Çarpanlar yalnızca o anki araç ve oyuncuya yazılıyor (`main.js:1723-1730`). Her seferde yeni araç ve oyuncu kurulunca 1.0'a dönüyor (`main.js:3362`, `3375`, `3530`). `config.js:26-37` içindeki `zombieSpeedMult`, `hordeSpeedMult`, `zombieDensityMult`, `hullMult` ve diğerleri hiç okunmuyor.
- [ ] **"Sinematik" (menü) ve "Giriş Sinematiği" (duraklatma) butonları bağlantısız.** `eb68ef7` commit'inde dinleyicileri silinmiş. `playTitleCinematic()` ve `replayIntro()` ölü kod.
- [ ] **Giriş sineması her Bölüm 1 girişinde tekrar oynuyor** (üsten veya garajdan dönüşte). `_hasPlayedIntroThisSession` atanıyor ama hiç okunmuyor (`main.js:1987-1988`).
- [ ] **Ölüm mesajı yanlış.** Araç sürüde parçalanınca oyuncu otomatik dışarı düşüyor ve "yaya mücadele sırasında" yazıyor.
- [ ] **Enter tuşu iki kez tetikleniyor.** Başlıkta odaktaki butonla birlikte çalışıyor (`main.js:746`). Intro, yetenek ekranının altında donup kalabiliyor.
- [ ] **Yetenek tuşu çakışması.** Yeteneğe G, V veya B atanınca ateş çemberi, kokpit ve telsiz tuşları çalışmıyor (`skillLoadout.js` `ALLOWED_KEYS`, `main.js:841-859`).
- [ ] **Mini harita değişken çakışması.** Döngü değişkeni `h`, canvas yüksekliğini gölgeliyor; sınır kontrolü bozuk (`minimap.js:386-389`).
- [ ] **"Kaydı sıfırla" ekrandaki ayarları sıfırlamıyor** (`main.js:2872`).
- [ ] **Bölüm ödülü her bitirişte tekrar veriliyor** (`saveManager.js:301-309`).
- [ ] **Basılı tutulan tuşlarda tekrar koruması yok.** P ve ESC basılı tutulunca oyun hızla durup devam ediyor (`main.js:834`, `822`, `850`, `804`).
- [ ] **Yanlış ipuçları.** Yayayken "[F] veya [V] ile çevir" diyor ama V çalışmıyor (`main.js:3658`, `3682`). Duraklatma düğmesi "BAŞLAT" yazıyor, "DEVAM" olmalı (`main.js:2172`).

## Faz 2 · Performans
Hedef: çizim çağrısını 300'ün altına indirmek, takılmaları yok etmek, zayıf dizüstülerde 60 FPS.
- [ ] **Ağaçlar tek tek çiziliyor.** Yaklaşık 1000 ağacın her biri ayrı mesh (`worldBuilder.js:694-741`, `props.js:292`). Bunlar tür ve bölge başına `InstancedMesh`'e çevrilecek.
- [ ] **Zombi başına 36 ayrı parça var** (`characterMeshes.js:1218+`). Sabit parçalar birleştirilecek, ortak geometriler önbelleğe alınacak.
- [ ] **Sabit nesnelerin matrisi her karede hesaplanıyor.** Projede `matrixAutoUpdate = false` hiç yok. Uzaktaki zombiler sahneden çıkarılacak.
- [ ] **Araç ışıkları gündüz de shader'da.** Far ve el feneri ışıkları (`vehicle.js:1243`, `player.js:183`, `190`) ışık sayısını değiştiriyor; araca binip inince shader yeniden derleniyor ve oyun takılıyor.
- [ ] **Gölge ayarı.** 234 nesne gölge düşürüyor ve gölge haritası her karede yeniden çiziliyor. Küçük nesnelerde gölge kapatılacak, güncelleme seyreltilecek.
- [ ] **HUD her karede DOM'a yazıyor** (`main.js:6850-7031`). Sadece değer değişince yazılacak.
- [ ] **Zombi yapay zekâsı her karede ~1000 engeli tarıyor** (`zombie.js:32`, `600`). Yerine ızgara tabanlı arama (spatial hash) gelecek.
- [ ] **Her karede yeni nesne ve closure üretiliyor** (`main.js:7379-7801`). Çöp toplayıcıyı yoruyor.
- [ ] **İki ayrı lastik izi sistemi var** (`particles.js`, `tireTracks.js`). Biri kaldırılacak.
- [ ] **Dere animasyonu CPU'da** (`worldBuilder.js:1378-1384`). Shader'a taşınacak.
- [ ] **"Düşük" grafik ayarı yetersiz.** Çizim mesafesini ve yoğunluğu da düşürecek hale getirilecek. Ayarlara FPS göstergesi eklenecek.
- [ ] **Ana JS paketi tek parça.** three.js ayrı bir pakete bölünecek.

## Faz 3 · Oynanış ve denge
- [ ] **Başlangıçta güvenli süre.** Şu an hiçbir şey yapmayan oyuncu 17 saniyede ölüyor: 7. saniyede araç hasar alıyor, 14'te bozuluyor.
- [ ] **Sürü uyarısı.** Sürü yaklaşınca ekran kenarında ve seste uyarı.
- [ ] **Kontrol noktası tutarlılığı.**
  - Kurtarılan NPC'ler ve toplanan eşyalar geri dönmüyor.
  - "Ganimet kaybedildi" mesajı, ganimet geri verilmesine rağmen çıkıyor.
  - Toplam sefer sayısı iki kez artıyor (`main.js:3509+`, `saveManager.js:291`).
- [ ] **Üs ve kulübede duraklatma/menü yok.** ESC hiçbir şey yapmıyor.
- [ ] **Bozuk kayıt sessizce siliniyor.** Yedek alınacak, sürüm göçü eklenecek (`saveManager.js:170`).

## Faz 4 · Yeni özellikler (ekiple seçilecek)
- [ ] İlk oyun için kısa öğretici
- [ ] Gamepad desteği
- [ ] Başarımlar ve istatistik ekranı
- [ ] …

## Faz 5 · Teslim
- [ ] **Electron:**
  - Paketli sürümde DevTools (F12) ve LAB bağlantısı kapatılacak.
  - `will-navigate` koruması eklenecek.
  - `electron:dev` komutu Windows'ta da çalışacak (`cross-env`).
- [ ] Son ölçüm tablosu (Faz 2 öncesi ve sonrası).
- [ ] Sürüm etiketi (`v1.0`), GitHub Release ve hocaya gönderilecek link.

---

## Ekip ve görev dağılımı

| Faz | Sorumlu | Dal |
|---|---|---|
| Faz 1 | | `faz-1-hatalar` |
| Faz 2 | | `faz-2-performans` |
| Faz 3 | | `faz-3-oynanis` |
| Faz 4 | | `faz-4-ozellikler` |
| Faz 5 | | `faz-5-teslim` |
