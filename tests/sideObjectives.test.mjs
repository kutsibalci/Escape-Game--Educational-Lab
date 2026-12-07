import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIDE_OBJECTIVES, pickSideObjectives } from '../src/systems/sideObjectives.js';

function seeded(seed) {
  let a = seed >>> 0;
  return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
}

test('her seferde birbirinden farklı 2 görev seçilir', () => {
  for (let s = 1; s < 200; s++) {
    const picks = pickSideObjectives(1, 2, seeded(s));
    assert.equal(picks.length, 2);
    assert.notEqual(picks[0].id, picks[1].id);
    for (const p of picks) assert.equal(p.done, false);
  }
});

test('havuzdan fazlası istenirse havuz kadar döner', () => {
  assert.equal(pickSideObjectives(1, 99).length, SIDE_OBJECTIVES.length);
});

test('zombi hedefi bölümle artar', () => {
  const z = SIDE_OBJECTIVES.find((o) => o.id === 'zombies');
  assert.equal(z.target(1), 15);
  assert.equal(z.target(4), 30);
});

test('ödül nesnesi kopyalanır, tanım değişmez', () => {
  const [p] = pickSideObjectives(1, 1, () => 0);
  p.reward.parts = 999;
  const def = SIDE_OBJECTIVES.find((o) => o.id === p.id);
  assert.notEqual(def.reward.parts, 999);
});
