// Procedural NPC Generator for "Vadi Kaçışı 2035"
// Expands name library (36+ unique names, non-repeating across runs),
// randomizes true roles, buff-lies, secret infections, temperaments, and reputation gates.
import { t, registerDataLocalizer } from '../i18n/index.js';

const MALE_NAMES = [
  'Kerem', 'Emir', 'Bora', 'Kaan', 'Arda', 'Ozan', 'Yiğit', 'Mert', 'Uğur',
  'Serkan', 'Taner', 'Tarık', 'Doruk', 'Sinan', 'Hakan', 'Alper', 'Tolga', 'Cem',
];

const FEMALE_NAMES = [
  'Leyla', 'Selin', 'Defne', 'Zeynep', 'Ece', 'Nehir', 'Aslı', 'Melis', 'İrem',
  'Derya', 'Deniz', 'Ceren', 'Naz', 'Seda', 'Bilge', 'Pınar', 'Gül', 'Ada',
];

const SURNAMES = [
  'Kaya', 'Demir', 'Yılmaz', 'Çelik', 'Aksoy', 'Şahin', 'Arslan', 'Koç',
  'Aydın', 'Öztürk', 'Güneş', 'Yıldız', 'Bozkurt', 'Turan', 'Kurt', 'Karahan',
  'Erdoğan', 'Polat', 'Sarı', 'Keskin', 'Ünal', 'Taş', 'Doğan', 'Vural',
];

const SKIN_TONES = [0xfbe0c8, 0xf4c7a1, 0xe5b182, 0xd49a6a, 0xb67a4e, 0x8c5938];
const HAIR_COLORS = [0x1c1917, 0x3b2618, 0x6b4423, 0xb47b3a, 0x8a3b1f, 0x9ca3af];
const PANTS_COLORS = [0x334155, 0x1e293b, 0x3f4f3c, 0x4b3f33, 0x2c3e50, 0x44403c];
const FEMALE_HAIR_STYLES = ['ponytail', 'bob', 'twin_braids', 'curly_puff', 'bun'];
const MALE_HAIR_STYLES = ['short_crop', 'side_sweep', 'curly_top', 'buzz', 'bald'];
const MALE_FACIAL_HAIR = ['none', 'none', 'stubble', 'moustache', 'goatee', 'full_beard'];

// label alanı dile göre yazılır (sys.npc.build.<id>)
const BODY_BUILDS = [
  { id: 'slim', scaleY: 1.05, scaleXZ: 0.91, torsoW: 0.92 },
  { id: 'athletic', scaleY: 1.0, scaleXZ: 1.0, torsoW: 1.0 },
  { id: 'broad', scaleY: 1.03, scaleXZ: 1.11, torsoW: 1.15 },
  { id: 'compact', scaleY: 0.93, scaleXZ: 1.02, torsoW: 1.04 },
];

const ROLE_COAT_VARIANTS = {
  medic: [0xf1f5f9, 0xe2f1ee, 0xdbeafe, 0xf3f4f6],
  mechanic: [0xe67e22, 0xd97706, 0xc2410c, 0xca8a04],
  chef: [0xfef3c7, 0xfdf2e9, 0xecfdf5, 0xfef9c3],
  firefighter: [0xb91c1c, 0x991b1b, 0x7f1d1d, 0x334155],
  helper: [0x15803d, 0x166534, 0x0f766e, 0x3f6212],
};

export function generateNpcPhenotype(gender = 'male', roleKey = 'mechanic', seedIdx = 0) {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const skinHex = SKIN_TONES[(seedIdx + Math.floor(Math.random() * SKIN_TONES.length)) % SKIN_TONES.length];
  const hairColor = HAIR_COLORS[(seedIdx * 2 + Math.floor(Math.random() * HAIR_COLORS.length)) % HAIR_COLORS.length];
  const hairStyle = gender === 'female' ? pick(FEMALE_HAIR_STYLES) : pick(MALE_HAIR_STYLES);
  const facialHair = gender === 'male' ? pick(MALE_FACIAL_HAIR) : 'none';
  const build = BODY_BUILDS[(seedIdx + Math.floor(Math.random() * BODY_BUILDS.length)) % BODY_BUILDS.length];
  const pantsHex = pick(PANTS_COLORS);
  const coatPool = ROLE_COAT_VARIANTS[roleKey];
  const coatHex = coatPool ? pick(coatPool) : null;

  return {
    gender,
    skinHex,
    hairColor,
    hairStyle,
    facialHair,
    build,
    pantsHex,
    coatHex,
    hasGlasses: Math.random() < 0.28,
    hasScar: Math.random() < 0.22,
    browTilt: (Math.random() - 0.5) * 0.16,
  };
}

export const ROLE_DEFS = {
  doctor: {
    id: 'doctor',
    roleIcon: 'medic',
    roleKey: 'medic',
    perk: 'doctor',
    coatColor: 0xf1f5f9,
    hatColor: 0x10b981,
  },
  mechanic: {
    id: 'mechanic',
    roleIcon: 'mechanic',
    roleKey: 'mechanic',
    perk: 'mechanic',
    coatColor: 0xe67e22,
    hatColor: 0x3b82f6,
  },
  chef: {
    id: 'chef',
    roleIcon: 'chef',
    roleKey: 'chef',
    perk: 'chef',
    coatColor: 0xfef3c7,
    hatColor: 0xd97706,
  },
  firefighter: {
    id: 'firefighter',
    roleIcon: 'firefighter',
    roleKey: 'firefighter',
    perk: 'firefighter',
    coatColor: 0xb91c1c,
    hatColor: 0xfacc15,
  },
};

export const ROLE_IDS = Object.keys(ROLE_DEFS);

export const TEMPERAMENTS = {
  disiplinli: {
    id: 'disiplinli',
    clashesWith: 'fevri',
  },
  fevri: {
    id: 'fevri',
    clashesWith: 'disiplinli',
  },
  titiz: {
    id: 'titiz',
    clashesWith: 'gergin',
  },
  gergin: {
    id: 'gergin',
    clashesWith: 'titiz',
  },
};

const TEMP_IDS = Object.keys(TEMPERAMENTS);

// Sağlık sorusu cevapları: sözlük anahtarları (metin okunurken çevrilir)
const HEALTH_CLEAN_ANSWERS = ['sys.npc.health.clean1', 'sys.npc.health.clean2', 'sys.npc.health.clean3'];

const HEALTH_INFECTED_ANSWERS = ['sys.npc.health.infected1', 'sys.npc.health.infected2', 'sys.npc.health.infected3'];

// Rol / mizaç / beden tablolarının metin alanları dile göre yazılır
registerDataLocalizer(() => {
  for (const b of BODY_BUILDS) b.label = t(`sys.npc.build.${b.id}`);
  for (const r of Object.values(ROLE_DEFS)) {
    const k = `sys.npc.role.${r.id}`;
    r.label = t(`${k}.label`);
    r.perkLabel = t(`${k}.perk`);
    r.trueSkillQ = t(`${k}.q`);
    r.trueSkillA = t(`${k}.a`);
    r.fakeSkillA = t(`${k}.fake`);
    r.storyLine = t(`${k}.story`);
  }
  for (const tp of Object.values(TEMPERAMENTS)) {
    const k = `sys.npc.temp.${tp.id}`;
    tp.label = t(`${k}.label`);
    tp.motiveLine = t(`${k}.motive`);
    tp.clashComplaint = t(`${k}.clash`);
  }
});

/**
 * Verilen alanları okunduğu anda geçerli dilde üreten getter'lar olarak tanımlar
 * (NPC metinleri sefer ortasında dil değişse de güncel kalır). Alana değer atanırsa
 * getter yerini düz değere bırakır.
 */
function defineLocalized(obj, getters) {
  for (const [key, get] of Object.entries(getters)) {
    Object.defineProperty(obj, key, {
      get,
      set(value) {
        Object.defineProperty(obj, key, { value, writable: true, enumerable: true, configurable: true });
      },
      enumerable: true,
      configurable: true,
    });
  }
  return obj;
}

/** Sığınak sorgusunun 3 sorusu (etiket/rozet/cevap dile göre). */
function buildInspectQuestions(roleId, healthKey, skillReplyField, isInfected, liesAboutBuff, motiveReply) {
  return [
    defineLocalized(
      { id: 'health', suspicious: isInfected },
      {
        label: () => t('sys.npc.ask.health'),
        badge: () => t('sys.npc.badge.health'),
        reply: () => t(healthKey),
      }
    ),
    defineLocalized(
      { id: 'skill', suspicious: liesAboutBuff },
      {
        label: () => ROLE_DEFS[roleId].trueSkillQ,
        badge: () => t('sys.npc.badge.skill'),
        reply: () => ROLE_DEFS[roleId][skillReplyField],
      }
    ),
    defineLocalized(
      { id: 'motive', suspicious: false },
      {
        label: () => t('sys.npc.ask.motive'),
        badge: () => t('sys.npc.badge.motive'),
        reply: motiveReply,
      }
    ),
  ];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRecentNames() {
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('vadi_recent_npc_names') : null;
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentNames(names) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('vadi_recent_npc_names', JSON.stringify(names.slice(-18)));
    }
  } catch {
    // Ignore storage quota / SSR errors
  }
}

/**
 * Generates randomized, non-repeating NPC profiles for all 9 shelter slots (3 per level).
 * Guarantees at least 1-2 clean NPCs per level so cumulative checkpoints (1/2/3) are always solvable,
 * while mixing honest survivors, buff-bluffers, and secret infected deceivers!
 */
export function generateRunEncounters(baseSlots) {
  const recent = new Set(getRecentNames());
  const allPeople = [
    ...MALE_NAMES.map((n) => ({ first: n, gender: 'male' })),
    ...FEMALE_NAMES.map((n) => ({ first: n, gender: 'female' })),
  ];

  // Prioritize names NOT used in the previous run!
  const freshPool = shuffle(allPeople.filter((p) => !recent.has(p.first)));
  const fallbackPool = shuffle(allPeople.filter((p) => recent.has(p.first)));
  const namePool = [...freshPool, ...fallbackPool];
  const surnamePool = shuffle(SURNAMES);

  // Plan per-level honesty/deception mix (3 slots per level -> 1 clean, 1 clean/bluffer, 1 infected or bluffer)
  const levelDeceptionPlan = {
    1: shuffle(['clean', 'bluffer', 'infected']),
    2: shuffle(['clean', Math.random() < 0.55 ? 'bluffer' : 'clean', 'infected']),
    3: shuffle(['clean', 'bluffer', 'infected']),
  };
  const levelCursor = { 1: 0, 2: 0, 3: 0 };

  // Ensure all 4 roles appear early & evenly across the 9 shelters
  const roleDeck = [...shuffle(ROLE_IDS), ...shuffle(ROLE_IDS), ROLE_IDS[Math.floor(Math.random() * ROLE_IDS.length)]];
  const usedFirstNames = [];

  const generated = baseSlots.map((slot, idx) => {
    const person = namePool[idx % namePool.length];
    const surname = surnamePool[idx % surnamePool.length];
    usedFirstNames.push(person.first);

    const lvl = slot.level || (idx < 3 ? 1 : idx < 6 ? 2 : 3);
    const kind = levelDeceptionPlan[lvl][levelCursor[lvl]++]; // 'clean' | 'bluffer' | 'infected'

    const claimedRoleId = roleDeck[idx % roleDeck.length];
    const claimedRole = ROLE_DEFS[claimedRoleId];

    let actualRoleId = claimedRoleId;
    if (kind === 'bluffer') {
      // Lies about their buff/role! Actually has a different weaker or amateur background
      const others = ROLE_IDS.filter((r) => r !== claimedRoleId);
      actualRoleId = Math.random() < 0.5 ? 'none' : others[Math.floor(Math.random() * others.length)];
    } else if (kind === 'infected') {
      actualRoleId = 'infected';
    }

    const tempId = TEMP_IDS[(idx + Math.floor(Math.random() * TEMP_IDS.length)) % TEMP_IDS.length];
    const temperament = TEMPERAMENTS[tempId];

    // Reputation threshold scales sensibly by level (start rep is 50)
    const minRep =
      lvl === 1
        ? idx === 0
          ? 28
          : 38 + Math.floor(Math.random() * 10)
        : lvl === 2
          ? 48 + Math.floor(Math.random() * 14)
          : 56 + Math.floor(Math.random() * 16);

    const isInfected = kind === 'infected';
    const liesAboutBuff = kind === 'bluffer' || isInfected;

    const fullName = `${person.first} ${surname}`;
    const npcId = `npc_${lvl}_${idx}_${person.first.toLowerCase()}`;

    const healthKey = isInfected
      ? HEALTH_INFECTED_ANSWERS[idx % HEALTH_INFECTED_ANSWERS.length]
      : HEALTH_CLEAN_ANSWERS[idx % HEALTH_CLEAN_ANSWERS.length];

    const skillReplyField = liesAboutBuff ? 'fakeSkillA' : 'trueSkillA';

    const motiveKey = isInfected ? 'sys.npc.motive.infected' : kind === 'bluffer' ? 'sys.npc.motive.bluffer' : 'sys.npc.motive.clean';
    const motiveAnswer = () => t(motiveKey, { line: temperament.motiveLine, rep: minRep });

    const shoutKey = ['sys.npc.shout1', 'sys.npc.shout2', 'sys.npc.shout3'][idx % 3];

    const actualPerk = actualRoleId === 'none' || actualRoleId === 'infected' ? null : ROLE_DEFS[actualRoleId].perk;
    const phenotype = generateNpcPhenotype(person.gender, claimedRole.roleKey, idx);
    const finalCoatColor = phenotype.coatHex || claimedRole.coatColor;

    const profile = {
      ...slot,
      npcId,
      name: fullName,
      firstName: person.first,
      shortName: person.first,
      voiceGender: person.gender,
      voicePitch: person.gender === 'female' ? 490 + (idx % 4) * 32 : 300 + (idx % 4) * 28,
      phenotype,
      claimedRoleId,
      actualRoleId,
      roleIcon: claimedRole.roleIcon,
      roleKey: claimedRole.roleKey,
      coatColor: finalCoatColor,
      hatColor: claimedRole.hatColor,
      perk: actualPerk,
      actualPerk,
      claimedPerk: claimedRole.perk,
      truthKind: kind, // 'clean' | 'bluffer' | 'infected'
      isBluffer: kind === 'bluffer',
      isInfected,
      liesAboutBuff,
      temperament: temperament.id,
      clashesWith: temperament.clashesWith,
      minRep,
      seatsNeeded: 1,
      inspectQuestions: buildInspectQuestions(claimedRoleId, healthKey, skillReplyField, isInfected, liesAboutBuff, motiveAnswer),
    };
    // Görünen metinler okunduğu anda geçerli dilde üretilir
    return defineLocalized(profile, {
      role: () => claimedRole.label,
      claimedRole: () => claimedRole.label,
      claimedPerkLabel: () => claimedRole.perkLabel,
      actualPerkLabel: () =>
        actualRoleId === 'none'
          ? t('sys.npc.perk.lied')
          : actualRoleId === 'infected'
            ? t('sys.npc.perk.infected')
            : ROLE_DEFS[actualRoleId].perkLabel,
      temperamentLabel: () => temperament.label,
      clashComplaint: () => temperament.clashComplaint,
      shoutText: () => t(shoutKey, { name: person.first.toUpperCase(), role: claimedRole.label.toUpperCase() }),
      story: () => t('sys.npc.story', { line: claimedRole.storyLine, name: fullName }),
    });
  });

  saveRecentNames(usedFirstNames);
  return generated;
}

/**
 * Acil Yedek Temiz Kurtulan üreticisi — enfekte ihanet yüzünden temiz NPC ölürse
 * oyuncunun checkpoint şartında kilitlenmesini (soft-lock) önler!
 */
export function createEmergencyBackupEncounter(level, z, sideOffset, existingNames = new Set()) {
  const allPeople = shuffle([
    ...MALE_NAMES.map((n) => ({ first: n, gender: 'male' })),
    ...FEMALE_NAMES.map((n) => ({ first: n, gender: 'female' })),
  ]);
  const person = allPeople.find((p) => !existingNames.has(p.first)) || allPeople[0];
  const surname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
  const roleId = ROLE_IDS[Math.floor(Math.random() * ROLE_IDS.length)];
  const role = ROLE_DEFS[roleId];
  const tempId = TEMP_IDS[Math.floor(Math.random() * TEMP_IDS.length)];
  const temperament = TEMPERAMENTS[tempId];
  const phenotype = generateNpcPhenotype(person.gender, role.roleKey, Math.floor(Math.random() * 12));
  const fullName = `${person.first} ${surname}`;
  const npcId = `npc_backup_${Date.now()}_${person.first.toLowerCase()}`;

  const profile = {
    id: `backup-${Date.now()}`,
    level,
    z,
    sideOffset,
    shelterType: 'shed',
    isEmergencyBackup: true,
    npcId,
    name: fullName,
    firstName: person.first,
    shortName: person.first,
    voiceGender: person.gender,
    voicePitch: person.gender === 'female' ? 515 : 335,
    phenotype,
    claimedRoleId: roleId,
    actualRoleId: roleId,
    roleIcon: role.roleIcon,
    roleKey: role.roleKey,
    coatColor: phenotype.coatHex || role.coatColor,
    hatColor: role.hatColor,
    perk: role.perk,
    actualPerk: role.perk,
    claimedPerk: role.perk,
    truthKind: 'clean',
    isBluffer: false,
    isInfected: false,
    liesAboutBuff: false,
    temperament: temperament.id,
    clashesWith: temperament.clashesWith,
    minRep: 20,
    seatsNeeded: 1,
    inspectQuestions: buildInspectQuestions(roleId, HEALTH_CLEAN_ANSWERS[0], 'trueSkillA', false, false, () =>
      t('sys.npc.motive.backup', { line: temperament.motiveLine })
    ),
  };
  return defineLocalized(profile, {
    role: () => role.label,
    claimedRole: () => role.label,
    claimedPerkLabel: () => role.perkLabel,
    actualPerkLabel: () => role.perkLabel,
    temperamentLabel: () => temperament.label,
    clashComplaint: () => temperament.clashComplaint,
    shoutText: () => t('sys.npc.shoutBackup', { name: person.first.toUpperCase() }),
    story: () => t('sys.npc.storyBackup', { line: role.storyLine, name: fullName }),
  });
}
