// Başarımlar (Faz 4.4).
//
// Her başarımın bir hedefi (target) ve ilerleme değeri (value) vardır; value >= target
// olunca açılır. value(ctx) şu bağlamla çağrılır:
//   ctx.life  — ömür boyu istatistikler (sefer sürerken o seferin değerleri de eklenmiş)
//   ctx.save  — kayıt durumu (completedLevels, tutorialDone, …)
//   ctx.run   — yalnızca sefer bittiğinde: { outcome, rescued, difficulty, usedCheckpoint, … }
// Ad ve açıklamalar i18n'den gelir: ach.<id>.name / ach.<id>.desc
import { RADIO_LOGS } from './radioLogs.js';
import { LEVELS } from './progressionCatalog.js';

const won = (run) => run && (run.outcome === 'completed' || run.outcome === 'extracted');

export const ACHIEVEMENTS = [
  { id: 'first_steps', icon: 'check', target: 1, value: (c) => (c.save.tutorialDone ? 1 : 0) },
  {
    id: 'first_escape',
    icon: 'extract',
    target: 1,
    value: (c) => (c.save.completedLevels?.includes('level_1') ? 1 : 0),
  },
  { id: 'extractor', icon: 'beacon', target: 1, value: (c) => c.life.totalExtractions },
  {
    id: 'all_levels',
    icon: 'map',
    target: LEVELS.length,
    value: (c) => c.save.completedLevels?.length || 0,
  },
  { id: 'rescuer', icon: 'medic', target: 5, value: (c) => c.life.totalRescued },
  { id: 'hero', icon: 'reputation', target: 25, value: (c) => c.life.totalRescued },
  {
    id: 'full_cab',
    icon: 'seat',
    target: 1,
    value: (c) => (won(c.run) && c.run.rescued >= 4 ? 1 : 0),
  },
  { id: 'zombies_100', icon: 'zombie', target: 100, value: (c) => c.life.zombiesDowned },
  { id: 'zombies_1000', icon: 'plow', target: 1000, value: (c) => c.life.zombiesDowned },
  { id: 'run_zombies_50', icon: 'combo', target: 50, value: (c) => c.life.bestRunZombies },
  { id: 'distance_10k', icon: 'car', target: 10000, value: (c) => c.life.distanceM, unit: 'km' },
  { id: 'distance_50k', icon: 'wheel', target: 50000, value: (c) => c.life.distanceM, unit: 'km' },
  { id: 'collector', icon: 'scrap', target: 100, value: (c) => c.life.pickups },
  { id: 'nitro_50', icon: 'nitro', target: 50, value: (c) => c.life.nitroUses },
  { id: 'reputation_100', icon: 'reputation', target: 100, value: (c) => c.life.bestReputation },
  {
    id: 'hard_clear',
    icon: 'warning',
    target: 1,
    value: (c) => (c.run?.outcome === 'completed' && c.run.difficulty === 'hard' ? 1 : 0),
  },
  {
    id: 'comeback',
    icon: 'checkpoint',
    target: 1,
    value: (c) => (c.run?.outcome === 'completed' && c.run.usedCheckpoint ? 1 : 0),
  },
  { id: 'veteran', icon: 'garage', target: 25, value: (c) => c.life.totalRuns },
  { id: 'daily_3', icon: 'target', target: 3, value: (c) => c.save.daily?.totalCompleted || 0 },
  // Faz 4.13: yıldızlar, yan görevler ve karlı bölüm
  {
    id: 'stars_perfect',
    icon: 'reputation',
    target: 1,
    value: (c) => (Object.values(c.save.bestStars || {}).some((n) => n >= 3) ? 1 : 0),
  },
  {
    id: 'stars_all',
    icon: 'combo',
    target: LEVELS.length * 3,
    value: (c) => Object.values(c.save.bestStars || {}).reduce((a, b) => a + (Number(b) || 0), 0),
  },
  { id: 'side_first', icon: 'check', target: 1, value: (c) => c.life.sideObjectives || 0 },
  { id: 'side_20', icon: 'target', target: 20, value: (c) => c.life.sideObjectives || 0 },
  {
    id: 'snow_escape',
    icon: 'wiper',
    target: 1,
    value: (c) => (c.save.completedLevels?.includes('level_4') ? 1 : 0),
  },
  { id: 'nightmare_clear', icon: 'horde', target: 1, value: (c) => c.life.nightmareClears || 0 },
  { id: 'archivist', icon: 'audio', target: RADIO_LOGS.length, value: (c) => c.save.radioLogs?.length || 0 },
];

/** Bağlama göre yeni açılan başarımların listesini döner (zaten açık olanlar atlanır). */
export function findNewAchievements(ctx, unlocked = {}) {
  const out = [];
  for (const a of ACHIEVEMENTS) {
    if (unlocked[a.id]) continue;
    if ((Number(a.value(ctx)) || 0) >= a.target) out.push(a);
  }
  return out;
}

/** Menüdeki ilerleme çubuğu için 0..1 ve "12/100" gibi etiket. */
export function achievementProgress(a, ctx) {
  const v = Math.max(0, Number(a.value(ctx)) || 0);
  const frac = Math.min(1, v / a.target);
  if (a.unit === 'km') {
    return { frac, label: `${(Math.min(v, a.target) / 1000).toFixed(1)} / ${a.target / 1000} km` };
  }
  return { frac, label: `${Math.min(Math.floor(v), a.target)} / ${a.target}` };
}
