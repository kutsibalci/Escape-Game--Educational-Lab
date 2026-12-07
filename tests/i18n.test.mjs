import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDict, t, setLanguage } from '../src/i18n/index.js';

const tr = getDict('tr');
const en = getDict('en');
const params = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('tr ve en aynı anahtarlara sahip', () => {
  const a = Object.keys(tr).sort();
  const b = Object.keys(en).sort();
  assert.deepEqual(a.filter((k) => !(k in en)), [], 'en sözlüğünde eksik');
  assert.deepEqual(b.filter((k) => !(k in tr)), [], 'tr sözlüğünde eksik');
});

test('çevirilerde boş metin yok', () => {
  for (const [lang, d] of [['tr', tr], ['en', en]]) {
    const empty = Object.entries(d).filter(([, v]) => typeof v !== 'string' || !v.trim()).map(([k]) => k);
    assert.deepEqual(empty, [], `${lang} boş`);
  }
});

test('her çeviride aynı {parametreler} var', () => {
  const bad = Object.keys(tr).filter((k) => k in en && params(tr[k]) !== params(en[k]));
  assert.deepEqual(bad, []);
});

test('t(): parametre doldurma, tr yedeği ve eksik anahtar', () => {
  setLanguage('en');
  const k = Object.keys(tr).find((x) => /\{\w+\}/.test(tr[x]));
  const name = params(tr[k]).split(',')[0];
  assert.ok(!t(k, { [name]: 'ZZ' }).includes(`{${name}}`));
  assert.equal(t('yok.boyle.bir.anahtar'), 'yok.boyle.bir.anahtar');
  setLanguage('tr');
  assert.equal(setLanguage('de'), false);
});
