import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeRunStars, getParTimeSec, formatMMSS, STAR_RESCUE_MIN } from '../src/systems/runStars.js';

test('hedef süre bölüm sırasıyla 30 sn artar', () => {
  assert.equal(getParTimeSec(1), 240);
  assert.equal(getParTimeSec(4), 330);
  assert.equal(getParTimeSec(0), 240, 'geçersiz sıra Bölüm 1 sayılır');
  assert.equal(getParTimeSec('x'), 240);
});

test('bitirmeden yıldız verilmez', () => {
  for (const outcome of ['failed', 'extracted', undefined]) {
    const r = computeRunStars({ outcome, rescued: 10, runTimeSec: 10, levelOrder: 1 });
    assert.equal(r.stars, 0, `outcome=${outcome}`);
  }
});

test('üç yıldız: bitir + kurtar + süre', () => {
  const r = computeRunStars({ outcome: 'completed', rescued: STAR_RESCUE_MIN, runTimeSec: 240, levelOrder: 1 });
  assert.equal(r.stars, 3);
  assert.deepEqual(r.checks.map((c) => c.id), ['finish', 'rescue', 'time']);
});

test('süre aşılırsa ve yolcu azsa tek yıldız', () => {
  const r = computeRunStars({ outcome: 'completed', rescued: 0, runTimeSec: 241, levelOrder: 1 });
  assert.equal(r.stars, 1);
});

test('süre 0 ise süre yıldızı verilmez', () => {
  const r = computeRunStars({ outcome: 'completed', rescued: 5, runTimeSec: 0, levelOrder: 1 });
  assert.equal(r.stars, 2);
});

test('formatMMSS', () => {
  assert.equal(formatMMSS(0), '00:00');
  assert.equal(formatMMSS(65.4), '01:05');
  assert.equal(formatMMSS(-3), '00:00');
  assert.equal(formatMMSS(3600), '60:00');
});
