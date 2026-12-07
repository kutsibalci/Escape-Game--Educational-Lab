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

test('dışa aktarılan kayıt geri içe aktarılabilir (Faz 6.2)', () => {
  const st = installStorage();
  const sm = new SaveManager();
  sm.recordStars('level_1', 3);
  sm.save();
  const json = sm.exportJson();
  installStorage();
  const other = new SaveManager();
  assert.equal(other.getTotalStars(), 0);
  assert.deepEqual(other.importJson(json), { ok: true });
  assert.equal(other.state.bestStars.level_1, 3);
  assert.equal(other.state.exportedAt, undefined);
  assert.ok(st);
});

test('geçersiz içe aktarma mevcut kaydı bozmaz', () => {
  const st = installStorage();
  const sm = new SaveManager();
  sm.recordStars('level_1', 2);
  sm.save();
  const before = st.getItem(KEY);
  assert.deepEqual(sm.importJson('{bozuk'), { ok: false, reason: 'parse' });
  assert.deepEqual(sm.importJson('[1,2]'), { ok: false, reason: 'invalid' });
  assert.deepEqual(sm.importJson('{"a":1}'), { ok: false, reason: 'invalid' });
  assert.deepEqual(sm.importJson(JSON.stringify({ version: SAVE_VERSION + 1 })), { ok: false, reason: 'newer' });
  assert.equal(st.getItem(KEY), before);
});

test('başarılı içe aktarmada önceki kayıt yedeklenir', () => {
  const st = installStorage();
  const sm = new SaveManager();
  const before = JSON.stringify(sm.state);
  assert.equal(sm.importJson(JSON.stringify({ version: 1 })).ok, true);
  assert.equal(st.getItem(BACKUP), before);
});

test('ilk açılışta dil sistem diline göre seçilir', async () => {
  const { detectBrowserLanguage } = await import('../src/systems/saveManager.js');
  const orig = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const setNav = (languages, language) =>
    Object.defineProperty(globalThis, 'navigator', { value: { languages, language }, configurable: true });
  try {
    setNav(['tr-TR', 'en-US'], 'tr-TR');
    assert.equal(detectBrowserLanguage(), 'tr');
    setNav(['de-DE'], 'de-DE');
    assert.equal(detectBrowserLanguage(), 'en');
    setNav([], undefined);
    assert.equal(detectBrowserLanguage(), 'tr');
    setNav(['en-GB'], 'en-GB');
    installStorage();
    assert.equal(new SaveManager().state.language, 'en');
  } finally {
    if (orig) Object.defineProperty(globalThis, 'navigator', orig);
  }
});
