// Faz 4.9 sözlük parçası: index.html içindeki sabit metinler (data-i18n ile).
// Anahtarlar 'html.' ile başlar; her anahtar hem tr hem en içinde olmalı.
// Not: data-i18n / data-i18n-attr değerleri düz metindir (& yazılır);
// data-i18n-html değerleri HTML'dir (&amp;, <b>, <strong> kullanılır).
export default {
  tr: {
    'html.docTitle': 'Last Pulse — Vadi Kaçışı 2035',
    'html.brand.tagline': 'VADİ KAÇIŞI · 2035',
    'html.common.radio': 'TELSİZ',

    // Dünya içi istemler
    'html.wp.enterTitle': 'Araca Bin (E)',
    'html.wp.repairTitle': 'Aracı Tamir Et (R)',

    // Giriş sinematiği
    'html.intro.muteTitle': 'Sesi Aç / Kapat (M)',
    'html.intro.skipTitle': 'Sinematik Girişi Atla (Space / Esc)',
    'html.intro.skip': 'ATLA',

    // HUD
    'html.hud.compassW': 'B',
    'html.hud.compassN': 'K',
    'html.hud.compassE': 'D',
    'html.hud.compassS': 'G',
    'html.hud.compassZone': 'TAHLİYE TEPESİ',
    'html.hud.pauseTitle': 'Durdur / Menü (P / ESC)',
    'html.hud.seatsTitle': 'Araç Yolcu Koltukları',
    'html.hud.ecgTitle': 'Sürücü Nabız Monitörü',
    'html.hud.batteryTitle': 'Araç Bataryası',
    'html.hud.hullTitle': 'Araç Gövde Dayanıklılığı',
    'html.hud.healthTitle': 'Sürücü Canı',
    'html.hud.nitroTitle': 'Nitro Enerjisi (SHIFT)',
    'html.hud.staminaTitle': 'Yaya Dayanıklılık (Stamina)',
    'html.hud.petTitle': 'Sadık Evcil Köpeğin Canı',
    'html.hud.fireAlert': 'ARAÇ YANIYOR! İN & [F] SÖNDÜR',
    'html.hud.checkpointTitle': 'Sonraki Kontrol Noktası İçin Gerekli Temiz NPC',
    'html.hud.levelTitle': 'Seviye & Zemin Sürtünmesi',
    'html.hud.timeTitle': 'Günün Saati & Zaman Döngüsü',
    'html.hud.lootTitle': 'Sefer Boyunca Toplanan Üs Malzemeleri (Tahliye/Bitişte Üsse Aktarılır)',
    'html.hud.lootScrap': 'Hurda',
    'html.hud.lootMetal': 'Metal',
    'html.hud.lootParts': 'Parça',
    'html.hud.lootFuel': 'Yakıt',
    'html.hud.repTitle': 'İtibar Puanı',
    'html.hud.rep': 'İTİBAR',
    'html.hud.crewChatTitle': 'Kurtarılan Ekip ile Telsiz Sohbeti (B)',
    'html.hud.camTitle': 'Kamera Bakışı Değiştir (C)',
    'html.hud.partsTitle': 'Hurda Parça — Hurdacı Kaya tezgâhında takas ve geliştirme için kullanılır',
    'html.hud.skillsTitle': 'Yetenek ve Tuş Atamalarını Düzenle',
    'html.hud.keys': 'TUŞLAR',
    'html.hud.doorTitle': 'Araçtan İn / Araca Bin (E)',
    'html.hud.goalTitle': 'Askeri Üs Mesafesi',
    'html.hud.hordeTitle': 'Sürü Mesafesi',

    // Duraklatma
    'html.pause.crewHead': 'ARAÇTAKİ EKİP',

    // Diyalog pencereleri (ortak)
    'html.dlg.talk': 'KONUŞMA',
    'html.dlg.decide': 'KARAR',
    'html.dlg.goDecide': 'KARAR VER',
    'html.dlg.decideKicker': '2 · KARAR ANI',
    'html.dlg.backTalk': '← Konuşmaya Dön',
    'html.dlg.backChat': '← Sohbete Dön',
    'html.dlg.chooseHead': 'KARARINI SEÇ',

    // Kurtulan karar penceresi
    'html.choice.stepsAria': 'Diyalog aşamaları',
    'html.choice.inquiryHead': 'SORGULA & İPUCU TOPLA',
    'html.choice.overloadWarn':
      'Araç koltukları dolu. Yine de kurtarırsan yolcular kasaya sıkışır ve araç hızı düşer.',

    // Şanslı Yardımcı penceresi
    'html.helper.stepsAria': 'Yardımcı aşamaları',
    'html.helper.chip': 'ŞANSLI YARDIMCI · 10 SN BONUS',
    'html.helper.tag': 'ÇİVİLİ SOPA',
    'html.helper.perk': '10 saniye boyunca zombileri savur & devir!',
    'html.helper.hint': 'Teklifi kabul etmek veya yola devam etmek için karar ekranına geç.',
    'html.helper.decideSub': 'Çivili Sopa — 10 saniye yakın dövüş bonusu (+8 İtibar)',
    'html.helper.acceptTitle': 'Çivili Sopayı Al (10 Saniye)',
    'html.helper.acceptSub': 'Yaya modda Sol Tık veya [F] ile zombileri savur & devir! (+8 İtibar)',
    'html.helper.acceptBadge': 'AL (10sn)',
    'html.helper.declineTitle': 'Teşekkür Et & Yola Devam Et',
    'html.helper.declineSub': 'Sopa burada kalır, araçla devam edersin',
    'html.helper.declineBadge': 'GEÇ',

    // Ekip telsizi penceresi
    'html.crew.stepsAria': 'Telsiz aşamaları',
    'html.crew.decideStep': 'KARAR & DESTEK',
    'html.crew.trustTitle': 'Ekip Güveni',
    'html.crew.trust': 'GÜVEN',
    'html.crew.closeTitle': 'Telsizi Kapat (ESC / B)',
    'html.crew.close': 'KAPAT',
    'html.crew.chip': 'EKİP TELSİZİ',
    'html.crew.decideKicker': '2 · EKİP KARARI & DESTEK',
    'html.crew.actionsHead': 'EKİP AKSİYONLARI & KARARLAR',

    // Tüccar (Hurdacı Kaya) penceresi
    'html.trader.stepsAria': 'Tüccar aşamaları',
    'html.trader.talkStep': 'SOHBET & PAZARLIK',
    'html.trader.decideStep': 'TEZGÂH & TAKAS',
    'html.trader.closeTitle': 'Tezgâhtan Ayrıl (ESC)',
    'html.trader.close': 'YOLA DÖN',
    'html.trader.tag': 'TÜCCAR NPC',
    'html.trader.topicHead': 'KAYA İLE SOHBET & PAZARLIK',
    'html.trader.goShop': 'TEZGÂHA GEÇ',
    'html.trader.decideKicker': '2 · TEZGÂH & TAKAS',
    'html.trader.shopTitle': 'Hurdacı Kaya Atölyesi',
    'html.trader.tabUpgrades': 'ARAÇ GELİŞTİRMELERİ',
    'html.trader.tabBarter': 'MALZEME TAKASI & BAKIM',

    // Açılış kapağı
    'html.splash.aria': 'Last Pulse açılış ekranı — ana menüye geçmek için tıkla veya bir tuşa bas',
    'html.splash.coverAlt': 'Last Pulse Kapak Görseli',
    'html.splash.prompt': 'DEVAM ETMEK İÇİN TIKLA VEYA BİR TUŞA BAS',

    // Ana menü
    'html.menu.aria': 'Last Pulse Ana Menü',
    'html.menu.navAria': 'Ana menü',
    'html.menu.chip': '2035 KIRSAL TAHLİYE',
    'html.menu.diffHead': 'ZORLUK SEVİYESİ',
    'html.menu.diffAria': 'Zorluk seviyesi',
    'html.menu.statLevel': 'AKTİF BÖLÜM',
    'html.menu.statCar': 'ARAÇ',
    'html.menu.statBase': 'ANA ÜS',
    'html.menu.quickRun': 'HIZLI SEFERE ÇIK',
    'html.menu.quickRunTitle': 'Ana Üssü atlayıp doğrudan seçili sefer haritasına çık',
    'html.menu.enterBase': 'ANA ÜSSE GİR',
    'html.menu.enterBaseTitle': 'Önce Ana Üs Avlusu, Garaj ve Dr. Selin Kulübesine gir',
    'html.menu.footStart': 'BAŞLA',
    'html.menu.footPause': 'DURAKLAT',

    // Oynanış rehberi (HTML)
    'html.how.head': 'OYNANIŞ REHBERİ',
    'html.how.step1':
      "<b>İlk Kaçış &amp; Ana Üs:</b> Bölüm 1'i tamamlayarak gizli <b>Ana Üssü</b> keşfet; ardından <b>Bilim Kulübesi</b> ve <b>Garajda</b> aracını geliştirip sonraki bölümlere çık.",
    'html.how.step2':
      '<b>Tahliye Tepesine Ulaş:</b> Kontrol noktalarını açmak için temiz kurtulanları topla; yolda <b>Hurdacı Kaya</b> tezgâhlarından geliştirme yap.',
    'html.how.step3':
      '<b>Sessiz Kal &amp; Taktik Kur:</b> Araçtan inince hareketsiz kalarak sessizleş, <b>şişe</b> fırlat, <b>ateş çemberi</b> kur ve aracın hasarlıysa <b>[R]</b> ile onar.',
    'html.how.step4':
      '<b>İlk Kez Oynuyorsan:</b> Zorluğu <b>KOLAY</b> seçerek daha sakin sürü, düşük hasar ve ekstra başlangıç malzemesiyle mekaniklere alışabilirsin.',

    // Kontroller paneli
    'html.ctrl.head': 'KONTROLLER & YETENEK TUŞLARI',
    'html.ctrl.customize': 'YETENEK & TUŞLARI ÖZELLEŞTİR',

    // Sinematik ve Lab panelleri
    'html.cin.head': 'AÇILIŞ SİNEMATİĞİ',
    'html.cin.body':
      "Sabah 05:45'te Çamlı Vadi'ye inen salgının başlangıcını, KAÇIŞ-35 kokpiti ve güncel 3D karakter modelleriyle izle.",
    'html.lab.body':
      'Geliştirme test laboratuvarları: yaya mekanikleri, zombi sınıfları, araç fiziği ve ses atölyesi. <b>lab.html</b> sayfasını açar.',

    // Yükleme ekranı
    'html.load.aria': 'Yükleniyor',
    'html.load.tip': 'İPUCU',

    // Bitiş ekranı
    'html.end.rescued': 'KURTARILAN',
    'html.end.rep': 'İTİBAR',
    'html.end.rank': 'UNVAN',
    'html.end.time': 'SÜRE',
    'html.end.log': 'KARAR KAYDI',
    'html.end.baseGarage': 'ANA ÜS / GARAJ',
    'html.end.playAgain': 'TEKRAR OYNA',

    // Araç garajı
    'html.garage.locked': 'KİLİTLİ',
    'html.garage.turntableTitle': 'Otomatik Döndür',
    'html.garage.turntable': 'DÖNDÜR',
    'html.garage.wideTitle': 'Hangar ve Avluyu Geniş Açıdan Gör',
    'html.garage.wide': 'GARAJ BAKIŞI',
    'html.garage.cockpitTitle': 'İç Kabin & Aynaları Önizle',
    'html.garage.cockpit': 'İÇ KABİN',
    'html.garage.copilotTitle': 'Yan Koltuğa Test Yolcusu Ekle',
    'html.garage.copilot': '+ YOLCU ÖNİZLE',
    'html.garage.kicker': '2035 TAŞIT HANGARI & MODİFİYE',
    'html.garage.head': 'ARAÇ GARAJI',
    'html.garage.closeTitle': 'Üs Avlusuna Çık',
    'html.garage.close': 'GARAJDAN ÇIK',
    'html.garage.secVehicles': 'ARAÇLAR & KİLİT DURUMU',
    'html.garage.secMods': 'MODİFİYE & YÜKSELTME PARÇALARI',
    'html.garage.secPaint': 'KASA BOYA RENGİ',

    // Bilim Kulübesi
    'html.cabin.sciRole': '· Baş Araştırmacı',
    'html.cabin.kicker': '2035 BİLİM ATÖLYESİ & KARARGAH',
    'html.cabin.head': 'KULÜBE & ÜS',
    'html.cabin.closeTitle': 'Kulübe İç Mekanında Yürümeye Dön',
    'html.cabin.close': 'TEZGAHTAN AYRIL',
    'html.cabin.tabBase': 'ÜS GELİŞTİRME',
    'html.cabin.tabLevels': 'SEFER BÖLÜMLERİ',
    'html.cabin.exitYard': 'AVLÜYA & GARAJA ÇIK',

    // Yetenek & tuş atamaları
    'html.skills.kicker': 'YETENEK DİZİLİMİ (MAX 4 / MOD)',
    'html.skills.head': 'YETENEK & TUŞ ATAMALARI',
    'html.skills.done': 'TAMAM',
    'html.skills.tabVehicle': 'ARAÇ MODU (4/4)',
    'html.skills.tabFoot': 'YAYA MODU (4/4)',
    'html.skills.presetNum': '1-2-3-4 ATAMA',
    'html.skills.presetNumTitle': 'Aktif modun 4 slotunu 1-2-3-4 tuşlarına ata',
    'html.skills.presetRec': 'ÖNERİLEN',
    'html.skills.presetRecTitle': 'Bu mod için önerilen yetenek ve tuş düzeni',
    'html.skills.reset': 'TÜMÜNÜ SIFIRLA',
    'html.skills.resetTitle': 'Tüm modları fabrika varsayılanına sıfırla',
    'html.skills.keyHint':
      'Atanabilir tuşlar: <strong>1–5</strong>, <strong>SHIFT</strong>, <strong>SPACE</strong>, <strong>Q T G H K V X Z B</strong> · (<strong>E</strong>: İn/Bin, <strong>R</strong>: Araç Tamiri)',

    // Isırık geçişi
    'html.bite.ham': 'HAM!',
  },

  en: {
    'html.docTitle': 'Last Pulse — Valley Escape 2035',
    'html.brand.tagline': 'VALLEY ESCAPE · 2035',
    'html.common.radio': 'RADIO',

    // World prompts
    'html.wp.enterTitle': 'Get In (E)',
    'html.wp.repairTitle': 'Repair Vehicle (R)',

    // Intro cinematic
    'html.intro.muteTitle': 'Sound On / Off (M)',
    'html.intro.skipTitle': 'Skip Intro Cinematic (Space / Esc)',
    'html.intro.skip': 'SKIP',

    // HUD
    'html.hud.compassW': 'W',
    'html.hud.compassN': 'N',
    'html.hud.compassE': 'E',
    'html.hud.compassS': 'S',
    'html.hud.compassZone': 'EVAC HILL',
    'html.hud.pauseTitle': 'Pause / Menu (P / ESC)',
    'html.hud.seatsTitle': 'Vehicle Passenger Seats',
    'html.hud.ecgTitle': 'Driver Pulse Monitor',
    'html.hud.batteryTitle': 'Vehicle Battery',
    'html.hud.hullTitle': 'Vehicle Hull Integrity',
    'html.hud.healthTitle': 'Driver Health',
    'html.hud.nitroTitle': 'Nitro Energy (SHIFT)',
    'html.hud.staminaTitle': 'On-Foot Stamina',
    'html.hud.petTitle': 'Your Loyal Dog’s Health',
    'html.hud.fireAlert': 'VEHICLE ON FIRE! GET OUT & [F] PUT IT OUT',
    'html.hud.checkpointTitle': 'Clean NPCs Needed for the Next Checkpoint',
    'html.hud.levelTitle': 'Level & Ground Friction',
    'html.hud.timeTitle': 'Time of Day & Day Cycle',
    'html.hud.lootTitle': 'Base Materials Collected This Run (Sent to Base on Extraction/Finish)',
    'html.hud.lootScrap': 'Scrap',
    'html.hud.lootMetal': 'Metal',
    'html.hud.lootParts': 'Parts',
    'html.hud.lootFuel': 'Fuel',
    'html.hud.repTitle': 'Reputation Points',
    'html.hud.rep': 'REP',
    'html.hud.crewChatTitle': 'Radio Chat with Rescued Crew (B)',
    'html.hud.camTitle': 'Switch Camera View (C)',
    'html.hud.partsTitle': 'Scrap Parts — used for trades and upgrades at Kaya the Scrapper’s stall',
    'html.hud.skillsTitle': 'Edit Skills & Key Bindings',
    'html.hud.keys': 'KEYS',
    'html.hud.doorTitle': 'Get Out / Get In (E)',
    'html.hud.goalTitle': 'Distance to Military Base',
    'html.hud.hordeTitle': 'Horde Distance',

    // Pause
    'html.pause.crewHead': 'CREW ON BOARD',

    // Dialogue windows (shared)
    'html.dlg.talk': 'TALK',
    'html.dlg.decide': 'DECISION',
    'html.dlg.goDecide': 'DECIDE',
    'html.dlg.decideKicker': '2 · DECISION TIME',
    'html.dlg.backTalk': '← Back to Talk',
    'html.dlg.backChat': '← Back to Chat',
    'html.dlg.chooseHead': 'MAKE YOUR CHOICE',

    // Survivor decision window
    'html.choice.stepsAria': 'Dialogue steps',
    'html.choice.inquiryHead': 'QUESTION & GATHER CLUES',
    'html.choice.overloadWarn':
      'All seats are taken. Rescue them anyway and passengers cram into the truck bed, slowing the vehicle down.',

    // Lucky Helper window
    'html.helper.stepsAria': 'Helper dialogue steps',
    'html.helper.chip': 'LUCKY HELPER · 10 SEC BONUS',
    'html.helper.tag': 'SPIKED BAT',
    'html.helper.perk': 'Swing at zombies and knock them down for 10 seconds!',
    'html.helper.hint': 'Go to the decision screen to accept the offer or move on.',
    'html.helper.decideSub': 'Spiked Bat — 10-second melee bonus (+8 Reputation)',
    'html.helper.acceptTitle': 'Take the Spiked Bat (10 Seconds)',
    'html.helper.acceptSub': 'On foot, Left Click or [F] to swing at zombies and knock them down! (+8 Reputation)',
    'html.helper.acceptBadge': 'TAKE (10s)',
    'html.helper.declineTitle': 'Say Thanks & Move On',
    'html.helper.declineSub': 'The bat stays here; you carry on in the vehicle',
    'html.helper.declineBadge': 'PASS',

    // Crew radio window
    'html.crew.stepsAria': 'Radio dialogue steps',
    'html.crew.decideStep': 'DECIDE & SUPPORT',
    'html.crew.trustTitle': 'Crew Trust',
    'html.crew.trust': 'TRUST',
    'html.crew.closeTitle': 'Close Radio (ESC / B)',
    'html.crew.close': 'CLOSE',
    'html.crew.chip': 'CREW RADIO',
    'html.crew.decideKicker': '2 · CREW DECISIONS & SUPPORT',
    'html.crew.actionsHead': 'CREW ACTIONS & DECISIONS',

    // Trader (Kaya the Scrapper) window
    'html.trader.stepsAria': 'Trader dialogue steps',
    'html.trader.talkStep': 'CHAT & HAGGLE',
    'html.trader.decideStep': 'STALL & TRADE',
    'html.trader.closeTitle': 'Leave the Stall (ESC)',
    'html.trader.close': 'HIT THE ROAD',
    'html.trader.tag': 'TRADER NPC',
    'html.trader.topicHead': 'CHAT & HAGGLE WITH KAYA',
    'html.trader.goShop': 'GO TO STALL',
    'html.trader.decideKicker': '2 · STALL & TRADE',
    'html.trader.shopTitle': 'Kaya the Scrapper’s Workshop',
    'html.trader.tabUpgrades': 'VEHICLE UPGRADES',
    'html.trader.tabBarter': 'MATERIAL TRADES & REPAIRS',

    // Splash
    'html.splash.aria': 'Last Pulse title screen — click or press any key to go to the main menu',
    'html.splash.coverAlt': 'Last Pulse cover art',
    'html.splash.prompt': 'CLICK OR PRESS ANY KEY TO CONTINUE',

    // Main menu
    'html.menu.aria': 'Last Pulse Main Menu',
    'html.menu.navAria': 'Main menu',
    'html.menu.chip': '2035 RURAL EVAC',
    'html.menu.diffHead': 'DIFFICULTY',
    'html.menu.diffAria': 'Difficulty level',
    'html.menu.statLevel': 'CURRENT LEVEL',
    'html.menu.statCar': 'VEHICLE',
    'html.menu.statBase': 'MAIN BASE',
    'html.menu.quickRun': 'QUICK RUN',
    'html.menu.quickRunTitle': 'Skip the Main Base and head straight to the selected run map',
    'html.menu.enterBase': 'ENTER MAIN BASE',
    'html.menu.enterBaseTitle': 'Visit the Main Base yard, the Garage and Dr. Selin’s cabin first',
    'html.menu.footStart': 'START',
    'html.menu.footPause': 'PAUSE',

    // How to play (HTML)
    'html.how.head': 'GAMEPLAY GUIDE',
    'html.how.step1':
      '<b>First Escape &amp; Main Base:</b> Complete Level 1 to discover the hidden <b>Main Base</b>, then upgrade your vehicle in the <b>Science Cabin</b> and <b>Garage</b> and head on to the next levels.',
    'html.how.step2':
      '<b>Reach Evac Hill:</b> Pick up clean survivors to open checkpoints, and upgrade at <b>Kaya the Scrapper</b>’s stalls along the way.',
    'html.how.step3':
      '<b>Stay Quiet &amp; Plan Ahead:</b> On foot, stand still to go silent, throw a <b>bottle</b>, set up a <b>fire ring</b>, and repair your damaged vehicle with <b>[R]</b>.',
    'html.how.step4':
      '<b>First Time Playing?</b> Pick <b>EASY</b> for a calmer horde, less damage and extra starting supplies while you learn the ropes.',

    // Controls panel
    'html.ctrl.head': 'CONTROLS & SKILL KEYS',
    'html.ctrl.customize': 'CUSTOMIZE SKILLS & KEYS',

    // Cinematic and Lab panels
    'html.cin.head': 'OPENING CINEMATIC',
    'html.cin.body':
      'Watch the outbreak reach Pine Valley at 05:45 in the morning, from the KAÇIŞ-35 cockpit with up-to-date 3D character models.',
    'html.lab.body':
      'Development test labs: on-foot mechanics, zombie classes, vehicle physics and the sound workshop. Opens the <b>lab.html</b> page.',

    // Loading screen
    'html.load.aria': 'Loading',
    'html.load.tip': 'TIP',

    // End screen
    'html.end.rescued': 'RESCUED',
    'html.end.rep': 'REPUTATION',
    'html.end.rank': 'RANK',
    'html.end.time': 'TIME',
    'html.end.log': 'DECISION LOG',
    'html.end.baseGarage': 'MAIN BASE / GARAGE',
    'html.end.playAgain': 'PLAY AGAIN',

    // Vehicle garage
    'html.garage.locked': 'LOCKED',
    'html.garage.turntableTitle': 'Auto Rotate',
    'html.garage.turntable': 'ROTATE',
    'html.garage.wideTitle': 'Wide View of the Hangar and Yard',
    'html.garage.wide': 'GARAGE VIEW',
    'html.garage.cockpitTitle': 'Preview Cabin & Mirrors',
    'html.garage.cockpit': 'INTERIOR',
    'html.garage.copilotTitle': 'Add a Test Passenger to the Front Seat',
    'html.garage.copilot': '+ PREVIEW PASSENGER',
    'html.garage.kicker': '2035 VEHICLE HANGAR & MODS',
    'html.garage.head': 'VEHICLE GARAGE',
    'html.garage.closeTitle': 'Go Out to the Base Yard',
    'html.garage.close': 'LEAVE GARAGE',
    'html.garage.secVehicles': 'VEHICLES & UNLOCKS',
    'html.garage.secMods': 'MODS & UPGRADE PARTS',
    'html.garage.secPaint': 'BODY PAINT COLOR',

    // Science Cabin
    'html.cabin.sciRole': '· Lead Researcher',
    'html.cabin.kicker': '2035 SCIENCE WORKSHOP & HQ',
    'html.cabin.head': 'CABIN & BASE',
    'html.cabin.closeTitle': 'Go Back to Walking Around the Cabin',
    'html.cabin.close': 'LEAVE WORKBENCH',
    'html.cabin.tabBase': 'BASE UPGRADES',
    'html.cabin.tabLevels': 'RUN LEVELS',
    'html.cabin.exitYard': 'OUT TO YARD & GARAGE',

    // Skills & key bindings
    'html.skills.kicker': 'SKILL LOADOUT (MAX 4 / MODE)',
    'html.skills.head': 'SKILLS & KEY BINDINGS',
    'html.skills.done': 'DONE',
    'html.skills.tabVehicle': 'VEHICLE MODE (4/4)',
    'html.skills.tabFoot': 'ON-FOOT MODE (4/4)',
    'html.skills.presetNum': 'BIND 1-2-3-4',
    'html.skills.presetNumTitle': 'Bind the active mode’s 4 slots to keys 1-2-3-4',
    'html.skills.presetRec': 'RECOMMENDED',
    'html.skills.presetRecTitle': 'Recommended skill and key layout for this mode',
    'html.skills.reset': 'RESET ALL',
    'html.skills.resetTitle': 'Reset all modes to factory defaults',
    'html.skills.keyHint':
      'Bindable keys: <strong>1–5</strong>, <strong>SHIFT</strong>, <strong>SPACE</strong>, <strong>Q T G H K V X Z B</strong> · (<strong>E</strong>: Get In/Out, <strong>R</strong>: Vehicle Repair)',

    // Bite transition
    'html.bite.ham': 'CHOMP!',
  },
};
