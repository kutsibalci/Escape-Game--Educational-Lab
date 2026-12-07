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
- [x] **Zorluk ayarı çalışmıyor.** Çarpanlar yalnızca o anki araç ve oyuncuya yazılıyor (`main.js:1723-1730`). Her seferde yeni araç ve oyuncu kurulunca 1.0'a dönüyor (`main.js:3362`, `3375`, `3530`). `config.js:26-37` içindeki `zombieSpeedMult`, `hordeSpeedMult`, `zombieDensityMult`, `hullMult` ve diğerleri hiç okunmuyor.
- [x] **"Sinematik" (menü) ve "Giriş Sinematiği" (duraklatma) butonları bağlantısız.** `eb68ef7` commit'inde dinleyicileri silinmiş. `playTitleCinematic()` ve `replayIntro()` ölü kod.
- [x] **Giriş sineması her Bölüm 1 girişinde tekrar oynuyor** (üsten veya garajdan dönüşte). `_hasPlayedIntroThisSession` atanıyor ama hiç okunmuyor (`main.js:1987-1988`).
- [x] **Ölüm mesajı yanlış.** Araç sürüde parçalanınca oyuncu otomatik dışarı düşüyor ve "yaya mücadele sırasında" yazıyor.
- [x] **Enter tuşu iki kez tetikleniyor.** Başlıkta odaktaki butonla birlikte çalışıyor (`main.js:746`). Intro, yetenek ekranının altında donup kalabiliyor.
- [x] **Yetenek tuşu çakışması.** Yeteneğe G, V veya B atanınca ateş çemberi, kokpit ve telsiz tuşları çalışmıyor (`skillLoadout.js` `ALLOWED_KEYS`, `main.js:841-859`).
- [x] **Mini harita değişken çakışması.** Döngü değişkeni `h`, canvas yüksekliğini gölgeliyor; sınır kontrolü bozuk (`minimap.js:386-389`).
- [x] **"Kaydı sıfırla" ekrandaki ayarları sıfırlamıyor** (`main.js:2872`).
- [x] **Bölüm ödülü her bitirişte tekrar veriliyor** (`saveManager.js:301-309`).
- [x] **Basılı tutulan tuşlarda tekrar koruması yok.** P ve ESC basılı tutulunca oyun hızla durup devam ediyor (`main.js:834`, `822`, `850`, `804`).
- [x] **Yanlış ipuçları.** Yayayken "[F] veya [V] ile çevir" diyor ama V çalışmıyor (`main.js:3658`, `3682`). Duraklatma düğmesi "BAŞLAT" yazıyor, "DEVAM" olmalı (`main.js:2172`).

## Faz 2 · Performans
Hedef: çizim çağrısını 300'ün altına indirmek, takılmaları yok etmek, zayıf dizüstülerde 60 FPS.
- [x] **Ağaçlar tek tek çiziliyor.** Yaklaşık 1000 ağacın her biri ayrı mesh (`worldBuilder.js:694-741`, `props.js:292`). Bunlar tür ve bölge başına `InstancedMesh`'e çevrilecek.
- [x] **Zombi başına 36 ayrı parça var** (`characterMeshes.js:1218+`). Sabit parçalar birleştirilecek, ortak geometriler önbelleğe alınacak.
- [x] **Sabit nesnelerin matrisi her karede hesaplanıyor.** Projede `matrixAutoUpdate = false` hiç yok. Uzaktaki zombiler sahneden çıkarılacak.
- [x] **Araç ışıkları gündüz de shader'da.** Far ve el feneri ışıkları (`vehicle.js:1243`, `player.js:183`, `190`) ışık sayısını değiştiriyor; araca binip inince shader yeniden derleniyor ve oyun takılıyor.
- [x] **Gölge ayarı.** 234 nesne gölge düşürüyor ve gölge haritası her karede yeniden çiziliyor. Küçük nesnelerde gölge kapatılacak, güncelleme seyreltilecek.
- [x] **HUD her karede DOM'a yazıyor** (`main.js:6850-7031`). Sadece değer değişince yazılacak.
- [x] **Zombi yapay zekâsı her karede ~1000 engeli tarıyor** (`zombie.js:32`, `600`). Yerine ızgara tabanlı arama (spatial hash) gelecek.
- [x] **Her karede yeni nesne ve closure üretiliyor** (`main.js:7379-7801`). Çöp toplayıcıyı yoruyor.
- [x] **İki ayrı lastik izi sistemi var** (`particles.js`, `tireTracks.js`). Biri kaldırılacak.
- [x] **Dere animasyonu CPU'da** (`worldBuilder.js:1378-1384`). Shader'a taşınacak.
- [x] **"Düşük" grafik ayarı yetersiz.** Çizim mesafesini ve yoğunluğu da düşürecek hale getirilecek. Ayarlara FPS göstergesi eklenecek.
- [x] **Ana JS paketi tek parça.** three.js ayrı bir pakete bölünecek.

## Faz 3 · Oynanış ve denge
- [x] **Başlangıçta güvenli süre.** Şu an hiçbir şey yapmayan oyuncu 17 saniyede ölüyor: 7. saniyede araç hasar alıyor, 14'te bozuluyor.
- [x] **Sürü uyarısı.** Sürü yaklaşınca ekran kenarında ve seste uyarı.
- [x] **Kontrol noktası tutarlılığı.**
  - Kurtarılan NPC'ler ve toplanan eşyalar geri dönmüyor.
  - "Ganimet kaybedildi" mesajı, ganimet geri verilmesine rağmen çıkıyor.
  - Toplam sefer sayısı iki kez artıyor (`main.js:3509+`, `saveManager.js:291`).
- [x] **Üs ve kulübede duraklatma/menü yok.** ESC hiçbir şey yapmıyor.
- [x] **Bozuk kayıt sessizce siliniyor.** Yedek alınacak, sürüm göçü eklenecek (`saveManager.js:170`).

## Faz 4 · Yeni özellikler
- [x] 4.1 Dil altyapısı (#6)
- [x] 4.2 Erişilebilirlik ayarları (#7)
- [x] 4.3 İlk oyun öğreticisi (#8)
- [x] 4.4 Başarımlar ve istatistik ekranı (#9)
- [x] 4.5 Gamepad desteği (#10)
- [x] 4.6 Günlük meydan okuma (#11)
- [x] 4.7 Bölüm 4 — Karlı Geçit (#12)
- [x] 4.8 Dokunmatik kontroller (#13)
- [x] 4.9 Tam İngilizce (#14)
- [x] 4.10 Sağlamlık ve tam test geçişi (#15)
- [x] 4.11 Oyun hissi: yıldızlar, geçişler, çarpma geri bildirimi, sesler (#16)
- [x] 4.12 Menü ve arayüz: ilerleme, bölüm kartları, ipuçları, Hakkında (#17)
- [x] 4.13 Derinlik: yan görevler, yıldız boyaları, yeni başarımlar (#18)

## Faz 5 · Teslim
- [x] **Electron:**
  - Paketli sürümde DevTools (F12) ve LAB bağlantısı kapatıldı.
  - `will-navigate` koruması eklendi.
  - `electron:dev` komutu Windows'ta da çalışıyor (`--dev-url=` argümanı; ek bağımlılık yok).
- [x] Son ölçüm tablosu (aşağıda).
- [x] Sürüm 1.0.0 ve Windows paketi. GitHub Release taslak olarak hazırlandı; yayınlamak ve hocaya link göndermek ekibe kalıyor.

## Faz 6 · Cila ve içerik (1.1.0)
- [x] 6.1 Birim testleri (`npm test`), CI iş akışı, beklenmeyen hata ekranı (#20)
- [x] 6.2 FPS göstergesi, kayıt dosyası dışa/içe aktarma, ilk açılışta sistem dili (#21)
- [x] 6.3 Sonuç ekranında rekor rozetleri ve yenilgi ipucu (#22)
- [x] 6.4 Final sahnesi, jenerik ve KABUS zorluğu (#23)
- [x] 6.5 Telsiz kayıtları ve telsiz arşivi (#24)
- [x] 6.6 Telsiz sinyali ve performans önerisi (#25)
- [x] 6.7 Sürüm 1.1.0, belgeler ve Windows paketi (#26)

### Sonraki fikirler (yapılmadı)
- Gerçek telefon ve gamepad ile test; macOS paketi.
- En iyi seferin "hayalet" aracıyla yarışma.
- Yeni bölümler (ör. gece şehir, baraj) ve yeni araç modelleri.
- Kare hızına göre grafik kalitesini kendiliğinden ayarlama.

### Son ölçümler

Faz 2 öncesi ve sonrası (Bölüm 1, 25 sn sürüş, normal zorluk, orta grafik; `__lpBench`, PR #4):

| Ölçüm | Önce | Sonra |
|---|---|---|
| Başlangıç çizim çağrısı | ~420 | 332 |
| Sürüş en fazla çizim çağrısı | ~1850 | ~1400 |
| Sürüş render süresi (ortanca) | ~9 ms | ~6,4 ms |
| Sürüş en kötü kare | 72–119 ms | ~21 ms |
| Kare başına HUD DOM yazımı | 26 | ~1 |

Faz 4.10 tam test geçişi (aynı bölüm art arda 5 kez yeniden başlatıldı):
- Geometri ~1500, doku 5, shader programı 36 sabit kaldı; sızıntı yok.
- Orta ve düşük grafikte kare hızı ekranın sınırında (~144 FPS).

---

## Ekip ve görev dağılımı

| Faz | Sorumlu | Dal |
|---|---|---|
| Faz 1 | | `faz-1-hatalar` |
| Faz 2 | | `faz-2-performans` |
| Faz 3 | | `faz-3-oynanis` |
| Faz 4 | | `faz-4-ozellikler` |
| Faz 5 | | `faz-5-teslim` |
