import { VEHICLE_MODELS, VEHICLE_UPGRADES } from '../config.js';
import {
  BASE_STAGES,
  LEVELS,
  addMaterials,
  canAfford,
  createEmptyMaterials,
  getLevelStatus,
  getNextBaseStage,
  getUpgradeStatus,
  getVehicleUnlockStatus,
  subtractMaterials,
} from '../data/progressionCatalog.js';

const STORAGE_KEY = 'vadi_kacisi_save_v1';
// Okunamayan ya da daha yeni sürümden gelen kayıt silinmeden önce buraya kopyalanır
const BACKUP_KEY = 'vadi_kacisi_save_v1_yedek';
export const SAVE_VERSION = 1;
const SUPPORTED_LANGUAGES = ['tr', 'en'];

// Erişilebilirlik seçenekleri (ayarlar ekranındaki düğmelerle birebir)
export const SHAKE_LEVELS = [1, 0.4, 0];
export const UI_SCALES = [1, 1.15, 1.3];
export const COLOR_MODES = ['standard', 'cb'];
export const TOUCH_MODES = ['auto', 'on', 'off'];

/**
 * İlk açılışta oyun dili tarayıcının / işletim sisteminin diline göre seçilir (Faz 6.2):
 * Türkçe sistemde Türkçe, diğerlerinde İngilizce. Sonra oyuncunun seçimi kayıtta saklanır.
 */
export function detectBrowserLanguage() {
  try {
    const nav = globalThis.navigator;
    const list = [...(nav?.languages || []), nav?.language].filter(Boolean).map((l) => String(l).toLowerCase());
    if (!list.length) return 'tr';
    return list[0].startsWith('tr') ? 'tr' : 'en';
  } catch {
    return 'tr';
  }
}

function createDefaultAccessibility() {
  return { shake: 1, reduceMotion: false, uiScale: 1, colorMode: 'standard', touch: 'auto', showFps: false };
}

function sanitizeAccessibility(raw) {
  const a = createDefaultAccessibility();
  if (!raw || typeof raw !== 'object') return a;
  if (SHAKE_LEVELS.includes(raw.shake)) a.shake = raw.shake;
  a.reduceMotion = raw.reduceMotion === true;
  if (UI_SCALES.includes(raw.uiScale)) a.uiScale = raw.uiScale;
  if (COLOR_MODES.includes(raw.colorMode)) a.colorMode = raw.colorMode;
  if (TOUCH_MODES.includes(raw.touch)) a.touch = raw.touch;
  a.showFps = raw.showFps === true;
  return a;
}

/**
 * Eski sürüm kayıtları güncel biçime taşır. Yeni alan eklenip eskisi değiştiğinde
 * buraya `if (v < 2) { ...; v = 2; }` biçiminde bir adım eklenir.
 */
function migrateSave(raw) {
  const v = Number(raw.version) || 1;
  // (şimdilik göç adımı yok — sürüm 1 güncel)
  raw.version = v;
  return raw;
}
// Aynı bölüm tekrar bitirildiğinde verilen bölüm ödülü oranı (ilk bitiriş = 1)
export const REPEAT_CLEAR_REWARD_SCALE = 0.25;

const DEFAULT_STARTER_MATERIALS = {
  scrap: 2,
  metal: 0,
  parts: 0,
  fuel: 1,
};

function createDefaultUpgradeMap() {
  const map = {};
  for (const u of VEHICLE_UPGRADES) {
    map[u.id] = false;
  }
  return map;
}

export function createDefaultSaveState() {
  return {
    version: 1,
    difficulty: 'normal',
    graphicsQuality: 'medium',
    language: 'tr',
    accessibility: createDefaultAccessibility(),
    tutorialDone: false,
    baseUnlocked: false,
    baseLevel: 1,
    materials: createEmptyMaterials(DEFAULT_STARTER_MATERIALS),
    unlockedVehicles: ['pickup'],
    unlockedUpgrades: [],
    selectedModelId: 'pickup',
    selectedUpgrades: createDefaultUpgradeMap(),
    selectedPaintHex: VEHICLE_MODELS[0]?.defaultColor ?? 0xd97925,
    completedLevels: [],
    selectedLevelId: LEVELS[0]?.id ?? 'level_1',
    rescuedRoster: [],
    lastRun: null,
    stats: createDefaultStats(),
    // Başarımlar (Faz 4.4): { [id]: açılma zamanı (ms) }
    achievements: {},
    // Bölüm başına en hızlı bitiriş süresi (sn)
    bestTimes: {},
    // Bölüm başına en iyi yıldız sayısı 0–3 (Faz 4.11)
    bestStars: {},
    // Bulunan telsiz kayıtları (Faz 6.5)
    radioLogs: [],
    // Günlük meydan okuma (Faz 4.6)
    daily: createDefaultDaily(),
  };
}

function createDefaultDaily() {
  return { date: '', bestScore: 0, attempts: 0, completed: false, streak: 0, lastCompletedDate: '', totalCompleted: 0 };
}

function createDefaultStats() {
  return {
    totalRuns: 0,
    totalExtractions: 0,
    totalCompletions: 0,
    totalRescued: 0,
    bestReputation: 50,
    // Faz 4.4 ile eklenenler
    totalDeaths: 0,
    zombiesDowned: 0,
    bestRunZombies: 0,
    distanceM: 0,
    pickups: 0,
    nitroUses: 0,
    playTimeSec: 0,
    // Faz 4.13: tamamlanan yan görev sayısı
    sideObjectives: 0,
    // Faz 6.4: KABUS zorlukta bitirilen bölüm sayısı
    nightmareClears: 0,
  };
}

const nonNeg = (v) => Math.max(0, Math.floor(Number(v) || 0));

function sanitizeSaveState(raw) {
  const base = createDefaultSaveState();
  if (!raw || typeof raw !== 'object') return base;

  const maxBaseLv = BASE_STAGES.length;
  if (['easy', 'normal', 'hard', 'nightmare'].includes(raw.difficulty)) {
    base.difficulty = raw.difficulty;
  }
  if (['low', 'medium', 'high'].includes(raw.graphicsQuality)) {
    base.graphicsQuality = raw.graphicsQuality;
  }
  if (SUPPORTED_LANGUAGES.includes(raw.language)) {
    base.language = raw.language;
  }
  base.accessibility = sanitizeAccessibility(raw.accessibility);
  // Alan eski kayıtlarda yok: daha önce en az bir sefer oynamış oyuncuya öğretici gösterilmez
  base.tutorialDone =
    typeof raw.tutorialDone === 'boolean' ? raw.tutorialDone : Number(raw.stats?.totalRuns) > 0;
  base.version = SAVE_VERSION;
  base.baseLevel = Math.min(maxBaseLv, Math.max(1, Math.floor(Number(raw.baseLevel) || 1)));
  base.materials = createEmptyMaterials(raw.materials || DEFAULT_STARTER_MATERIALS);

  const validVehicles = new Set(VEHICLE_MODELS.map((v) => v.id));
  const unlockedVeh = new Set(['pickup']);
  if (Array.isArray(raw.unlockedVehicles)) {
    raw.unlockedVehicles.forEach((id) => {
      if (validVehicles.has(id)) unlockedVeh.add(id);
    });
  }
  base.unlockedVehicles = Array.from(unlockedVeh);

  const validUpgrades = new Set(VEHICLE_UPGRADES.map((u) => u.id));
  const unlockedUps = new Set();
  if (Array.isArray(raw.unlockedUpgrades)) {
    raw.unlockedUpgrades.forEach((id) => {
      if (validUpgrades.has(id)) unlockedUps.add(id);
    });
  }
  base.unlockedUpgrades = Array.from(unlockedUps);

  base.selectedModelId = unlockedVeh.has(raw.selectedModelId) ? raw.selectedModelId : 'pickup';

  const upMap = createDefaultUpgradeMap();
  if (raw.selectedUpgrades && typeof raw.selectedUpgrades === 'object') {
    for (const id of validUpgrades) {
      upMap[id] = Boolean(raw.selectedUpgrades[id]) && unlockedUps.has(id);
    }
  }
  base.selectedUpgrades = upMap;

  if (Number.isFinite(raw.selectedPaintHex)) {
    base.selectedPaintHex = Number(raw.selectedPaintHex);
  }

  const validLevels = new Set(LEVELS.map((l) => l.id));
  if (Array.isArray(raw.completedLevels)) {
    base.completedLevels = Array.from(new Set(raw.completedLevels.filter((id) => validLevels.has(id))));
  }

  // Base is discovered & unlocked at the end of Level 1 (preserve explicit flag or derive from Level 1 completion)
  if (typeof raw.baseUnlocked === 'boolean') {
    base.baseUnlocked = raw.baseUnlocked || base.completedLevels.includes('level_1');
  } else {
    base.baseUnlocked = base.completedLevels.includes('level_1');
  }

  if (validLevels.has(raw.selectedLevelId) && getLevelStatus(raw.selectedLevelId, base).unlocked) {
    base.selectedLevelId = raw.selectedLevelId;
  } else {
    base.selectedLevelId = LEVELS[0]?.id ?? 'level_1';
  }

  if (Array.isArray(raw.rescuedRoster)) {
    base.rescuedRoster = raw.rescuedRoster.filter((n) => typeof n === 'string' && n.trim().length > 0).slice(0, 60);
  }

  if (raw.lastRun && typeof raw.lastRun === 'object') {
    const lr = raw.lastRun;
    base.lastRun = {
      levelId: validLevels.has(lr.levelId) ? lr.levelId : base.selectedLevelId,
      levelName: typeof lr.levelName === 'string' ? lr.levelName : '',
      outcome: ['completed', 'extracted', 'failed'].includes(lr.outcome) ? lr.outcome : 'failed',
      rescuedCount: Math.max(0, Math.floor(Number(lr.rescuedCount) || 0)),
      rescuedNames: Array.isArray(lr.rescuedNames)
        ? lr.rescuedNames.filter((n) => typeof n === 'string' && n.trim().length > 0).slice(0, 20)
        : [],
      bankedMaterials: createEmptyMaterials(lr.bankedMaterials),
      reputation: Math.max(0, Math.floor(Number(lr.reputation) || 50)),
      runTimeSec: Math.max(0, Math.floor(Number(lr.runTimeSec) || 0)),
    };
  }

  if (raw.stats && typeof raw.stats === 'object') {
    for (const key of Object.keys(base.stats)) {
      if (raw.stats[key] !== undefined) base.stats[key] = nonNeg(raw.stats[key]);
    }
    if (raw.stats.bestReputation === undefined) base.stats.bestReputation = 50;
  }
  if (Array.isArray(raw.radioLogs)) {
    base.radioLogs = Array.from(new Set(raw.radioLogs.filter((id) => typeof id === 'string' && /^log_\d{1,3}$/.test(id)))).slice(0, 100);
  }
  if (raw.achievements && typeof raw.achievements === 'object') {
    for (const [id, ts] of Object.entries(raw.achievements)) {
      if (typeof id === 'string' && Number(ts) > 0) base.achievements[id] = Number(ts);
    }
  }
  if (raw.daily && typeof raw.daily === 'object') {
    const d = raw.daily;
    const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
    base.daily = {
      date: isDate(d.date) ? d.date : '',
      bestScore: nonNeg(d.bestScore),
      attempts: nonNeg(d.attempts),
      completed: d.completed === true,
      streak: nonNeg(d.streak),
      lastCompletedDate: isDate(d.lastCompletedDate) ? d.lastCompletedDate : '',
      totalCompleted: nonNeg(d.totalCompleted),
    };
  }
  if (raw.bestTimes && typeof raw.bestTimes === 'object') {
    for (const [id, sec] of Object.entries(raw.bestTimes)) {
      if (Number(sec) > 0) base.bestTimes[id] = Math.round(Number(sec));
    }
  }
  if (raw.bestStars && typeof raw.bestStars === 'object') {
    for (const [id, n] of Object.entries(raw.bestStars)) {
      const v = Math.round(Number(n));
      if (v > 0) base.bestStars[id] = Math.min(3, v);
    }
  }

  return base;
}

export class SaveManager {
  constructor() {
    this.state = this.load();
  }

  load() {
    /** 'corrupt' | 'newer' | null — oyun açılışında oyuncuya bildirilir */
    this.loadIssue = null;
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return createDefaultSaveState();
    }
    if (!raw) {
      const fresh = createDefaultSaveState();
      fresh.language = detectBrowserLanguage();
      this.save(fresh);
      return fresh;
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('kayıt nesne değil');
    } catch {
      // Eskiden burada sessizce sıfırlanıyordu; şimdi önce yedek alınır
      this._backupRaw(raw);
      this.loadIssue = 'corrupt';
      return createDefaultSaveState();
    }
    if ((Number(parsed.version) || 1) > SAVE_VERSION) {
      // Daha yeni bir sürümün kaydı: tanımadığımız alanlar kaybolmasın diye yedekle
      this._backupRaw(raw);
      this.loadIssue = 'newer';
    }
    return sanitizeSaveState(migrateSave(parsed));
  }

  _backupRaw(raw) {
    try {
      window.localStorage.setItem(BACKUP_KEY, raw);
    } catch {
      // Depolama dolu / gizli mod: yedek alınamadı
    }
  }

  save(nextState = this.state) {
    this.state = sanitizeSaveState(nextState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
    return this.state;
  }

  reset() {
    const fresh = createDefaultSaveState();
    return this.save(fresh);
  }

  /** Kaydı dosyaya yazmak için JSON metni (Faz 6.2). */
  exportJson() {
    return JSON.stringify({ ...this.state, exportedAt: new Date().toISOString() }, null, 2);
  }

  /**
   * Dosyadan gelen kaydı yükler. Önce mevcut kayıt yedek anahtarına alınır.
   * @returns {{ ok: boolean, reason?: 'parse' | 'invalid' | 'newer' }}
   */
  importJson(text) {
    let parsed;
    try {
      parsed = JSON.parse(String(text || ''));
    } catch {
      return { ok: false, reason: 'parse' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || typeof parsed.version !== 'number') {
      return { ok: false, reason: 'invalid' };
    }
    if (parsed.version > SAVE_VERSION) return { ok: false, reason: 'newer' };
    delete parsed.exportedAt;
    this._backupRaw(JSON.stringify(this.state));
    this.save(sanitizeSaveState(migrateSave(parsed)));
    return { ok: true };
  }

  upgradeBase() {
    const nextStage = getNextBaseStage(this.state.baseLevel);
    if (!nextStage) return { ok: false, reason: 'max_level' };
    if (!canAfford(this.state.materials, nextStage.upgradeCost)) {
      return { ok: false, reason: 'insufficient_materials' };
    }
    this.state.materials = subtractMaterials(this.state.materials, nextStage.upgradeCost);
    this.state.baseLevel = nextStage.level;
    this.save();
    return { ok: true, stage: nextStage };
  }

  unlockVehicle(modelId) {
    const status = getVehicleUnlockStatus(modelId, this.state);
    if (status.unlocked) return { ok: false, reason: 'already_unlocked' };
    if (!status.minBaseMet) return { ok: false, reason: 'base_level_low', required: status.rule.minBaseLevel };
    if (status.missingLevels.length > 0) return { ok: false, reason: 'missing_levels', missing: status.missingLevels };
    if (!status.affordable) return { ok: false, reason: 'insufficient_materials' };

    this.state.materials = subtractMaterials(this.state.materials, status.rule.cost);
    if (!this.state.unlockedVehicles.includes(modelId)) {
      this.state.unlockedVehicles.push(modelId);
    }
    this.state.selectedModelId = modelId;
    const spec = VEHICLE_MODELS.find((m) => m.id === modelId);
    if (spec) this.state.selectedPaintHex = spec.defaultColor;
    this.save();
    return { ok: true, modelId };
  }

  selectVehicle(modelId) {
    const status = getVehicleUnlockStatus(modelId, this.state);
    if (!status.unlocked) return { ok: false, reason: 'locked', status };
    this.state.selectedModelId = modelId;
    const spec = VEHICLE_MODELS.find((m) => m.id === modelId);
    if (spec) this.state.selectedPaintHex = spec.defaultColor;
    this.save();
    return { ok: true };
  }

  craftUpgrade(upgradeId) {
    const status = getUpgradeStatus(upgradeId, this.state);
    if (status.unlocked) return { ok: false, reason: 'already_unlocked' };
    if (!status.minBaseMet) return { ok: false, reason: 'base_level_low', required: status.rule.minBaseLevel };
    if (!status.affordable) return { ok: false, reason: 'insufficient_materials' };

    this.state.materials = subtractMaterials(this.state.materials, status.rule.cost);
    if (!this.state.unlockedUpgrades.includes(upgradeId)) {
      this.state.unlockedUpgrades.push(upgradeId);
    }
    this.state.selectedUpgrades[upgradeId] = true;
    this.save();
    return { ok: true, upgradeId };
  }

  toggleUpgrade(upgradeId) {
    const status = getUpgradeStatus(upgradeId, this.state);
    if (!status.unlocked) return { ok: false, reason: 'locked', status };
    this.state.selectedUpgrades[upgradeId] = !this.state.selectedUpgrades[upgradeId];
    this.save();
    return { ok: true, active: this.state.selectedUpgrades[upgradeId] };
  }

  setPaintColor(hex) {
    this.state.selectedPaintHex = hex;
    this.save();
  }

  setDifficulty(id) {
    if (!['easy', 'normal', 'hard', 'nightmare'].includes(id)) return false;
    this.state.difficulty = id;
    this.save();
    return true;
  }

  /** Erişilebilirlik ayarlarından yalnızca verilen alanları değiştirir. */
  setAccessibility(patch = {}) {
    this.state.accessibility = sanitizeAccessibility({ ...this.state.accessibility, ...patch });
    this.save();
    return this.state.accessibility;
  }

  /**
   * Bir seferin (ya da kontrol noktasına kadarki parçasının) sayaçlarını ömür boyu
   * istatistiklere ekler. Kaydetmez; ardından commitRunOutcome çağrılır.
   */
  addRunStats(run = {}) {
    const s = this.state.stats;
    s.zombiesDowned += nonNeg(run.zombies);
    s.bestRunZombies = Math.max(s.bestRunZombies, nonNeg(run.zombiesTotal ?? run.zombies));
    s.distanceM += nonNeg(run.distance);
    s.pickups += nonNeg(run.pickups);
    s.nitroUses += nonNeg(run.nitroUses);
    s.playTimeSec += nonNeg(run.time);
    if (run.outcome === 'failed') s.totalDeaths += 1;
    if (run.outcome === 'completed' && run.levelId && run.totalTime > 0) {
      const prev = this.state.bestTimes[run.levelId];
      const sec = Math.round(run.totalTime);
      if (!prev || sec < prev) this.state.bestTimes[run.levelId] = sec;
    }
  }

  /**
   * Bölümün en iyi yıldızını günceller (kaydetmez; ardından commitRunOutcome kaydeder).
   * @returns {{ prev: number, best: number, improved: boolean }}
   */
  recordStars(levelId, stars) {
    if (!levelId) return { prev: 0, best: 0, improved: false };
    const prev = this.state.bestStars[levelId] || 0;
    const n = Math.max(0, Math.min(3, Math.round(Number(stars) || 0)));
    if (n > prev) this.state.bestStars[levelId] = n;
    return { prev, best: Math.max(prev, n), improved: n > prev };
  }

  /** Telsiz kaydını arşive ekler ve hemen kaydeder. Yeni bulunduysa true döner. */
  addRadioLog(id) {
    if (typeof id !== 'string' || !/^log_\d{1,3}$/.test(id)) return false;
    if (this.state.radioLogs.includes(id)) return false;
    this.state.radioLogs.push(id);
    this.save();
    return true;
  }

  /** Tüm bölümlerdeki toplam en iyi yıldız */
  getTotalStars() {
    return Object.values(this.state.bestStars || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  }

  /** Günlük kaydı bugüne ait değilse sıfırlar (seri korunur) ve döner. */
  getDaily(today) {
    const d = this.state.daily;
    if (d.date !== today) {
      d.date = today;
      d.bestScore = 0;
      d.attempts = 0;
      d.completed = false;
    }
    return d;
  }

  /**
   * Günlük meydan okuma sonucunu kaydeder. Günün ilk başarılı bitirişinde ödül
   * malzemeleri verilir ve seri (art arda gün) güncellenir.
   */
  recordDailyResult({ today, yesterday, score, success, reward }) {
    const d = this.getDaily(today);
    d.attempts += 1;
    const isBest = score > d.bestScore;
    if (isBest) d.bestScore = score;
    let rewarded = null;
    if (success && !d.completed) {
      d.completed = true;
      d.totalCompleted += 1;
      d.streak = d.lastCompletedDate === yesterday ? d.streak + 1 : 1;
      d.lastCompletedDate = today;
      rewarded = createEmptyMaterials(reward);
      this.state.materials = addMaterials(this.state.materials, rewarded);
    }
    this.save();
    return { isBest, best: d.bestScore, streak: d.streak, rewarded };
  }

  /** Başarımları açık olarak işaretler; yeni açılanları döner. */
  unlockAchievements(ids = []) {
    const fresh = ids.filter((id) => !this.state.achievements[id]);
    if (!fresh.length) return fresh;
    const now = Date.now();
    for (const id of fresh) this.state.achievements[id] = now;
    this.save();
    return fresh;
  }

  setTutorialDone(done) {
    this.state.tutorialDone = !!done;
    this.save();
  }

  setLanguage(id) {
    if (!SUPPORTED_LANGUAGES.includes(id)) return false;
    this.state.language = id;
    this.save();
    return true;
  }

  setGraphicsQuality(q) {
    if (!['low', 'medium', 'high'].includes(q)) return false;
    this.state.graphicsQuality = q;
    this.save();
    return true;
  }

  selectLevel(levelId) {
    const status = getLevelStatus(levelId, this.state);
    if (!status.unlocked) return { ok: false, reason: 'locked', status };
    this.state.selectedLevelId = levelId;
    this.save();
    return { ok: true };
  }

  commitRunOutcome({
    levelId,
    levelName = '',
    outcome,
    runLoot = {},
    completionReward = {},
    rescuedCount = 0,
    rescuedNames = [],
    reputation = 50,
    runTimeSec = 0,
    countRun = true,
  }) {
    // Kontrol noktasından devam edilen sefer ikinci kez sayılmasın
    if (countRun) this.state.stats.totalRuns += 1;

    let banked = createEmptyMaterials();
    let bonusReward = createEmptyMaterials();
    let newlyUnlockedBase = false;
    const cleanNames = Array.isArray(rescuedNames)
      ? rescuedNames.filter((n) => typeof n === 'string' && n.trim().length > 0)
      : [];

    if (outcome === 'completed') {
      const isFirstClear = !this.state.completedLevels.includes(levelId);
      if (isFirstClear) {
        this.state.completedLevels.push(levelId);
      }
      if (levelId === 'level_1' && !this.state.baseUnlocked) {
        this.state.baseUnlocked = true;
        newlyUnlockedBase = true;
      }
      // Bölüm ödülünün tamamı yalnızca ilk bitirişte verilir; tekrar bitirişlerde
      // dörtte biri (aynı bölümü tekrar oynayarak sınırsız malzeme toplanmasın).
      const rewardScale = isFirstClear ? 1 : REPEAT_CLEAR_REWARD_SCALE;
      const scaledReward = {};
      for (const [id, amount] of Object.entries(completionReward || {})) {
        scaledReward[id] = Math.floor((Number(amount) || 0) * rewardScale);
      }
      bonusReward = createEmptyMaterials(scaledReward);
      const totalGain = addMaterials(runLoot, bonusReward);
      this.state.materials = addMaterials(this.state.materials, totalGain);
      banked = totalGain;
      this.state.stats.totalCompletions += 1;
      this.state.stats.totalRescued += rescuedCount;
      this.state.stats.bestReputation = Math.max(this.state.stats.bestReputation, reputation);
      this.state.rescuedRoster = Array.from(new Set([...(this.state.rescuedRoster || []), ...cleanNames]));
      this.state.lastRun = {
        levelId,
        levelName,
        outcome,
        rescuedCount,
        rescuedNames: cleanNames,
        bankedMaterials: banked,
        reputation,
        runTimeSec: Math.round(runTimeSec),
      };
    } else if (outcome === 'extracted') {
      banked = createEmptyMaterials(runLoot);
      this.state.materials = addMaterials(this.state.materials, banked);
      this.state.stats.totalExtractions += 1;
      this.state.stats.totalRescued += rescuedCount;
      this.state.stats.bestReputation = Math.max(this.state.stats.bestReputation, reputation);
      this.state.rescuedRoster = Array.from(new Set([...(this.state.rescuedRoster || []), ...cleanNames]));
      this.state.lastRun = {
        levelId,
        levelName,
        outcome,
        rescuedCount,
        rescuedNames: cleanNames,
        bankedMaterials: banked,
        reputation,
        runTimeSec: Math.round(runTimeSec),
      };
    } else {
      // Failed/defeated mid-run: unextracted cargo is lost, previously banked Base stash remains intact
      banked = createEmptyMaterials();
      this.state.lastRun = {
        levelId,
        levelName,
        outcome: 'failed',
        rescuedCount: 0,
        rescuedNames: [],
        bankedMaterials: banked,
        reputation,
        runTimeSec: Math.round(runTimeSec),
      };
    }

    this.save();
    return { banked, bonusReward, newlyUnlockedBase, state: this.state };
  }
}
