# Last Pulse — Vadi Kaçışı 2035

Three.js ile yazılmış, low-poly bir zombi kaçış oyunu. 2035 model elektrikli pickup **KAÇIŞ-35** ile sürüden kaçıp
**Tahliye Tepesi'ne (1160 m)** ulaşmaya, yolda saklanan insanları bulup kimi kurtaracağına karar vermeye çalışırsın.
Araç bozulursa yaya devam edersin: şişe at, taunt ile dikkat çek, ateş çemberine sığın.

Bu repo, dersin ana deposunun ([erselaktas/Escape-Game--Educational-Lab](https://github.com/erselaktas/Escape-Game--Educational-Lab))
bir **fork**'udur. Ekibimiz oyunun güncel halini burada geliştirir; ana depoya hiçbir değişiklik gönderilmez.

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

## Klasör yapısı

```
index.html            Oyunun arayüzü (Last Pulse menü, HUD, duraklatma, sonuç ekranları)
lab.html              Atölye / test labları (harita, araç, yaya-zombi, ses)
src/main.js           Oyunun ana sınıfı: durum makinesi, döngü, HUD
src/config.js         Ayarlanabilir değerler (araç, oyuncu, zombi, zorluk)
src/entities/         Araç, oyuncu, zombi sınıfları, NPC'ler, karakter modelleri
src/systems/          Kamera, mini harita, kayıt, gece-gündüz, NPC yapay zekâsı, parçacıklar
src/world/            Arazi, dünya kurulumu, köprü, binalar
src/base/             Üs, kulübe ve garaj sahneleri
src/lab/              Test labları
public/               Sesler, arayüz stilleri (public/ui) ve görseller
electron/             Masaüstü sarmalayıcı
```

## Çalışma düzeni

- `main` dalı her zaman çalışan sürümdür.
- Her iş kendi dalında yapılır (`faz-1-hatalar`, `faz-2-performans` …) ve **bu fork'un içinde** PR ile `main`'e alınır.
- PR açarken hedef her zaman bu fork'tur:
  ```bash
  gh pr create --repo kutsibalci/Escape-Game--Educational-Lab --base main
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
