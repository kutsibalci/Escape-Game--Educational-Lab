import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installStorage } from './_storage.mjs';
import { RADIO_LOGS, getRadioLogsForLevel } from '../src/data/radioLogs.js';
import { LEVELS } from '../src/data/progressionCatalog.js';
import { getDict } from '../src/i18n/index.js';

installStorage();
const { SaveManager } = await import('../src/systems/saveManager.js');

test('her bölümde 2 telsiz kaydı, kimlikler benzersiz (Faz 6.5)', () => {
  assert.equal(new Set(RADIO_LOGS.map((l) => l.id)).size, RADIO_LOGS.length);
  for (const lvl of LEVELS) assert.equal(RADIO_LOGS.filter((l) => l.levelId === lvl.id).length, 2, lvl.id);
  for (const l of RADIO_LOGS) assert.ok(l.frac > 0 && l.frac < 1 && Math.abs(l.side) === 1, l.id);
});

test('her kaydın iki dilde başlığı, göndereni ve metni var', () => {
  for (const lang of ['tr', 'en']) {
    const d = getDict(lang);
    for (const l of RADIO_LOGS) for (const f of ['title', 'from', 'body']) assert.ok(d[`log.${l.id}.${f}`], `${lang} log.${l.id}.${f}`);
  }
});

test('bulunan kayıt bir daha dünyaya konmaz', () => {
  assert.equal(getRadioLogsForLevel('level_1', []).length, 2);
  assert.deepEqual(getRadioLogsForLevel('level_1', ['log_1']).map((l) => l.id), ['log_2']);
});

test('arşiv kaydı: tekrar eklenmez, bozuk değerler temizlenir', () => {
  const st = installStorage();
  const sm = new SaveManager();
  assert.equal(sm.addRadioLog('log_3'), true);
  assert.equal(sm.addRadioLog('log_3'), false);
  assert.equal(sm.addRadioLog('<script>'), false);
  assert.deepEqual(JSON.parse(st.getItem('vadi_kacisi_save_v1')).radioLogs, ['log_3']);
  installStorage({ vadi_kacisi_save_v1: JSON.stringify({ version: 1, radioLogs: ['log_1', 'log_1', 5, 'x', 'log_2'] }) });
  assert.deepEqual(new SaveManager().state.radioLogs, ['log_1', 'log_2']);
});
