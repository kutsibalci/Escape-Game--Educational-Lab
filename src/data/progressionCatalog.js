import MATERIALS_DATA from './materials.json' with { type: 'json' };
import BASE_STAGES_DATA from './baseStages.json' with { type: 'json' };
import VEHICLES_PROGRESSION_DATA from './vehiclesProgression.json' with { type: 'json' };
import LEVELS_DATA from './levels.json' with { type: 'json' };
import { t, registerDataLocalizer } from '../i18n/index.js';

export const MATERIAL_DEFS = MATERIALS_DATA;
export const MATERIAL_IDS = MATERIAL_DEFS.map((m) => m.id);
export const BASE_STAGES = BASE_STAGES_DATA;
export const VEHICLE_PROGRESSION = VEHICLES_PROGRESSION_DATA.vehicles;
export const UPGRADE_PROGRESSION = VEHICLES_PROGRESSION_DATA.upgrades;
export const LEVELS = LEVELS_DATA;

// Dil (Faz 4.9): JSON'daki Türkçe metinler kaynak olarak kalır; görünen alanlar geçerli
// dile göre i18n'den ('data.*', src/i18n/parts/data.js) yerinde yeniden yazılır. Hemen bir kez
// ve her dil değişiminde çalışır. İngilizce bölüm adları da "Level N: …" biçimindedir
// (main.js "Bölüm N" kısmını name.split(':')[0] ile alır).
function localizeCatalog() {
  for (const lvl of LEVELS) {
    lvl.name = t(`data.level.${lvl.id}.name`);
    lvl.subtitle = t(`data.level.${lvl.id}.subtitle`);
    lvl.description = t(`data.level.${lvl.id}.description`);
    for (const ep of lvl.extractionPoints || []) ep.name = t(`data.extract.${ep.id}.name`);
  }
  for (const m of MATERIAL_DEFS) {
    m.name = t(`data.material.${m.id}.name`);
    m.short = t(`data.material.${m.id}.short`);
    m.desc = t(`data.material.${m.id}.desc`);
  }
  for (const st of BASE_STAGES) {
    st.name = t(`data.base.${st.id}.name`);
    st.kicker = t(`data.base.${st.id}.kicker`);
    st.description = t(`data.base.${st.id}.description`);
    const features = st.unlockedFeaturesText || [];
    for (let i = 0; i < features.length; i++) features[i] = t(`data.base.${st.id}.feature.${i}`);
  }
  for (const [id, rule] of Object.entries(VEHICLE_PROGRESSION)) {
    rule.unlockHint = t(`data.vehicle.${id}.unlockHint`);
  }
}

registerDataLocalizer(localizeCatalog);

export function createEmptyMaterials(initial = {}) {
  const out = {};
  for (const id of MATERIAL_IDS) {
    out[id] = Math.max(0, Math.floor(Number(initial[id]) || 0));
  }
  return out;
}

export function canAfford(stash, cost) {
  if (!cost) return true;
  for (const id of MATERIAL_IDS) {
    const need = Number(cost[id]) || 0;
    if ((Number(stash?.[id]) || 0) < need) return false;
  }
  return true;
}

export function subtractMaterials(stash, cost) {
  const next = createEmptyMaterials(stash);
  if (!cost) return next;
  for (const id of MATERIAL_IDS) {
    next[id] = Math.max(0, next[id] - (Number(cost[id]) || 0));
  }
  return next;
}

export function addMaterials(stash, delta) {
  const next = createEmptyMaterials(stash);
  if (!delta) return next;
  for (const id of MATERIAL_IDS) {
    next[id] = Math.max(0, next[id] + Math.floor(Number(delta[id]) || 0));
  }
  return next;
}

export function getMaterialDef(id) {
  return MATERIAL_DEFS.find((m) => m.id === id) || MATERIAL_DEFS[0];
}

export function getBaseStage(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return BASE_STAGES.find((s) => s.level === lv) || BASE_STAGES[0];
}

export function getNextBaseStage(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return BASE_STAGES.find((s) => s.level === lv + 1) || null;
}

export function getLevelConfig(levelId) {
  return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
}

export function getLevelStatus(levelId, saveState) {
  const cfg = getLevelConfig(levelId);
  const completedSet = new Set(saveState?.completedLevels || []);
  const completed = completedSet.has(cfg.id);
  const baseLevel = Number(saveState?.baseLevel) || 1;
  const minBaseMet = baseLevel >= (cfg.minBaseLevel || 1);
  const missingLevels = (cfg.requiredCompletedLevels || []).filter((reqId) => !completedSet.has(reqId));
  const unlocked = Boolean(cfg.unlockedByDefault) || (minBaseMet && missingLevels.length === 0);

  return {
    config: cfg,
    unlocked,
    completed,
    minBaseMet,
    missingLevels,
  };
}

export function getVehicleRule(modelId) {
  return (
    VEHICLE_PROGRESSION[modelId] || {
      unlockedByDefault: false,
      minBaseLevel: 1,
      requiredCompletedLevels: [],
      cost: {},
      unlockHint: '',
    }
  );
}

export function getVehicleUnlockStatus(modelId, saveState) {
  const rule = getVehicleRule(modelId);
  const unlockedSet = new Set(saveState?.unlockedVehicles || []);
  const unlocked = Boolean(rule.unlockedByDefault) || unlockedSet.has(modelId);
  const baseLevel = Number(saveState?.baseLevel) || 1;
  const completedSet = new Set(saveState?.completedLevels || []);
  const minBaseMet = baseLevel >= (rule.minBaseLevel || 1);
  const missingLevels = (rule.requiredCompletedLevels || []).filter((id) => !completedSet.has(id));
  const affordable = canAfford(saveState?.materials, rule.cost);
  const canUnlock = !unlocked && minBaseMet && missingLevels.length === 0 && affordable;

  return {
    rule,
    unlocked,
    minBaseMet,
    missingLevels,
    affordable,
    canUnlock,
  };
}

export function getUpgradeRule(upgradeId) {
  return (
    UPGRADE_PROGRESSION[upgradeId] || {
      minBaseLevel: 1,
      cost: {},
    }
  );
}

export function getUpgradeStatus(upgradeId, saveState) {
  const rule = getUpgradeRule(upgradeId);
  const unlockedSet = new Set(saveState?.unlockedUpgrades || []);
  const unlocked = unlockedSet.has(upgradeId);
  const baseLevel = Number(saveState?.baseLevel) || 1;
  const minBaseMet = baseLevel >= (rule.minBaseLevel || 1);
  const affordable = canAfford(saveState?.materials, rule.cost);
  const canCraft = !unlocked && minBaseMet && affordable;

  return {
    rule,
    unlocked,
    minBaseMet,
    affordable,
    canCraft,
  };
}
