// Dil altyapısı.
//
// Kullanım (JS):   t('menu.play')                    → "OYNA" / "PLAY"
//                  t('horde.graceStart', { sec: 10 }) → "{sec}" yer tutucusu doldurulur
// Kullanım (HTML): <span data-i18n="menu.play">OYNA</span>
//                  <button data-i18n-attr="title:pause.resumeHint">…</button>
//
// Yeni metin eklerken anahtarı hem tr.js hem en.js'e yaz. İngilizce karşılığı yoksa
// Türkçe gösterilir, Türkçe de yoksa anahtarın kendisi (geliştirmede konsola uyarı düşer).
import trCore from './tr.js';
import enCore from './en.js';
// Faz 4.9: metinler alanlara göre parçalara bölündü (her parça { tr, en } döner)
import html from './parts/html.js';
import mainA from './parts/mainA.js';
import mainB from './parts/mainB.js';
import mainC from './parts/mainC.js';
import sys from './parts/sys.js';
import data from './parts/data.js';

const PARTS = [html, mainA, mainB, mainC, sys, data];
const tr = Object.assign({}, trCore, ...PARTS.map((p) => p.tr));
const en = Object.assign({}, enCore, ...PARTS.map((p) => p.en));

export const LANGUAGES = [
  { id: 'tr', label: 'TÜRKÇE' },
  { id: 'en', label: 'ENGLISH' },
];

const DICTS = { tr, en };
let current = 'tr';
const listeners = new Set();
const warned = new Set();
// Veri tablolarındaki (bölüm adı, malzeme adı…) metinleri dile göre yeniden yazan fonksiyonlar
const dataLocalizers = [];

export function getLanguage() {
  return current;
}

export function isSupportedLanguage(id) {
  return Object.prototype.hasOwnProperty.call(DICTS, id);
}

/** Dili değiştirir, sayfadaki işaretli metinleri yeniler ve dinleyicileri çağırır. */
export function setLanguage(id) {
  if (!isSupportedLanguage(id)) return false;
  current = id;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = id;
    applyStaticTranslations(document);
  }
  for (const fn of dataLocalizers) fn(id);
  for (const fn of listeners) fn(id);
  return true;
}

/**
 * Veri tablolarının ad/açıklama alanlarını geçerli dile çeviren bir fonksiyon kaydeder.
 * Fonksiyon hemen bir kez, sonra her dil değişiminde (arayüz dinleyicilerinden önce)
 * çağrılır. Böylece `lvl.name` gibi alanları okuyan her yer otomatik olarak çevrilir.
 */
export function registerDataLocalizer(fn) {
  dataLocalizers.push(fn);
  fn(current);
}

/** Dil değişince çağrılacak fonksiyonu kaydeder; kaydı silen fonksiyonu döner. */
export function onLanguageChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key, params) {
  let str = DICTS[current][key];
  if (str === undefined) str = DICTS.tr[key];
  if (str === undefined) {
    if (import.meta.env?.DEV && !warned.has(key)) {
      warned.add(key);
      console.warn(`[i18n] eksik anahtar: ${key}`);
    }
    return key;
  }
  if (params) {
    str = str.replace(/\{(\w+)\}/g, (m, name) => (params[name] !== undefined ? String(params[name]) : m));
  }
  return str;
}

/**
 * `data-i18n` (metin) ve `data-i18n-attr` ("attr:anahtar;attr2:anahtar2") işaretli
 * öğeleri geçerli dile çevirir.
 */
export function applyStaticTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  // İçinde <b>, <br> gibi biçim olan metinler (sözlükteki değer HTML olarak yazılır;
  // yalnızca bizim yazdığımız sabit metinler için — kullanıcı girdisi asla)
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    }
  });
}

/** Birleşik sözlük (kontrol betiği için). */
export function getDict(lang = 'tr') {
  return DICTS[lang] || {};
}

/** Sözlük tutarlılığı (testler ve geliştirme için): tr'de olup en'de olmayan anahtarlar. */
export function missingKeys(lang = 'en') {
  return Object.keys(DICTS.tr).filter((k) => !(k in DICTS[lang]));
}
