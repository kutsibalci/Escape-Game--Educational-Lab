// Faz 4.9 sözlük parçası: src/main.js 1–2950. satırlar.
// Anahtarlar 'mainA.' ile başlar; her anahtar hem tr hem en içinde olmalı.
export default {
  tr: {
    // Garaj boya renkleri
    'mainA.swatch.desertOchre': 'Çöl Okra',
    'mainA.swatch.forestGreen': 'Orman Yeşili',
    'mainA.swatch.polarTeal': 'Kutup Turkuaz',
    'mainA.swatch.rescueRed': 'Kurtarma Kırmızısı',
    'mainA.swatch.tacticalGrey': 'Taktik Gri',
    'mainA.swatch.sandBeige': 'Kum Beji',

    'mainA.common.on': 'AÇIK',
    'mainA.common.off': 'KAPALI',

    // Yetenek & tuş penceresi
    'mainA.skills.bindCancelled': 'Tuş ataması iptal edildi.',
    'mainA.skills.keyInvalid': 'Bu tuş atanamaz.',
    'mainA.skills.keySwapped': '[{key}] atandı ({other} ile yer değiştirildi).',
    'mainA.skills.keyUpdated': 'Slot {n} tuşu [{key}] olarak güncellendi.',
    'mainA.skills.presetNumeric': 'Aktif modun 4 slotu 1-2-3-4 tuşlarına atandı.',
    'mainA.skills.presetRecommended': 'Bu mod için önerilen yetenek ve tuş düzeni yüklendi.',
    'mainA.skills.resetAll': 'Tüm modların yetenek ve tuş atamaları sıfırlandı.',
    'mainA.skills.slotSkill': 'Slot {n} -> {skill}',
    'mainA.skills.pressKeyFor': 'Slot {n} için atamak istediğin tuşa bas (ESC: iptal)...',
    'mainA.skills.noteVehicle':
      '<strong>Araç Modu (En Fazla 4 Yetenek):</strong> Sürüş sırasında yalnızca bu 4 yetenek aktiftir. ' +
      '<strong>Araç içindeyken araç tamir edilemez</strong> — tamir için araçtan inip aracın yanında <strong>[R]</strong> kullanmalısın.',
    'mainA.skills.noteFoot':
      '<strong>Yaya Modu (En Fazla 4 Yetenek):</strong> Araç yanına geldiğinde ekranda <strong>(E) Araca Bin</strong> ve hasar varsa <strong>(R) Tamir Et</strong> dairesi belirir. ' +
      'Vana, kazazede ve ters araç etkileşimleri <strong>[F]</strong> tuşundadır.',
    'mainA.skills.noteShift': '<em>(Not: SHIFT şu an bir yeteneğe atandığı için yaya koşusu devre dışıdır.)</em>',
    'mainA.skills.slotAria': 'Slot {n} yeteneği',
    'mainA.skills.kindHold': 'BASILI TUT',
    'mainA.skills.kindPress': 'BAS',
    'mainA.skills.listening': 'TUŞA BAS...',

    // HUD yetenek barı
    'mainA.skillBar.vehicleTitle': 'ARAÇ YETENEKLERİ',
    'mainA.skillBar.footTitle': 'YAYA YETENEKLERİ',
    'mainA.skillBar.hold': 'TUT',
    'mainA.skillBar.siren': 'SİREN',
    'mainA.skillBar.tired': 'YORGUN',
    'mainA.skillBar.ready': 'HAZIR',
    'mainA.toast.wipers': 'Silecekler: {state}',

    // Kokpit kamerası
    'mainA.cockpit.centered': 'Kokpit bakışı ortalandı.',
    'mainA.cockpit.zoomIn': 'Kokpit Bakışı Yakınlaştırıldı ({fov}°)',
    'mainA.cockpit.zoomOut': 'Kokpit Bakışı Genişletildi ({fov}°)',

    // Ses & saat
    'mainA.audio.engineSample': 'Motor sesi: Gerçek MP3',
    'mainA.audio.engineSynth': 'Motor sesi: Prosedürel EV Synth',
    'mainA.time.toast': 'Günün Zamanı: {label} ({clock})',

    // Garaj önizleme
    'mainA.garage.cockpitPreview': 'İç kabin önizleme: Oklar veya Fare ile etrafa bak!',
    'mainA.garage.testPassengerAdded': 'Test yolcusu bindirildi ({n}/{cap}). İç kabin veya arkadan gör!',
    'mainA.garage.testPassengersCleared': 'Test yolcuları sıfırlandı.',

    // Yaya ölüm sebepleri
    'mainA.death.hordeWreckedCar':
      'Sürü aracına yetişip onu parçaladı; yaya kalınca enfekteler seni durdurdu. Sürü her saniye yaklaşır, aracı hareket halinde tut.',
    'mainA.death.brokeDown':
      'Araç bozulunca yaya kaldın ve enfekteler seni durdurdu. Aracın yanında {repair} kullanmayı ya da Kaçınma, Şişe ve Ateş Çemberi ile mesafe korumayı dene.',
    'mainA.death.hordeCaught': 'Sürü sana yetişti. Durmadan ilerle; sürü her saniye biraz daha yaklaşır.',
    'mainA.death.onFoot':
      'Yaya mücadele sırasında enfekteler seni durdurdu. Yaya yetenek barındaki Kaçınma, Şişe, Medkit ve Ateş Çemberi ile mesafeni koru.',
    'mainA.repairHint': '[R] Tamir Et',

    // Ana menü tuş özeti
    'mainA.keys.driveWalk': 'Sürüş / Yürüyüş',
    'mainA.keys.enterRepairInteract': 'İn-Bin / Araç Tamiri / Etkileşim',
    'mainA.keys.vehicle': 'ARAÇ (4)',
    'mainA.keys.foot': 'YAYA (4)',
    'mainA.keys.camFireRadio': 'Kamera / Ateş Çemberi (yaya) / Ekip Telsizi',
    'mainA.keys.pauseSound': 'Duraklat / Ses',

    // Zorluk & menü
    'mainA.diff.toast': 'Zorluk: {label} ({tag})',
    'mainA.diff.chip': 'ZORLUK: {label}',
    'mainA.diff.chipTitle': 'Zorluk: {label} — {desc}',
    'mainA.menu.levelN': 'Bölüm {n}',
    'mainA.menu.baseUndiscovered': 'Keşfedilmedi',
    'mainA.loading.level': 'SEFER HARİTASI HAZIRLANIYOR',
    'mainA.loading.base': 'ANA ÜS VE GARAJ HAZIRLANIYOR',

    // Sefer başlangıcı / iptal / duraklatma
    'mainA.run.started': '{level} başladı ({vehicle}).',
    'mainA.run.onTheRoad': '{level} — {vehicle} yolda! ({time} · {clock} · Sürtünme x{friction})',
    'mainA.run.resumed': 'Kaçışa devam ediliyor.',
    'mainA.run.abortLootLost': 'Görev iptal edildi — tahliye edilmeyen sefer ganimeti kaybedildi.',
    'mainA.run.abortToMenu': 'Görev iptal edildi — ana menüye dönüldü.',
    'mainA.pause.zone': 'Bölge: {zone}',

    // Üs
    'mainA.base.discovered': 'Yeni Ana Üs Keşfedildi! Bölüm 1 ganimetleri depoya aktarıldı{parts}{rescued}.',
    'mainA.base.rescuedJoined': '{n} kurtulan üsse katıldı',
    'mainA.base.welcome':
      '{stage} (Üs Lv.{lvl}) — Kulübeye (Dr. Selin) gir, Garaj Tezgahında [F] aracı modifiye et veya [E] ile araca bin.',
    'mainA.base.gotOut': 'Araçtan indin. Soldaki Kulübeye veya Garaj Tezgahına yürüyebilirsin.',
    'mainA.base.gotIn': '{vehicle} aracına bindin! Kuzey Kapısından sürerek sefere çık.',
    'mainA.base.tooFar': 'Araca binmek için biraz daha yaklaş.',
    'mainA.base.needVehicle': 'Sefere çıkmak için önce [E] ile garajdaki aracına binmelisin!',
    'mainA.base.calloutCabin': 'BİLİM KULÜBESİ (İÇ MEKAN)',
    'mainA.base.calloutGarage': 'ARAÇ GARAJI (ARABALAR)',
    'mainA.base.calloutGate': 'SEFER ÇIKIŞ KAPISI',
    'mainA.base.promptCabinDoor': 'Bilim Kulübesi (İç Mekan) — [F] veya Kapıdan İçeri Gir',
    'mainA.base.promptGarageBench': 'Araç Garajı Tezgahı — [F] Araç Seç / Kilit Aç / Modifiye Et',
    'mainA.base.promptExitGate': '{level} — [F] veya İleri Sürerek Seferi Başlat',
    'mainA.base.promptGateOnFoot': 'Kuzey Sefer Kapısı — Sefere çıkmak için önce [E] ile aracına bin',
    'mainA.base.promptEnterVehicle': '{vehicle} aracına binmek için [E] tuşuna bas',

    // HUD (üs / kulübe)
    'mainA.hud.getOut': 'İN',
    'mainA.hud.getIn': 'BİN',
    'mainA.hud.modeBaseFoot': 'ÜS / YAYA',
    'mainA.hud.modeCabin': 'KULÜBE',
    'mainA.hud.speed': '{n} KM/S',

    // Bilim Kulübesi
    'mainA.cabin.entered': 'Bilim Kulübesine girdin. Dr. Selin Demir tezgahın başında!',
    'mainA.cabin.exitedToYard': 'Üs Avlusuna çıktın. Sağdaki Garajda aracını hazırlayıp sefere çıkabilirsin.',
    'mainA.cabin.calloutScientist': 'DR. SELİN · BİLİM ATÖLYESİ',
    'mainA.cabin.calloutExit': 'AVLÜYA ÇIKIŞ KAPISI',
    'mainA.cabin.promptScientist': 'Dr. Selin Demir — [F] Üs Geliştirme &amp; Sefer Planı',
    'mainA.cabin.promptExit': 'Kulübe Çıkış Kapısı — [F] veya Yürüyerek Üs Avlusuna Çık',
  },
  en: {
    // Garage paint colors
    'mainA.swatch.desertOchre': 'Desert Ochre',
    'mainA.swatch.forestGreen': 'Forest Green',
    'mainA.swatch.polarTeal': 'Polar Teal',
    'mainA.swatch.rescueRed': 'Rescue Red',
    'mainA.swatch.tacticalGrey': 'Tactical Grey',
    'mainA.swatch.sandBeige': 'Sand Beige',

    'mainA.common.on': 'ON',
    'mainA.common.off': 'OFF',

    // Skills & keys modal
    'mainA.skills.bindCancelled': 'Key binding cancelled.',
    'mainA.skills.keyInvalid': 'This key can’t be assigned.',
    'mainA.skills.keySwapped': '[{key}] assigned (swapped with {other}).',
    'mainA.skills.keyUpdated': 'Slot {n} key set to [{key}].',
    'mainA.skills.presetNumeric': 'The active mode’s 4 slots are now on keys 1-2-3-4.',
    'mainA.skills.presetRecommended': 'Recommended skills and key layout loaded for this mode.',
    'mainA.skills.resetAll': 'Skills and key bindings reset for all modes.',
    'mainA.skills.slotSkill': 'Slot {n} -> {skill}',
    'mainA.skills.pressKeyFor': 'Press the key you want for slot {n} (ESC: cancel)...',
    'mainA.skills.noteVehicle':
      '<strong>Vehicle Mode (Up to 4 Skills):</strong> Only these 4 skills are active while driving. ' +
      '<strong>You can’t repair the vehicle from inside</strong> — get out and use <strong>[R]</strong> next to it.',
    'mainA.skills.noteFoot':
      '<strong>On-Foot Mode (Up to 4 Skills):</strong> Near your vehicle, an <strong>(E) Get In</strong> circle appears on screen, plus <strong>(R) Repair</strong> if it’s damaged. ' +
      'Valve, survivor and flipped-vehicle interactions are on <strong>[F]</strong>.',
    'mainA.skills.noteShift': '<em>(Note: SHIFT is bound to a skill, so sprinting on foot is disabled.)</em>',
    'mainA.skills.slotAria': 'Slot {n} skill',
    'mainA.skills.kindHold': 'HOLD',
    'mainA.skills.kindPress': 'PRESS',
    'mainA.skills.listening': 'PRESS A KEY...',

    // HUD skill bar
    'mainA.skillBar.vehicleTitle': 'VEHICLE SKILLS',
    'mainA.skillBar.footTitle': 'ON-FOOT SKILLS',
    'mainA.skillBar.hold': 'HOLD',
    'mainA.skillBar.siren': 'SIREN',
    'mainA.skillBar.tired': 'TIRED',
    'mainA.skillBar.ready': 'READY',
    'mainA.toast.wipers': 'Wipers: {state}',

    // Cockpit camera
    'mainA.cockpit.centered': 'Cockpit view centered.',
    'mainA.cockpit.zoomIn': 'Cockpit View Zoomed In ({fov}°)',
    'mainA.cockpit.zoomOut': 'Cockpit View Widened ({fov}°)',

    // Audio & time
    'mainA.audio.engineSample': 'Engine sound: Real MP3',
    'mainA.audio.engineSynth': 'Engine sound: Procedural EV Synth',
    'mainA.time.toast': 'Time of Day: {label} ({clock})',

    // Garage preview
    'mainA.garage.cockpitPreview': 'Cockpit preview: look around with the arrow keys or mouse!',
    'mainA.garage.testPassengerAdded': 'Test passenger seated ({n}/{cap}). Check the cockpit or the rear view!',
    'mainA.garage.testPassengersCleared': 'Test passengers cleared.',

    // On-foot death reasons
    'mainA.death.hordeWreckedCar':
      'The horde caught your vehicle and tore it apart; once you were on foot, the infected brought you down. The horde gets closer every second — keep the vehicle moving.',
    'mainA.death.brokeDown':
      'Your vehicle broke down, leaving you on foot, and the infected brought you down. Try {repair} next to the vehicle, or keep your distance with Dash, Bottle and Fire Ring.',
    'mainA.death.hordeCaught': 'The horde caught up with you. Keep moving; it gets a little closer every second.',
    'mainA.death.onFoot':
      'The infected brought you down while fighting on foot. Keep your distance with Dash, Bottle, Medkit and Fire Ring from the on-foot skill bar.',
    'mainA.repairHint': '[R] Repair',

    // Main menu key summary
    'mainA.keys.driveWalk': 'Drive / Walk',
    'mainA.keys.enterRepairInteract': 'Get In-Out / Repair / Interact',
    'mainA.keys.vehicle': 'VEHICLE (4)',
    'mainA.keys.foot': 'ON FOOT (4)',
    'mainA.keys.camFireRadio': 'Camera / Fire Ring (on foot) / Crew Radio',
    'mainA.keys.pauseSound': 'Pause / Sound',

    // Difficulty & menu
    'mainA.diff.toast': 'Difficulty: {label} ({tag})',
    'mainA.diff.chip': 'DIFFICULTY: {label}',
    'mainA.diff.chipTitle': 'Difficulty: {label} — {desc}',
    'mainA.menu.levelN': 'Level {n}',
    'mainA.menu.baseUndiscovered': 'Undiscovered',
    'mainA.loading.level': 'PREPARING RUN MAP',
    'mainA.loading.base': 'PREPARING MAIN BASE AND GARAGE',

    // Run start / abort / pause
    'mainA.run.started': '{level} started ({vehicle}).',
    'mainA.run.onTheRoad': '{level} — {vehicle} hits the road! ({time} · {clock} · Friction x{friction})',
    'mainA.run.resumed': 'Resuming the escape.',
    'mainA.run.abortLootLost': 'Mission aborted — loot from the unextracted run was lost.',
    'mainA.run.abortToMenu': 'Mission aborted — back to the main menu.',
    'mainA.pause.zone': 'Zone: {zone}',

    // Base
    'mainA.base.discovered': 'New Main Base Discovered! Level 1 loot moved to storage{parts}{rescued}.',
    'mainA.base.rescuedJoined': '{n} rescued survivors joined the base',
    'mainA.base.welcome':
      '{stage} (Base Lv.{lvl}) — Enter the Cabin (Dr. Selin), modify your vehicle at the Garage Bench with [F], or get in with [E].',
    'mainA.base.gotOut': 'You got out. Walk to the Cabin on the left or the Garage Bench.',
    'mainA.base.gotIn': 'You got in the {vehicle}! Drive through the North Gate to start a run.',
    'mainA.base.tooFar': 'Get a little closer to get in.',
    'mainA.base.needVehicle': 'Get in your vehicle in the garage with [E] before heading out on a run!',
    'mainA.base.calloutCabin': 'SCIENCE CABIN (INDOORS)',
    'mainA.base.calloutGarage': 'VEHICLE GARAGE (CARS)',
    'mainA.base.calloutGate': 'RUN EXIT GATE',
    'mainA.base.promptCabinDoor': 'Science Cabin (Indoors) — [F] or Walk Through the Door',
    'mainA.base.promptGarageBench': 'Vehicle Garage Bench — [F] Select / Unlock / Modify Vehicle',
    'mainA.base.promptExitGate': '{level} — [F] or Drive Forward to Start the Run',
    'mainA.base.promptGateOnFoot': 'North Run Gate — Get in your vehicle with [E] to start a run',
    'mainA.base.promptEnterVehicle': 'Press [E] to get in the {vehicle}',

    // HUD (base / cabin)
    'mainA.hud.getOut': 'EXIT',
    'mainA.hud.getIn': 'ENTER',
    'mainA.hud.modeBaseFoot': 'BASE / ON FOOT',
    'mainA.hud.modeCabin': 'CABIN',
    'mainA.hud.speed': '{n} KM/H',

    // Science Cabin
    'mainA.cabin.entered': 'You entered the Science Cabin. Dr. Selin Demir is at the workbench!',
    'mainA.cabin.exitedToYard': 'You stepped out into the Base Yard. Prep your vehicle in the Garage on the right and head out on a run.',
    'mainA.cabin.calloutScientist': 'DR. SELİN · SCIENCE WORKSHOP',
    'mainA.cabin.calloutExit': 'EXIT TO YARD',
    'mainA.cabin.promptScientist': 'Dr. Selin Demir — [F] Base Upgrades &amp; Run Plan',
    'mainA.cabin.promptExit': 'Cabin Exit Door — [F] or Walk Out to the Base Yard',
  },
};
