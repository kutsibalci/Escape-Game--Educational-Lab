// Günlük meydan okuma (Faz 4.6).
//
// Her gün (yerel tarih) aynı tohumdan şunlar seçilir:
//   - bölüm (oyuncunun açtığı bölümler arasından)
//   - harita yerleşimi ve günün saati (bölüm tohumu yerine günün tohumu)
//   - 1 zorlaştırıcı + 1 ek değiştirici
// Meydan okuma her zaman NORMAL zorluk temelinde oynanır; değiştiriciler onun üstüne
// çarpan olarak eklenir. Sefer sonunda puan hesaplanır, günün en iyisi saklanır.
import { getDifficultyConfig } from '../config.js';
import { LEVELS, getLevelStatus } from '../data/progressionCatalog.js';

/** Zorlaştırıcılar (her gün bunlardan biri kesin gelir). */
const HARD_MODS = [
  { id: 'swift_horde', icon: 'horde', apply: (d) => ({ hordeSpeedMult: d.hordeSpeedMult * 1.2 }) },
  { id: 'crowded', icon: 'zombie', apply: (d) => ({ zombieDensityMult: d.zombieDensityMult * 1.3 }) },
  { id: 'fragile', icon: 'hull', apply: (d) => ({ hullMult: (d.hullMult || 1) * 0.75 }) },
  { id: 'drained', icon: 'battery', apply: (d) => ({ batteryDrainMult: d.batteryDrainMult * 1.3 }) },
  { id: 'sprinters', icon: 'dash', apply: (d) => ({ zombieSpeedMult: d.zombieSpeedMult * 1.15 }) },
];

/** Ek değiştiriciler (ikinci değiştirici; zorlaştırıcılardan biri de gelebilir). */
const EXTRA_MODS = [
  {
    id: 'supply_drop',
    icon: 'scrap',
    apply: (d) => {
      const b = { ...(d.bonusConsumables || {}) };
      b.battery = (b.battery || 0) + 2;
      b.scrap = (b.scrap || 0) + 2;
      b.medkit = (b.medkit || 0) + 1;
      return { bonusConsumables: b };
    },
  },
  { id: 'tough_hull', icon: 'armor', apply: (d) => ({ hullMult: (d.hullMult || 1) * 1.2 }) },
  { id: 'slow_horde', icon: 'stealth', apply: (d) => ({ hordeSpeedMult: d.hordeSpeedMult * 0.88 }) },
];

export const DAILY_MODS = [...HARD_MODS, ...EXTRA_MODS];

/** Günün ilk başarılı bitirişinde verilen ödül. */
export const DAILY_REWARD = { scrap: 15, metal: 6, parts: 4, fuel: 3 };

/** Yerel tarih "YYYY-MM-DD". */
export function dateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function previousDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

// Küçük, tekrarlanabilir rastgele sayı üreteci (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Bugünün meydan okuması. Bölüm, oyuncunun açtığı bölümlerden seçilir (yeni oyuncu
 * için her zaman Bölüm 1).
 */
export function getDailyChallenge(saveState, date = new Date()) {
  const key = dateKey(date);
  const seed = hashString(`last-pulse-${key}`);
  const r = rng(seed);
  const unlocked = LEVELS.filter((l) => getLevelStatus(l.id, saveState).unlocked);
  const pool = unlocked.length ? unlocked : [LEVELS[0]];
  const level = pool[Math.floor(r() * pool.length)];
  const hard = HARD_MODS[Math.floor(r() * HARD_MODS.length)];
  const extras = DAILY_MODS.filter((m) => m.id !== hard.id);
  const extra = extras[Math.floor(r() * extras.length)];
  return {
    date: key,
    seed: seed & 0x7fffffff,
    levelId: level.id,
    levelOrder: level.order,
    mods: [hard, extra],
  };
}

/** NORMAL zorluk + günün değiştiricileri. */
export function buildDailyDifficulty(challenge) {
  let d = { ...getDifficultyConfig('normal') };
  for (const m of challenge.mods) d = { ...d, ...m.apply(d) };
  d.id = 'daily';
  return d;
}

/**
 * Sefer puanı.
 *  - Bitirme 1000, tahliye 500
 *  - Hedefe ilerleme (0..1) × 600, kurtarılan × 150, devrilen zombi × 5, itibar × 2
 *  - Bitirişte hız bonusu: 10 dakikanın altında kalan her saniye × 2
 *  - Kontrol noktasından devam edildiyse toplam × 0.75
 */
export function computeDailyScore({ outcome, progress = 0, rescued = 0, zombies = 0, reputation = 0, runTime = 0, usedCheckpoint = false }) {
  let score = 0;
  if (outcome === 'completed') score += 1000 + Math.max(0, 600 - runTime) * 2;
  else if (outcome === 'extracted') score += 500;
  score += Math.max(0, Math.min(1, progress)) * 600;
  score += rescued * 150 + zombies * 5 + Math.max(0, reputation) * 2;
  if (usedCheckpoint) score *= 0.75;
  return Math.round(score);
}
