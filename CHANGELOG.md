# Değişiklik günlüğü

Başlangıç noktası: ana deponun `6c34f47` commit'i (Electron sarmalayıcısı eklenen sürüm).
Her faz bu fork'ta ayrı bir PR olarak açıldı; ayrıntılar PR açıklamalarında.

## 1.1.0 — 2026-12-07

Cila ve içerik sürümü. Oyunun artık bir sonu, toplanacak bir hikâyesi ve otomatik testleri var.

### Faz 6 · Cila ve içerik
- **6.1 Kalite (#20):**
  - 39 birim testi (`npm test`, ek bağımlılık yok): yıldızlar, yan görevler, kayıt, günlük meydan okuma, sözlük, başarımlar, telsiz kayıtları.
  - GitHub Actions CI: her push'ta test, sözlük kontrolü ve derleme.
  - Beklenmeyen hata ekranı: sefer duraklatılır, "devam et / yeniden yükle" seçeneği sunulur.
- **6.2 Ayarlar (#21):** FPS göstergesi; kaydı JSON dosyasına dışa aktarma ve içe aktarma; ilk açılışta dil sistem diline göre seçilir.
- **6.3 Sonuç ekranı (#22):** kırılan kişisel rekorlar için rozet (süre, zombi, itibar); yenilgide ölüm sebebine göre ipucu, 3. yenilgide KOLAY önerisi.
- **6.4 Final (#23):**
  - Bölüm 4 ilk kez bitince kapanış hikâyesi ve jenerik; HAKKINDA'dan yeniden izlenebilir.
  - Yeni KABUS zorluğu (Bölüm 4 bitince açılır) ve Kabus Avcısı başarımı.
- **6.5 Telsiz arşivi (#24):** her bölümde 2 gizli telsiz kaydı (toplam 8), BAŞARIMLAR panelinde okunur; Arşivci başarımı (toplam 26).
- **6.6 Yardımcılar (#25):** telsize yaklaşınca yön bildiren sinyal; oyun yavaşsa grafik ayarı önerisi.

## 1.0.0 — 2026-12-07

İlk tam sürüm. Oyun, Türkçe ve İngilizce olarak baştan sona oynanabilir. Klavye-fare, gamepad ve dokunmatik ekranla oynanabilir.

### Faz 1 · Hatalar (#3)
- Zorluk ayarı artık gerçekten uygulanıyor. Önceden her sefer NORMAL oynanıyordu.
- Menüdeki SİNEMATİK ve duraklatmadaki Giriş Sinematiği düğmeleri yeniden çalışıyor. Açılış sineması oturumda bir kez oynuyor.
- Ölüm mesajı ölüm sebebine göre değişiyor.
- Enter'ın iki kez tetiklenmesi ve basılı tutulan tuşun tekrarı düzeltildi.
- Yeteneğe G, B ve V atanamıyor; bu tuşlar başka işlevleri eziyordu.
- Mini harita düzeltildi.
- "Kaydı sıfırla" tüm ayarları sıfırlıyor.
- Bölüm ödülünün tamamı yalnızca ilk bitirişte veriliyor; tekrarında dörtte biri.

### Faz 2 · Performans (#4)
- Sürüşte en kötü kare 72–119 ms'den ~21 ms'ye indi.
- Ağaçlar InstancedMesh ile çiziliyor. Araç parçaları birleştirildi. Zombilerde uzaklık ayrıntısı (LOD) var.
- Hareketsiz nesnelerin matrisi bir kez hesaplanıyor. Görünmeyen zombiler sahneden çıkarılıyor.
- HUD yalnızca değer değişince yazılıyor (kare başına 26 yazım → ~1).
- Shader'lar yükleme ekranında ısıtılıyor. three.js ayrı pakette.

### Faz 3 · Oynanış ve denge (#5)
- Bölüm başında sürü 10 sn bekliyor. Gaza basınca ya da yürüyünce hemen harekete geçiyor.
- Sürü yaklaşınca ekran kenarında uyarı ve ses var.
- Kontrol noktası tutarlı: eşyalar ve NPC'ler geri geliyor, ganimet mesajı doğru, sefer sayısı tek kez artıyor.
- Üs ve kulübede ESC ile duraklatma menüsü açılıyor.
- Bozuk ya da daha yeni sürümden gelen kayıt silinmeden önce yedekleniyor.

### Faz 4 · Yeni özellikler
- **4.1 Dil altyapısı (#6):** `t()` yardımcısı, `data-i18n` öznitelikleri, ayarlarda TÜRKÇE / ENGLISH.
- **4.2 Erişilebilirlik (#7):** ekran sarsıntısı, hareketi azalt, arayüz boyutu (%100–130), renk körü modu.
- **4.3 İlk oyun öğreticisi (#8):** Bölüm 1'de 6 adım. Atlanabilir ve tekrar açılabilir.
- **4.4 Başarımlar ve istatistikler (#9):** 18 başarım, ilerleme çubukları, ömür boyu istatistikler, en iyi süreler.
- **4.5 Gamepad (#10):** Xbox düzeni. Menülerde odakla gezinme, titreşim.
- **4.6 Günlük meydan okuma (#11):** her gün aynı tohum, 2 değiştirici, puan, seri ve günlük ödül.
- **4.7 Bölüm 4 — Karlı Geçit (#12):** kar yağışı, karlı görünüm, buzda kayma, Kar Bıçağı yükseltmesi.
- **4.8 Dokunmatik kontroller (#13):** sanal çubuk, bakış/nişan, eylem düğmeleri. Küçük ekranda HUD küçülüyor.
- **4.9 Tam İngilizce (#14):** oyuncuya görünen tüm metinler sözlüğe taşındı (1423 anahtar). Dil anında değişiyor.
- **4.10 Sağlamlık (#15):**
  - Pencere ya da sekme arka plana geçince oyun duraklıyor.
  - Çift başlatma koruması.
  - Tüm ekran akışları, kayıt dayanıklılığı ve bellek sızıntısı test edildi.
- **4.11 Oyun hissi (#16):**
  - Bölüm başına 0–3 yıldız.
  - Sonuç ekranında sayan istatistikler.
  - Çarpma parlaması ve hitstop.
  - Ekran geçişleri.
  - Menü sesleri ve yenilgi jingle'ı.
- **4.12 Menü ve arayüz (#17):**
  - Menüde ilerleme satırı.
  - Yıldızlı ve temalı bölüm kartları.
  - 18 yükleme ipucu.
  - HAKKINDA paneli.
  - Duraklatmada sefer sayaçları.
  - Masaüstünde OYUNDAN ÇIK.
- **4.13 Derinlik (#18):**
  - Sefer başına 2 rastgele yan görev ve malzeme ödülü.
  - Yıldızla açılan 4 boya.
  - 5 yeni başarım (toplam 24).

### Faz 5 · Teslim
- Sürüm 1.0.0.
- **Masaüstü (Electron):**
  - Paketli sürümde geliştirici araçları (F12) kapalı.
  - Uygulama dışına gezinme engellendi; dış bağlantılar sistem tarayıcısında açılıyor.
  - Test laboratuvarı masaüstü sürümde gizli.
  - `npm run electron:dev` Windows'ta da çalışıyor.
- README, yol haritası ve bu değişiklik günlüğü güncellendi.
