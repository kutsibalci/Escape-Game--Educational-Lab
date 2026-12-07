# Last Pulse — Vadi Kaçışı 2035

**Sürüm 1.1.0** · Türkçe / English · Klavye-fare, gamepad ve dokunmatik

Three.js ile yazılmış, low-poly bir zombi kaçış oyunu. 2035 model elektrikli pickup **KAÇIŞ-35** ile sürüden kaçıp
**Tahliye Tepesi'ne (1160 m)** ulaşmaya, yolda saklanan insanları bulup kimi kurtaracağına karar vermeye çalışırsın.
Araç bozulursa yaya devam edersin: şişe at, taunt ile dikkat çek, ateş çemberine sığın.

Bu repo, dersin ana deposunun ([erselaktas/Escape-Game--Educational-Lab](https://github.com/erselaktas/Escape-Game--Educational-Lab))
bir **fork**'udur. Ekibimiz oyunun güncel halini burada geliştirir; ana depoya hiçbir değişiklik gönderilmez.

**Ana depodaki sürümle farkları ekran görüntüleriyle görmek için:** [docs/karsilastirma.md](docs/karsilastirma.md)

![Ana menü: hocanın sürümü ve 1.1.0](docs/karsilastirma/1-ana-menu.jpg)

## Özellikler

- **4 bölüm:**
  - Çamlı Vadi Tahliyesi
  - Kayalık Konvoy Hattı
  - Kızıl Sürü Kuşatması
  - Karlı Geçit: kar yağışı ve buzda kayma
- **Ana Üs:** kulübe, garaj, araç ve yükseltmeler, üs seviyeleri ve Dr. Selin'in atölyesi.
- **Hayatta kalanlar:** her birinin kendine özgü kişiliği var. Isırılmış olabilirler; kimi alacağına sen karar verirsin. Tüccar karakolları ve ekip telsizi de var.
- **Yıldızlar ve yan görevler:** her bölümde 3 yıldız, her seferde 2 rastgele yan görev. Yıldızlar yeni boyaların kilidini açar.
- **26 başarım**, ömür boyu istatistikler ve **günlük meydan okuma** (puan, seri, günlük ödül).
- **Telsiz arşivi:** her bölümde yol kenarına saklanmış 2 telsiz kaydı salgının hikâyesini anlatır.
- **Final ve KABUS:** son bölüm bitince kapanış hikâyesi ve jenerik oynar, ardından ustalar için KABUS zorluğu açılır.
- **Sonuç ekranı:** rekor rozetleri ve yenilgi sebebine göre ipucu.
- **Öğretici, erişilebilirlik ayarları ve tam İngilizce:**
  - Erişilebilirlik: sarsıntı, hareketi azalt, arayüz boyutu, renk körü modu.
  - İngilizce dil anında değişir; ilk açılışta sistem diline göre seçilir.
- **Ayarlar:** FPS göstergesi, kaydı dosyaya yedekleme ve başka bilgisayara taşıma.

Ayrıntılı geçmiş: [`CHANGELOG.md`](CHANGELOG.md)

## İndirme (Windows)

Hazır kurulum dosyası fork'un **Releases** sayfasında: `Last.Pulse.Setup.1.1.0.exe` (kurulum) ya da `Last.Pulse-1.1.0-win.zip` (kurulumsuz).

## Çalıştırma

Gereken: Node.js 20 veya üstü.

```bash
npm install
npm run dev        # http://127.0.0.1:5173  (oyun)  ·  http://127.0.0.1:5173/lab.html  (test labları)
npm run build      # dist/ klasörüne üretim derlemesi
npm run preview    # derlemeyi yerelde dene
```

Masaüstü uygulaması (Electron):

```bash
npm run electron   # derler ve masaüstü penceresinde açar
npm run build:win  # Windows kurulum dosyası (release/ klasörüne)
npm run electron:dev   # geliştirme sunucusu açıkken masaüstü penceresinde dene (Windows/macOS)
```

Testler ve kontroller:

```bash
npm test             # birim testleri (Node'un yerleşik test koşucusu, ek bağımlılık yok)
npm run i18n:check   # dil sözlüğü: eksik ya da tek dilde kalan anahtar varsa hata verir
npm run check        # test + sözlük + derleme (CI'da da her push'ta çalışır)
```

## Kontroller

| Tuş | Ne yapar |
|---|---|
| W A S D | Sürüş / yürüyüş |
| E · R · F | Araca in-bin · tamir · etkileşim (NPC, parça) |
| C · B | 1. / 3. kişi kamera · ekip telsizi |
| 1–5 · SHIFT | Özelleştirilebilir 4 yetenek (menüde "Yetenek & tuşları özelleştir") |
| P / ESC | Duraklat |

Tam liste oyundaki **Kontroller** panelinde.

- **Gamepad (Xbox düzeni):**
  - RT/LT gaz-fren, sol çubuk direksiyon.
  - RB·A·X·Y yetenekler, B araca in/bin.
  - START duraklatır.
  - Menülerde yön tuşlarıyla gezinilir.
- **Dokunmatik:**
  - Sol yarıda sanal çubuk.
  - Sağ yarıda bakış ve nişan.
  - Sağdaki düğmelerle etkileşim, tamir ve ateş.
  - Ayarlar > Erişilebilirlik'ten açılıp kapatılır.

## Klasör yapısı

```
index.html            Oyunun arayüzü (Last Pulse menü, HUD, duraklatma, sonuç ekranları)
lab.html              Atölye / test labları (harita, araç, yaya-zombi, ses)
src/main.js           Oyunun ana sınıfı: durum makinesi, döngü, HUD
src/i18n/             TR/EN sözlükleri (tr.js, en.js ve parts/ altındaki parçalar)
src/data/             Bölümler, başarımlar, telsiz kayıtları, malzemeler, üs aşamaları
src/config.js         Ayarlanabilir değerler (araç, oyuncu, zombi, zorluk)
src/entities/         Araç, oyuncu, zombi sınıfları, NPC'ler, karakter modelleri
src/systems/          Kamera, mini harita, kayıt, gece-gündüz, NPC yapay zekâsı, parçacıklar
src/world/            Arazi, dünya kurulumu, köprü, binalar
src/base/             Üs, kulübe ve garaj sahneleri
src/ui/               Simgeler, hata ekranı, final sahnesi
tests/                Birim testleri (npm test)
src/lab/              Test labları
public/               Sesler, arayüz stilleri (public/ui) ve görseller
electron/             Masaüstü sarmalayıcı
```

## Çalışma düzeni

- `main` dalı her zaman çalışan sürümdür.
- Her iş kendi dalında yapılır (`faz-1-hatalar`, `faz-2-performans` …) ve **bu fork'un içinde** PR ile `main`'e alınır.
- PR açarken hedef her zaman bu fork'tur:
  ```bash
  gh pr create --repo kutsibalci/Last-Pulse --base main
  ```
- Ana depodaki yenilikleri almak için:
  ```bash
  git remote add origin https://github.com/erselaktas/Escape-Game--Educational-Lab.git   # bir kez
  git remote set-url --push origin NO_PUSH                                                  # ana depoya yanlışlıkla push'u engeller
  git fetch origin && git merge origin/main
  ```
- Yol haritası ve iş listesi: [`docs/yol-haritasi.md`](docs/yol-haritasi.md)

## Lisanslar

- Başlık fontu **Foul Fiend** (Chad Savage, Sinister Fonts): ücretsiz, ticari kullanım dahil serbest.
- Arayüz yazı tipleri **Lilita One** ve **Rubik**: Google Fonts, SIL Open Font License.
