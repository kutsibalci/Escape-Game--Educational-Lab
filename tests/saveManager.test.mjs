import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installStorage } from './_storage.mjs';

const KEY = 'vadi_kacisi_save_v1';
const BACKUP = 'vadi_kacisi_save_v1_yedek';
installStorage();
const { SaveManager, SAVE_VERSION, createDefaultSaveState } = await import('../src/systems/saveManager.js');

test('boş depoda varsayılan kayıt oluşturulur ve yazılır', () => {
  const st = installStorage();
  const sm = new SaveManager();
  assert.equal(sm.loadIssue, null);
  assert.ok(st.getItem(KEY));
  assert.equal(sm.state.version, SAVE_VERSION);
});

test('bozuk JSON yedeklenir, oyun varsayılanla açılır', () => {
  const st = installStorage({ [KEY]: '{bozuk' });
  const sm = new SaveManager();
  assert.equal(sm.loadIssue, 'corrupt');
  assert.equal(st.getItem(BACKUP), '{bozuk');
  assert.deepEqual(Object.keys(sm.state).sort(), Object.keys(createDefaultSaveState()).sort());
});

test('null kayıt bozuk sayılır', () => {
  installStorage({ [KEY]: 'null' });
  assert.equal(new SaveManager().loadIssue, 'corrupt');
});

test('daha yeni sürümün kaydı yedeklenir', () => {
  const st = installStorage({ [KEY]: JSON.stringify({ version: SAVE_VERSION + 5 }) });
  const sm = new SaveManager();
  assert.equal(sm.loadIssue, 'newer');
  assert.ok(st.getItem(BACKUP));
});

test('çöp alanlar temizlenir, yıldızlar 0–3 aralığına sıkıştırılır', () => {
  installStorage({
    [KEY]: JSON.stringify({ version: 1, materials: 'çöp', bestStars: { level_1: 9, level_2: -4, level_3: 'x' }, fazla: 1 }),
  });
  const sm = new SaveManager();
  assert.equal(typeof sm.state.materials, 'object');
  for (const v of Object.values(sm.state.bestStars)) assert.ok(v >= 1 && v <= 3, `yıldız ${v}`);
});

test('recordStars yalnızca daha iyi sonucu saklar', () => {
  installStorage();
  const sm = new SaveManager();
  assert.deepEqual(sm.recordStars('level_1', 2), { prev: 0, best: 2, improved: true });
  assert.deepEqual(sm.recordStars('level_1', 1), { prev: 2, best: 2, improved: false });
  sm.recordStars('level_2', 7);
  assert.equal(sm.state.bestStars.level_2, 3);
  assert.equal(sm.getTotalStars(), 5);
});

test('depolama hata verse de oyun çökmez', () => {
  globalThis.window = {
    localStorage: {
      getItem() { throw new Error('kapalı'); },
      setItem() { throw new Error('dolu'); },
    },
  };
  const sm = new SaveManager();
  assert.ok(sm.state);
  assert.doesNotThrow(() => sm.save());
});
