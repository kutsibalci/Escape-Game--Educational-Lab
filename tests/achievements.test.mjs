import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, findNewAchievements, achievementProgress } from '../src/data/achievements.js';
import { getDict } from '../src/i18n/index.js';

test('başarım kimlikleri benzersiz ve hedefleri pozitif', () => {
  const ids = ACHIEVEMENTS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of ACHIEVEMENTS) assert.ok(a.target > 0, a.id);
});

test('her başarımın iki dilde adı ve açıklaması var', () => {
  for (const lang of ['tr', 'en']) {
    const d = getDict(lang);
    const missing = ACHIEVEMENTS.filter((a) => !Object.keys(d).some((k) => k.startsWith(`ach.${a.id}.`))).map((a) => a.id);
    assert.deepEqual(missing, [], lang);
  }
});

test('açık olanlar tekrar verilmez; boş bağlam çökmez', () => {
  const ctx = { save: { tutorialDone: true, daily: {} }, life: {} };
  const first = findNewAchievements(ctx, {});
  assert.ok(first.some((a) => a.id === 'first_steps'));
  const again = findNewAchievements(ctx, { first_steps: true });
  assert.ok(!again.some((a) => a.id === 'first_steps'));
});

test('ilerleme etiketi hedefi aşmaz', () => {
  const a = ACHIEVEMENTS.find((x) => x.unit === 'km');
  const p = achievementProgress(a, { save: {}, life: { distanceM: a.target * 3 } });
  assert.equal(p.frac, 1);
  assert.match(p.label, /km$/);
});
