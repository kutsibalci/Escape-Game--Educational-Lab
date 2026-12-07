import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installStorage } from './_storage.mjs';

installStorage();
const { getDailyChallenge, computeDailyScore, dateKey, previousDateKey, buildDailyDifficulty } = await import('../src/systems/dailyChallenge.js');
const { createDefaultSaveState } = await import('../src/systems/saveManager.js');

test('aynı gün herkes için aynı meydan okuma', () => {
  const d = new Date(2026, 11, 7);
  const a = getDailyChallenge(createDefaultSaveState(), d);
  const b = getDailyChallenge(createDefaultSaveState(), new Date(2026, 11, 7, 23, 59));
  assert.deepEqual({ ...a, mods: a.mods.map((m) => m.id) }, { ...b, mods: b.mods.map((m) => m.id) });
  assert.equal(a.date, '2026-12-07');
  assert.equal(a.mods.length, 2);
  assert.notEqual(a.mods[0].id, a.mods[1].id);
});

test('yeni oyuncu için bölüm her zaman 1', () => {
  for (let day = 1; day <= 28; day++) {
    const c = getDailyChallenge(createDefaultSaveState(), new Date(2026, 1, day));
    assert.equal(c.levelOrder, 1);
  }
});

test('tarih yardımcıları ay ve yıl sınırını geçer', () => {
  assert.equal(dateKey(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(previousDateKey('2026-03-01'), '2026-02-28');
  assert.equal(previousDateKey('2027-01-01'), '2026-12-31');
});

test('günlük zorluk kimliği daily olur', () => {
  const c = getDailyChallenge(createDefaultSaveState(), new Date(2026, 11, 7));
  assert.equal(buildDailyDifficulty(c).id, 'daily');
});

test('puan: bitiş, tahliye ve kontrol noktası cezası', () => {
  assert.equal(computeDailyScore({ outcome: 'completed', runTime: 600 }), 1000);
  assert.equal(computeDailyScore({ outcome: 'completed', runTime: 500 }), 1200);
  assert.equal(computeDailyScore({ outcome: 'extracted' }), 500);
  assert.equal(computeDailyScore({ outcome: 'completed', runTime: 600, usedCheckpoint: true }), 750);
  assert.equal(computeDailyScore({ outcome: 'failed', progress: 2 }), 600, 'ilerleme 1 ile sınırlı');
});
