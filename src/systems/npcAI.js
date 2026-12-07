// Dynamic Bounded NPC AI, Subtitle Engine, Crew Conflict & Trader Chat System
// Works seamlessly with procedurally generated NPCs (unlimited unique names, 4 scenario roles,
// temperaments, secret infections, buff lies, and Hurdacı Kaya Trader NPC).
import { CHECKPOINT_RESTRICTIONS_ENABLED } from '../config.js';
import { t, registerDataLocalizer } from '../i18n/index.js';

// label alanı dile göre yazılır (sys.npc.mood.<id>)
export const MOOD_META = {
  sakin: { tone: 'calm' },
  tetikte: { tone: 'alert' },
  heyecanli: { tone: 'hyped' },
  gergin: { tone: 'tense' },
};

// label / desc / reply alanları dile göre yazılır (sys.npc.support.<rol>.*)
const ROLE_SUPPORT = {
  doctor: {
    effect: { health: 24, fullStamina: true },
  },
  mechanic: {
    effect: { hull: 20 },
  },
  chef: {
    effect: { fullStamina: true, nitro: 30 },
  },
  firefighter: {
    effect: { extinguishFire: true, hull: 15 },
  },
  none: {
    effect: { parts: 1, rep: 10 },
  },
};

registerDataLocalizer(() => {
  for (const [id, m] of Object.entries(MOOD_META)) m.label = t(`sys.npc.mood.${id}`);
  for (const [id, sp] of Object.entries(ROLE_SUPPORT)) {
    sp.label = t(`sys.npc.support.${id}.label`);
    sp.desc = t(`sys.npc.support.${id}.desc`);
    sp.reply = t(`sys.npc.support.${id}.reply`);
  }
});

export class NpcAISystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.profiles = new Map();
    this.states = new Map();
    this.traderState = {
      mood: 'sakin',
      trust: 50,
      discountAvailable: false,
      discountUsedCount: 0,
      haggledOutposts: new Set(),
      askedIntel: new Set(),
      askedTips: false,
    };
    this.globalChatterCd = 5.0;
    this.eventCooldowns = {};
    this.subtitleCooldowns = {};
    this.lastZoneNotified = 'pine-valley';
    this.lastComboNotified = 0;
  }

  registerCrewNpc(passenger, opts = {}) {
    const id = passenger.npcId;
    const roleId = passenger.actualRoleId || passenger.claimedRoleId || 'mechanic';
    const support = ROLE_SUPPORT[roleId] || ROLE_SUPPORT.mechanic;
    const hasConflict = !!(opts.hasConflict || passenger.hasConflict);
    const shortName = passenger.firstName || passenger.shortName || passenger.name.split(' ')[0];
    const roleLabel = passenger.role || passenger.claimedRole || t('sys.npc.defaultRole');
    const tempLabel = passenger.temperamentLabel || t('sys.npc.defaultTrait');

    this.profiles.set(id, {
      id,
      name: passenger.name,
      shortName,
      role: roleLabel,
      trait: tempLabel,
      // Görünen metinler okunduğu anda geçerli dilde (getter)
      get greeting() {
        return t('sys.npc.greeting', { name: shortName, role: this.role, trait: this.trait });
      },
      roleIcon: passenger.roleIcon,
      claimedRoleId: passenger.claimedRoleId,
      actualRoleId: roleId,
      temperament: passenger.temperament || 'disiplinli',
      temperamentLabel: tempLabel,
      clashesWith: passenger.clashesWith || null,
      voicePitch: passenger.voicePitch || 400,
      isInfected: !!passenger.isInfected,
      liesAboutBuff: !!passenger.liesAboutBuff,
      get supportLabel() {
        return support.label;
      },
      get supportDesc() {
        return support.desc;
      },
      get supportReply() {
        return support.reply;
      },
      supportEffect: support.effect,
    });

    this.states.set(id, {
      mood: hasConflict ? 'gergin' : 'sakin',
      trust: hasConflict ? 40 : 58,
      talkedStory: false,
      specialUsed: false,
      confessedBluff: false,
      hasConflict,
      infectionTimer: passenger.isInfected ? 22 + Math.random() * 12 : -1,
      infectionWarned: false,
    });
  }

  unregisterCrewNpc(npcId) {
    this.profiles.delete(npcId);
    this.states.delete(npcId);
  }

  getProfile(npcId) {
    return this.profiles.get(npcId) || null;
  }

  getState(npcId) {
    return this.states.get(npcId) || { mood: 'sakin', trust: 55, talkedStory: false, specialUsed: false };
  }

  getMoodMeta(mood) {
    return MOOD_META[mood] || MOOD_META.sakin;
  }

  hasActiveConflict() {
    for (const st of this.states.values()) {
      if (st.hasConflict) return true;
    }
    return false;
  }

  // Reactive live subtitle lines for crashes, zombies approaching, fire, pet dog, infected signs!
  getEventSubtitle(eventType, ctx, extra = {}) {
    const nowCd = this.subtitleCooldowns[eventType] || 0;
    if (nowCd > 0) return null;

    const crew = (ctx.passengers || []).filter((p) => this.profiles.has(p.npcId));
    const pick = () => {
      if (crew.length === 0) return null;
      return crew[Math.floor(Math.random() * crew.length)];
    };

    const emit = (cd, speaker, text, tone = 'neutral') => {
      this.subtitleCooldowns[eventType] = cd;
      const prof = speaker ? this.profiles.get(speaker.npcId) : null;
      const speakerLabel = prof ? prof.shortName : extra.speakerName || t('sys.npc.radio');
      const cssTone = tone === 'alert' || tone === 'warn' || tone === 'danger' ? 'danger' : tone === 'good' ? 'good' : 'neutral';
      return {
        npcId: prof ? prof.id : null,
        name: speakerLabel,
        speakerName: speakerLabel,
        roleIcon: prof ? prof.roleIcon : extra.roleIcon || 'chat',
        text,
        tone: cssTone,
        voicePitch: prof ? prof.voicePitch : 420,
      };
    };

    if (eventType === 'crash') {
      const sp = pick();
      if (!sp) return null;
      const lines = [t('sys.npc.ev.crash1'), t('sys.npc.ev.crash2'), t('sys.npc.ev.crash3'), t('sys.npc.ev.crash4')];
      return emit(4.5, sp, lines[Math.floor(Math.random() * lines.length)], 'warn');
    }

    if (eventType === 'zombie_near' || eventType === 'zombie_dog_near' || eventType === 'pyro_near') {
      const sp = pick();
      if (!sp) return null;
      if (eventType === 'zombie_dog_near') {
        return emit(6.5, sp, t('sys.npc.ev.dogNear'), 'danger');
      }
      if (eventType === 'pyro_near') {
        return emit(6.5, sp, t('sys.npc.ev.pyroNear'), 'danger');
      }
      const zName = extra.zombieLabel || t('sys.npc.ev.zombies');
      const lines = [
        t('sys.npc.ev.near1', { z: zName }),
        t('sys.npc.ev.near2', { z: zName.toLowerCase() }),
        t('sys.npc.ev.near3'),
      ];
      return emit(6.5, sp, lines[Math.floor(Math.random() * lines.length)], 'danger');
    }

    if (eventType === 'pet_joined') {
      const sp = pick();
      if (!sp) return null;
      return emit(4.0, sp, t('sys.npc.ev.petJoined', { pet: extra.petName || t('sys.dog.default') }), 'good');
    }

    if (eventType === 'pet_died') {
      const sp = pick();
      const text = t('sys.npc.ev.petDied', { pet: extra.petName || t('sys.npc.ev.petDiedDefault') });
      return emit(2.0, sp, text, 'danger');
    }

    if (eventType === 'infected_attack') {
      const sp = pick();
      if (!sp) return null;
      return emit(3.0, sp, t('sys.npc.ev.infectedAttack', { name: extra.name || t('sys.npc.ev.infectedDefault') }), 'danger');
    }

    if (eventType === 'crew_murdered') {
      const sp = pick();
      const text = t('sys.npc.ev.crewMurdered', {
        killer: extra.killerName || t('sys.npc.ev.killerDefault'),
        victim: extra.victimName || t('sys.npc.ev.victimDefault'),
      });
      return emit(1.0, sp, text, 'danger');
    }

    if (eventType === 'crew_saved_eject') {
      const sp = pick();
      if (!sp) return null;
      return emit(3.0, sp, t('sys.npc.ev.crewSaved', { killer: extra.killerName || t('sys.npc.ev.savedKillerDefault') }), 'good');
    }

    if (eventType === 'backup_survivor') {
      return emit(2.0, null, t('sys.npc.ev.backup', { name: extra.name || t('sys.npc.ev.backupDefault') }), 'good');
    }

    if (eventType === 'vehicle_fire') {
      const ff = crew.find((p) => p.actualRoleId === 'firefighter') || pick();
      const text =
        ff && ff.actualRoleId === 'firefighter'
          ? t('sys.npc.ev.fireFF')
          : t('sys.npc.ev.fire');
      return emit(5.0, ff, text, 'alert');
    }

    if (eventType === 'infected_cough') {
      const sp = extra.passenger;
      if (!sp) return null;
      return emit(2.0, sp, t('sys.npc.ev.cough'), 'alert');
    }

    if (eventType === 'infected_betray') {
      const sp = extra.passenger;
      const victim = extra.victimName;
      const who = sp ? sp.firstName : t('sys.npc.ev.passengerDefault');
      const msg = victim
        ? t('sys.npc.ev.betrayVictim', { name: who, victim })
        : t('sys.npc.ev.betray', { name: who });
      return emit(1.0, null, msg, 'alert');
    }

    if (eventType === 'pet_bark') {
      return emit(5.5, null, t('sys.npc.ev.petBark', { pet: extra.petName || t('sys.npc.ev.petBarkDefault') }), 'good');
    }

    if (eventType === 'pet_hurt') {
      const sp = pick();
      return emit(5.5, sp, t('sys.npc.ev.petHurt', { pet: extra.petName || t('sys.npc.ev.petHurtDefault'), hp: extra.hp }), 'warn');
    }

    if (eventType === 'checkpoint_locked') {
      const sp = pick();
      return emit(
        4.0,
        sp,
        t('sys.npc.ev.checkpointLocked', { n: extra.required }),
        'warn'
      );
    }

    return null;
  }

  // Update AI moods, subtitle cooldowns, secret infection timers, and autonomous cabin chatter
  update(dt, ctx) {
    if (this.globalChatterCd > 0) this.globalChatterCd -= dt;
    for (const key of Object.keys(this.eventCooldowns)) {
      if (this.eventCooldowns[key] > 0) this.eventCooldowns[key] -= dt;
    }
    for (const key of Object.keys(this.subtitleCooldowns)) {
      if (this.subtitleCooldowns[key] > 0) this.subtitleCooldowns[key] -= dt;
    }

    const passengers = ctx.passengers || [];
    const crewIds = passengers.map((p) => p.npcId).filter((id) => this.profiles.has(id));
    if (crewIds.length === 0) return { chatter: null, infectedEvent: null };

    // 1. Check secret infected passenger betrayal countdown!
    let infectedEvent = null;
    for (const p of passengers) {
      const st = this.states.get(p.npcId);
      if (!st || !p.isInfected) continue;
      if (st.infectionTimer > 0) {
        st.infectionTimer -= dt;
        if (st.infectionTimer <= 0) {
          infectedEvent = { type: 'betray', npcId: p.npcId, name: p.firstName || p.name, passenger: p };
          break;
        }
        if (!st.infectionWarned && st.infectionTimer <= 10.5) {
          st.infectionWarned = true;
          st.mood = 'gergin';
          infectedEvent = { type: 'cough', npcId: p.npcId, name: p.firstName || p.name, passenger: p };
          break;
        }
      }
    }

    // 2. Live AI mood calculation
    const baseMood =
      ctx.vehicleOnFire || ctx.vehicleBroken || ctx.vehicleFlipped || ctx.hordeGap < 26 || ctx.hullPct < 25
        ? 'gergin'
        : ctx.comboCount >= 3 || ctx.nitroActive || ctx.distToGoal < 160
          ? 'heyecanli'
          : ctx.zoneId !== 'pine-valley' || ctx.batteryPct < 30
            ? 'tetikte'
            : 'sakin';

    for (const id of crewIds) {
      const st = this.states.get(id);
      if (st) st.mood = st.hasConflict ? 'gergin' : baseMood;
    }

    if (this.globalChatterCd > 0) return { chatter: null, infectedEvent };

    const pickByRole = (roleList) => {
      for (const r of roleList) {
        const hit = passengers.find((p) => p.actualRoleId === r && this.profiles.has(p.npcId));
        if (hit) return hit.npcId;
      }
      return crewIds[Math.floor(Math.random() * crewIds.length)];
    };

    const tryEmit = (eventKey, cdSec, speakerId, text) => {
      if ((this.eventCooldowns[eventKey] || 0) > 0) return { chatter: null, infectedEvent };
      this.eventCooldowns[eventKey] = cdSec;
      this.globalChatterCd = 10.5;
      const prof = this.profiles.get(speakerId);
      const st = this.states.get(speakerId);
      return {
        chatter: {
          npcId: speakerId,
          name: prof.shortName,
          fullName: prof.name,
          role: prof.role,
          roleIcon: prof.roleIcon,
          mood: st.mood,
          moodLabel: this.getMoodMeta(st.mood).label,
          text,
          voicePitch: prof.voicePitch,
        },
        infectedEvent,
      };
    };

    if (ctx.vehicleOnFire) {
      const sp = pickByRole(['firefighter', 'mechanic']);
      return tryEmit('fire', 14, sp, t('sys.npc.chat.fire'));
    }
    if (ctx.vehicleFlipped) {
      const sp = pickByRole(['mechanic', 'firefighter']);
      return tryEmit('flipped', 18, sp, t('sys.npc.chat.flipped'));
    }
    if (ctx.bridgeNearRaised) {
      const sp = pickByRole(['mechanic', 'doctor']);
      return tryEmit('bridge', 24, sp, t('sys.npc.chat.bridge'));
    }
    if (ctx.nearTraderOutpost) {
      const sp = pickByRole(['mechanic', 'chef']);
      return tryEmit(
        `trader_${ctx.nearTraderOutpost.cfg.id}`,
        45,
        sp,
        t('sys.npc.chat.trader', { label: ctx.nearTraderOutpost.cfg.label, parts: ctx.inventory.parts })
      );
    }
    if (ctx.hordeGap < 28) {
      const sp = pickByRole(['firefighter', 'mechanic']);
      return tryEmit('horde_close', 22, sp, t('sys.npc.chat.horde', { gap: ctx.hordeGap }));
    }
    if (ctx.comboCount >= 3 && ctx.comboCount > this.lastComboNotified) {
      this.lastComboNotified = ctx.comboCount;
      const sp = pickByRole(['chef', 'mechanic']);
      return tryEmit('combo', 14, sp, t('sys.npc.chat.combo', { n: ctx.comboCount }));
    }
    if (ctx.comboCount < 2) this.lastComboNotified = 0;

    if (ctx.zoneId && ctx.zoneId !== this.lastZoneNotified) {
      this.lastZoneNotified = ctx.zoneId;
      const sp = pickByRole(['doctor', 'firefighter']);
      if (ctx.zoneId === 'rocky-slopes') {
        return tryEmit('zone_rocky', 99, sp, t('sys.npc.chat.zoneRocky'));
      }
      if (ctx.zoneId === 'horde-pass') {
        return tryEmit('zone_pass', 99, sp, t('sys.npc.chat.zonePass'));
      }
    }

    // Conflict banter if crew members currently dislike each other!
    if (this.hasActiveConflict() && (this.eventCooldowns.conflict || 0) <= 0) {
      const clashing = passengers.find((p) => this.states.get(p.npcId)?.hasConflict);
      if (clashing) {
        return tryEmit(
          'conflict',
          26,
          clashing.npcId,
          t('sys.npc.chat.conflict')
        );
      }
    }

    // Bluff confession chatter if someone lied about their buff!
    const unconfessedBluffer = passengers.find((p) => p.liesAboutBuff && !p.isInfected && !this.states.get(p.npcId)?.confessedBluff);
    if (unconfessedBluffer && ctx.runTime > 12 && (this.eventCooldowns.bluff || 0) <= 0) {
      const st = this.states.get(unconfessedBluffer.npcId);
      st.confessedBluff = true;
      return tryEmit(
        'bluff',
        30,
        unconfessedBluffer.npcId,
        t('sys.npc.chat.bluff', { perk: unconfessedBluffer.actualPerkLabel })
      );
    }

    return { chatter: null, infectedEvent };
  }

  getLiveStatusReport(npcId, ctx) {
    const prof = this.profiles.get(npcId);
    const nextTrader =
      ctx.nextTraderDist !== null ? t('sys.npc.report.nextTrader', { d: ctx.nextTraderDist }) : t('sys.npc.report.noTrader');
    return t('sys.npc.report.text', {
      name: prof.shortName,
      role: prof.role,
      goal: ctx.distToGoal,
      horde: ctx.hordeGap,
      hull: ctx.hullPct,
      battery: ctx.batteryPct,
      health: ctx.health,
      trader: nextTrader,
    });
  }

  getCrewChatMenu(npcId, ctx, activeSubmenu = null) {
    const prof = this.profiles.get(npcId);
    const st = this.states.get(npcId);
    if (!prof || !st) return null;

    if (activeSubmenu === 'story') {
      return {
        prompt: t('sys.npc.menu.storyPrompt', { name: prof.name, trait: prof.temperamentLabel }),
        options: [
          {
            id: 'branch:encourage',
            label: t('sys.npc.menu.encourage'),
            badge: t('sys.npc.menu.encourageBadge'),
            tone: 'good',
          },
          {
            id: 'branch:realistic',
            label: t('sys.npc.menu.realistic'),
            badge: t('sys.npc.menu.realisticBadge'),
            tone: 'warn',
          },
          {
            id: 'branch:joke',
            label: t('sys.npc.menu.joke'),
            badge: t('sys.npc.menu.jokeBadge'),
            tone: 'good',
          },
        ],
      };
    }

    const opts = [
      {
        id: 'status',
        label: t('sys.npc.menu.status'),
        sub: t('sys.npc.menu.statusSub'),
        badge: t('sys.npc.menu.statusBadge'),
        tone: 'good',
      },
      {
        id: 'story',
        label: st.talkedStory ? t('sys.npc.menu.storyAgain') : t('sys.npc.menu.storyFirst'),
        sub: t('sys.npc.menu.storySub'),
        badge: t('sys.npc.menu.storyBadge'),
        tone: 'warn',
      },
    ];

    if (st.hasConflict || this.hasActiveConflict()) {
      opts.push({
        id: 'resolve_conflict',
        label: t('sys.npc.menu.resolve'),
        sub: t('sys.npc.menu.resolveSub'),
        badge: t('sys.npc.menu.resolveBadge'),
        tone: 'warn',
      });
    } else {
      opts.push({
        id: 'banter',
        label: t('sys.npc.menu.banter'),
        sub: t('sys.npc.menu.banterSub'),
        badge: t('sys.npc.menu.banterBadge'),
        tone: 'good',
      });
    }

    opts.push({
      id: 'support',
      label: prof.supportLabel,
      sub: st.specialUsed ? t('sys.npc.menu.supportUsedSub') : prof.supportDesc,
      badge: st.specialUsed ? t('sys.npc.menu.supportUsedBadge') : t('sys.npc.menu.supportBadge'),
      tone: 'good',
      disabled: st.specialUsed,
    });

    // Şüpheli / Öksüren Yolcuyu Araçtan Atma (Müdahale Şansı!)
    opts.push({
      id: 'eject_suspect',
      label: st.infectionWarned ? t('sys.npc.menu.ejectWarned') : t('sys.npc.menu.eject'),
      sub: st.infectionWarned ? t('sys.npc.menu.ejectWarnedSub') : t('sys.npc.menu.ejectSub'),
      badge: st.infectionWarned ? t('sys.npc.menu.ejectWarnedBadge') : t('sys.npc.menu.ejectBadge'),
      tone: 'bad',
    });

    return { prompt: null, options: opts };
  }

  handleCrewChatAction(npcId, actionId, ctx) {
    const prof = this.profiles.get(npcId);
    const st = this.states.get(npcId);
    if (!prof || !st) return null;

    if (actionId === 'status') {
      return { reply: this.getLiveStatusReport(npcId, ctx), submenu: null, effect: null, voicePitch: prof.voicePitch };
    }
    if (actionId === 'story') {
      return {
        reply: t('sys.npc.reply.story', { name: prof.name, trait: prof.temperamentLabel }),
        submenu: 'story',
        effect: null,
        voicePitch: prof.voicePitch,
      };
    }
    if (actionId.startsWith('branch:')) {
      const br = actionId.slice(7);
      if (!st.talkedStory) {
        st.trust = Math.min(100, st.trust + (br === 'encourage' ? 14 : 10));
        st.talkedStory = true;
      }
      st.mood = br === 'encourage' ? 'heyecanli' : br === 'realistic' ? 'tetikte' : 'sakin';
      const reply =
        br === 'encourage'
          ? t('sys.npc.reply.encourage')
          : br === 'realistic'
            ? t('sys.npc.reply.realistic')
            : t('sys.npc.reply.joke');
      return { reply, submenu: null, effect: null, voicePitch: prof.voicePitch };
    }
    if (actionId === 'resolve_conflict') {
      for (const s of this.states.values()) {
        s.hasConflict = false;
        s.mood = 'sakin';
        s.trust = Math.min(100, s.trust + 10);
      }
      return {
        reply: t('sys.npc.reply.resolve'),
        submenu: null,
        effect: { clearConflict: true },
        voicePitch: prof.voicePitch,
      };
    }
    if (actionId === 'banter') {
      const others = (ctx.passengers || []).filter((p) => p.npcId !== npcId);
      const reply =
        others.length > 0
          ? t('sys.npc.reply.banterOther', { name: others[0].firstName || others[0].name })
          : CHECKPOINT_RESTRICTIONS_ENABLED
            ? t('sys.npc.reply.banterAloneCp')
            : t('sys.npc.reply.banterAlone');
      return { reply, submenu: null, effect: null, voicePitch: prof.voicePitch };
    }
    if (actionId === 'support' && !st.specialUsed) {
      st.specialUsed = true;
      st.trust = Math.min(100, st.trust + 8);
      st.mood = 'heyecanli';
      return { reply: prof.supportReply, submenu: null, effect: prof.supportEffect, voicePitch: prof.voicePitch };
    }
    if (actionId === 'eject_suspect') {
      return {
        reply: prof.isInfected
          ? t('sys.npc.reply.ejectInfected')
          : t('sys.npc.reply.ejectClean'),
        submenu: null,
        effect: { ejectPassengerId: npcId },
        voicePitch: prof.voicePitch,
      };
    }
    return null;
  }

  // =========================================================================
  // TRADER NPC ("Hurdacı Kaya") — Bounded Chat, Intel & Haggling
  // =========================================================================

  getTraderShout(outpost, ctx) {
    if (ctx.vehicleOnFire) return t('sys.trader.shout.fire');
    if (ctx.hullPct < 45) return t('sys.trader.shout.hull');
    if (ctx.inventory.parts >= 4) return t('sys.trader.shout.rich');
    return outpost.cfg.defaultShout;
  }

  getTraderGreeting(outpost, ctx) {
    const hasMech = (ctx.passengers || []).some((p) => p.actualRoleId === 'mechanic');
    if (outpost.index === 1 && !outpost.visited) {
      return t('sys.trader.greet.rocky');
    }
    if (outpost.index === 2 && !outpost.visited) {
      return t('sys.trader.greet.pass');
    }
    if (hasMech) {
      return t('sys.trader.greet.mech');
    }
    return t('sys.trader.greet.default', { label: outpost.cfg.label });
  }

  getTraderChatOptions(outpost, ctx) {
    const alreadyHaggled = this.traderState.haggledOutposts.has(outpost.cfg.id);
    const hasMech = (ctx.passengers || []).some((p) => p.actualRoleId === 'mechanic');
    return [
      {
        id: 'haggle',
        label: hasMech ? t('sys.trader.opt.haggleMech') : t('sys.trader.opt.haggle'),
        sub: alreadyHaggled
          ? t('sys.trader.opt.haggleDoneSub')
          : this.traderState.discountAvailable
            ? t('sys.trader.opt.haggleActiveSub')
            : t('sys.trader.opt.haggleSub'),
        badge: alreadyHaggled ? t('sys.trader.opt.haggleDoneBadge') : t('sys.trader.opt.haggleBadge'),
        tone: 'warn',
        disabled: alreadyHaggled || this.traderState.discountAvailable,
      },
      {
        id: 'intel',
        label: t('sys.trader.opt.intel'),
        sub: t('sys.trader.opt.intelSub', { zone: outpost.cfg.zoneHint }),
        badge: t('sys.trader.opt.intelBadge'),
        tone: 'good',
      },
      {
        id: 'tips',
        label: t('sys.trader.opt.tips'),
        sub: t('sys.trader.opt.tipsSub'),
        badge: t('sys.trader.opt.tipsBadge'),
        tone: 'good',
      },
      {
        id: 'crew_comment',
        label: t('sys.trader.opt.crew'),
        sub: t('sys.trader.opt.crewSub'),
        badge: t('sys.trader.opt.crewBadge'),
        tone: 'good',
      },
    ];
  }

  handleTraderChat(outpost, actionId, ctx) {
    const voicePitch = 310;
    const hasMech = (ctx.passengers || []).some((p) => p.actualRoleId === 'mechanic');

    if (actionId === 'haggle') {
      this.traderState.haggledOutposts.add(outpost.cfg.id);
      if (hasMech || ctx.reputation >= 68 || ctx.ownedUpgradeCount >= 1) {
        this.traderState.discountAvailable = true;
        this.traderState.mood = 'heyecanli';
        return {
          reply: hasMech
            ? t('sys.trader.reply.haggleMech')
            : t('sys.trader.reply.haggleRep', { rep: ctx.reputation }),
          discountGranted: true,
          voicePitch,
        };
      }
      this.traderState.mood = 'tetikte';
      return {
        reply: t('sys.trader.reply.haggleFail'),
        discountGranted: false,
        voicePitch,
      };
    }

    if (actionId === 'intel') {
      if (outpost.index === 0) {
        return {
          reply: CHECKPOINT_RESTRICTIONS_ENABLED
            ? t('sys.trader.reply.intel0Locked')
            : t('sys.trader.reply.intel0'),
          voicePitch,
        };
      }
      if (outpost.index === 1) {
        return {
          reply: CHECKPOINT_RESTRICTIONS_ENABLED
            ? t('sys.trader.reply.intel1Locked')
            : t('sys.trader.reply.intel1'),
          voicePitch,
        };
      }
      return {
        reply: CHECKPOINT_RESTRICTIONS_ENABLED
          ? t('sys.trader.reply.intel2Locked')
          : t('sys.trader.reply.intel2'),
        voicePitch,
      };
    }

    if (actionId === 'tips') {
      return {
        reply: t('sys.trader.reply.tips'),
        voicePitch,
      };
    }

    const upCount = ctx.ownedUpgradeCount || 0;
    const cleanCount = (ctx.passengers || []).filter((p) => !p.isInfected).length;
    return {
      reply: t('sys.trader.reply.crew', {
        vehicle: ctx.vehicleName,
        up: upCount,
        clean: cleanCount,
        verdict: cleanCount < 3 ? t('sys.trader.reply.crewLow') : t('sys.trader.reply.crewOk'),
      }),
      voicePitch,
    };
  }
}
