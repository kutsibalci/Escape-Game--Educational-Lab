// Dil sözlüğü kontrolü (Faz 4.9):  node scripts/i18n-check.mjs [--list dosya]
//
//  1. Kodda/HTML'de kullanılan her sabit anahtar (t('x'), data-i18n="x",
//     data-i18n-attr="title:x") hem tr hem en sözlüğünde var mı?
//  2. tr ile en aynı anahtarlara sahip mi?
//  3. Bilgi: dosya başına hâlâ kodda duran Türkçe metin sayısı
//     (src/lab ve src/dev geliştirici araçları sayılmaz).
//     --list <dosya-sonu> verilirse o dosyadaki kalan metinler yazdırılır.
// Eksik anahtar varsa çıkış kodu 1 olur.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getDict } from '../src/i18n/index.js';

const tr = getDict('tr');
const en = getDict('en');
// audio.js'deki ses kataloğu (adlar/açıklamalar) yalnızca lab sayfasında görünür
const SKIP = [/[\\/]i18n[\\/]/, /[\\/]lab[\\/]/, /[\\/]dev[\\/]/, /[\\/]audio\.js$/];
const TR_CHARS = /[çğıöşüÇĞİÖŞÜ]/;
const STRING_LIT = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|json)$/.test(name)) out.push(p);
  }
  return out;
}

const files = ['index.html', ...walk('src').filter((p) => !SKIP.some((r) => r.test(p)))];
const used = new Map(); // anahtar → ilk görüldüğü dosya
const leftovers = [];
const argi = process.argv.indexOf('--list');
const listFile = argi > 0 ? process.argv[argi + 1] : null;

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const add = (k) => used.has(k) || used.set(k, file);
  for (const m of src.matchAll(/\bt\(\s*['"]([\w.-]+)['"]/g)) add(m[1]);
  for (const m of src.matchAll(/data-i18n(?:-html)?="([\w.-]+)"/g)) add(m[1]);
  for (const m of src.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of m[1].split(';')) {
      const key = pair.split(':')[1]?.trim();
      if (key) add(key);
    }
  }
  // Kalan Türkçe: yorumları atıp string / HTML metin düğümlerine bak
  const code = src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
  const lits = file.endsWith('.html')
    ? [...code.matchAll(/>([^<>]*[çğıöşüÇĞİÖŞÜ][^<>]*)</g)].map((m) => m[1].trim())
    : [...code.matchAll(STRING_LIT)].map((m) => m[0]).filter((s) => TR_CHARS.test(s));
  if (lits.length) leftovers.push([lits.length, file]);
  if (listFile && file.replace(/\\/g, '/').endsWith(listFile)) {
    for (const l of lits) console.log('  ' + l.slice(0, 140).replace(/\n/g, ' '));
  }
}

const missing = [...used].filter(([k]) => !(k in tr) || !(k in en));
const onlyTr = Object.keys(tr).filter((k) => !(k in en));
const onlyEn = Object.keys(en).filter((k) => !(k in tr));

console.log(`Kullanılan anahtar: ${used.size} · tr: ${Object.keys(tr).length} · en: ${Object.keys(en).length}`);
for (const [k, f] of missing) {
  console.log(`EKSİK  ${k}  (${f}) ${k in tr ? '' : '[tr yok]'}${k in en ? '' : '[en yok]'}`);
}
for (const k of onlyTr) console.log(`SADECE TR  ${k}`);
for (const k of onlyEn) console.log(`SADECE EN  ${k}`);
console.log('\nKodda kalan Türkçe metin (dosya başına):');
for (const [n, f] of leftovers.sort((a, b) => b[0] - a[0])) console.log(`${String(n).padStart(5)}  ${f}`);
console.log(`TOPLAM ${leftovers.reduce((s, [n]) => s + n, 0)}`);
process.exit(missing.length || onlyTr.length || onlyEn.length ? 1 : 0);
