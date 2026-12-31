#!/usr/bin/env node
// Baut labor.js (Bündel für das Lesezeichen) und index.json (Verzeichnis für DX) aus src/kern.js und teile/.
//
//   node tools/build.js                 erzeugen und schreiben
//   node tools/build.js --pruefen       nur prüfen: Regeln, und ob labor.js/index.json aktuell sind
//   --basis <git-ref>                   Stand, gegen den unveränderliche Varianten geprüft werden (Standard: HEAD)
//
// Keine Abhängigkeiten ausser Node 20+.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const BASIS_URL = 'https://hochparterre.github.io/hp-labor/'; // öffentliche, verschlüsselte Auslieferung
const STATUS = ['entwurf', 'diskussion', 'bestellt', 'umgesetzt', 'verworfen'];
// Felder, die sich ändern dürfen, auch wenn eine Variante nicht mehr «entwurf» ist
const META_FELDER = ['titel', 'beschreibung', 'status', 'von', 'erstellt', 'notiz'];
const SCHALTER = ['masonry', 'stagger', 'jitter', 'strength'];
const FELDER = ['key', 'basis', 'css', 'setup', 'teardown', ...SCHALTER, ...META_FELDER];

// Was Varianten nie tun dürfen: Daten senden, lesen oder speichern, fremden Code laden, HTML einschleusen.
// Eine Schutzschiene gegen Versehen, kein Ersatz für das Lesen im Pull Request.
const VERBOTEN = [
  [/\bfetch\s*\(/, 'fetch()'],
  [/XMLHttpRequest/, 'XMLHttpRequest'],
  [/sendBeacon/, 'sendBeacon'],
  [/WebSocket|EventSource/, 'WebSocket/EventSource'],
  [/document\s*\.\s*cookie/, 'document.cookie'],
  [/localStorage|sessionStorage|indexedDB/, 'Speicher im Browser'],
  [/\beval\s*\(|\bFunction\s*\(|setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/, 'Code aus Text (eval, Function)'],
  [/\bimport\s*\(|importScripts/, 'import()'],
  [/createElement\s*\(\s*['"`](script|iframe|object|embed|link|form)/i, 'script/iframe/link/form erzeugen'],
  [/innerHTML|outerHTML|insertAdjacentHTML|document\s*\.\s*write/, 'HTML einsetzen (innerHTML, document.write)'],
  [/postMessage/, 'postMessage'],
  [/\.(value|password|submit)\b\s*(=|\()/, 'Formulare lesen oder absenden'],
  [/https?:\/\//, 'externe Adresse'],
  [/@import|url\s*\(\s*['"]?(?!data:)/i, 'CSS lädt von aussen (@import, url())'],
];

const fehler = [];
const fail = (wo, was) => fehler.push(`${wo}: ${was}`);
const rel = f => path.relative(ROOT, f);

function lade(datei) {
  const src = fs.readFileSync(datei, 'utf8');
  const module = { exports: {} };
  try {
    new Function('module', 'exports', src)(module, module.exports); // eigener Code aus dem Repository
  } catch (e) {
    fail(rel(datei), 'lässt sich nicht laden: ' + e.message);
    return { src, obj: null };
  }
  return { src, obj: module.exports };
}

function pruefeQuelle(datei, src) {
  const ohneKommentare = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  for (const [re, name] of VERBOTEN) if (re.test(ohneKommentare)) fail(rel(datei), `nicht erlaubt: ${name}`);
}

const hash = v => crypto.createHash('sha256').update(JSON.stringify(
  Object.keys(v).filter(k => !META_FELDER.includes(k)).sort().map(k => [k, typeof v[k] === 'function' ? String(v[k]) : v[k]])
)).digest('hex').slice(0, 16);

// --- Teile und Varianten einlesen ---
const teileDir = path.join(ROOT, 'teile');
const teile = [];
for (const ordner of fs.readdirSync(teileDir).sort()) {
  const dir = path.join(teileDir, ordner);
  if (!fs.statSync(dir).isDirectory()) continue;
  const teilDatei = path.join(dir, 'teil.js');
  if (!fs.existsSync(teilDatei)) { fail(rel(dir), 'teil.js fehlt'); continue; }
  const { src: teilSrc, obj: t } = lade(teilDatei);
  if (!t) continue;
  const wo = rel(teilDatei);
  pruefeQuelle(teilDatei, teilSrc.replace(/seite:\s*'[^']*'/, "seite: ''"));
  if (t.key !== ordner) fail(wo, `key muss «${ordner}» sein (wie der Ordner)`);
  if (!/^[a-z0-9-]{2,30}$/.test(ordner)) fail(wo, 'Ordnername: nur a–z, 0–9 und -');
  for (const f of ['titel', 'beschreibung', 'seite', 'pfad']) if (typeof t[f] !== 'string' || !t[f].trim()) fail(wo, `${f} fehlt`);
  if (t.seite && !/^https:\/\/(www\.)?hochparterre\.ch\//.test(t.seite)) fail(wo, 'seite muss auf https://www.hochparterre.ch/ liegen');
  try { new RegExp(t.pfad); } catch { fail(wo, 'pfad ist kein gültiger regulärer Ausdruck'); }
  if (t.ziel != null && typeof t.ziel !== 'string') fail(wo, 'ziel muss ein CSS-Selektor sein');
  if (t.motor != null && typeof t.motor !== 'function') fail(wo, 'motor muss eine Funktion sein');

  const varianten = [];
  for (const datei of fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'teil.js').sort()) {
    const voll = path.join(dir, datei);
    const { src, obj: v } = lade(voll);
    if (!v) continue;
    const w = rel(voll);
    pruefeQuelle(voll, src);
    const key = datei.slice(0, -3);
    if (v.key !== key) fail(w, `key muss «${key}» sein (wie der Dateiname)`);
    if (!/^[a-z0-9-]{2,40}$/.test(key) || key === 'original') fail(w, 'Dateiname: nur a–z, 0–9 und -, nicht «original»');
    for (const f of ['titel', 'beschreibung', 'von']) if (typeof v[f] !== 'string' || !v[f].trim()) fail(w, `${f} fehlt`);
    if (!STATUS.includes(v.status)) fail(w, `status muss einer von ${STATUS.join(', ')} sein`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.erstellt || '')) fail(w, 'erstellt als JJJJ-MM-TT');
    for (const k of Object.keys(v)) if (!FELDER.includes(k)) fail(w, `unbekanntes Feld «${k}»`);
    if (v.css != null && typeof v.css !== 'string') fail(w, 'css muss Text sein');
    for (const f of ['setup', 'teardown']) if (v[f] != null && typeof v[f] !== 'function') fail(w, `${f} muss eine Funktion sein`);
    for (const f of SCHALTER) if (v[f] != null && typeof v[f] !== 'boolean') fail(w, `${f} muss true oder false sein`);
    if (!v.css && !v.setup && !SCHALTER.some(f => v[f])) fail(w, 'die Variante ändert nichts (css, setup oder ein Schalter fehlt)');
    varianten.push({ datei: voll, src, v, hash: hash(v) });
  }
  for (const x of varianten) {
    if (x.v.basis && !varianten.some(y => y.v.key === x.v.basis)) fail(rel(x.datei), `basis «${x.v.basis}» gibt es in diesem Teil nicht`);
  }
  for (const f of ['rahmen', 'bloecke']) if (t[f] != null && typeof t[f] !== 'string') fail(wo, `${f} muss ein CSS-Selektor sein`);
  if (t.kachel != null && !varianten.some(y => y.v.key === t.kachel && y.v.status !== 'verworfen')) fail(wo, `kachel «${t.kachel}» ist keine Variante dieses Teils (oder verworfen)`);
  // Reihenfolge: nach Datum, dann Name
  varianten.sort((a, b) => (a.v.erstellt || '').localeCompare(b.v.erstellt || '') || a.v.key.localeCompare(b.v.key));
  teile.push({ ordner, teilDatei, teilSrc, t, varianten });
}

// --- Unveränderlich: Varianten, die nicht mehr «entwurf» sind, bleiben, wie sie besprochen wurden ---
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const basisRef = arg('--basis') || 'HEAD';
let vorher = null;
if (!/^0+$/.test(basisRef)) {
  try { vorher = JSON.parse(execFileSync('git', ['show', `${basisRef}:index.json`], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString()); }
  catch { vorher = null; } // erster Lauf oder Stand ohne index.json
}
if (vorher && Array.isArray(vorher.teile)) {
  for (const vt of vorher.teile) for (const vv of vt.varianten || []) {
    if (vv.status === 'entwurf') continue;
    const t = teile.find(x => x.ordner === vt.key);
    const jetzt = t && t.varianten.find(x => x.v.key === vv.key);
    const wo = `teile/${vt.key}/${vv.key}.js`;
    if (!jetzt) fail(wo, `wurde gelöscht, ist aber «${vv.status}». Nicht löschen, sondern status: 'verworfen' setzen (Links in DX zeigen darauf).`);
    else if (jetzt.hash !== vv.hash) fail(wo, `ist «${vv.status}» und darf nicht mehr geändert werden. Neue Variante anlegen (z.B. ${vv.key}-2 mit basis: '${vv.key}').`);
  }
}

// --- Bündel und Verzeichnis erzeugen ---
const modul = src => `(() => { const module = { exports: {} }; const exports = module.exports;\n${src}\n;return module.exports; })()`;
const kern = fs.readFileSync(path.join(ROOT, 'src', 'kern.js'), 'utf8');
const teileJs = teile.map(x =>
  `(() => { const t = ${modul(x.teilSrc)};\nt.varianten = [\n${x.varianten.map(y => modul(y.src)).join(',\n')}\n];\nreturn t; })()`
).join(',\n');

const inhalt = crypto.createHash('sha256').update(kern + teileJs).digest('hex').slice(0, 7);
const datum = teile.flatMap(x => x.varianten.map(y => y.v.erstellt)).filter(Boolean).sort().pop() || '';
const stand = `${datum} · ${inhalt}`;

const META = { stand, fassung: inhalt, basis: BASIS_URL };
const bundle = `// Erzeugt von tools/build.js – nicht von Hand ändern. Quelle: src/kern.js und teile/.
// Layout-Labor für hochparterre.ch · Stand ${stand}
(() => {
const META = ${JSON.stringify(META)};
const TEILE = [
${teileJs}
];
${kern}
})();
`;

const code = v => ({
  css: v.css || null,
  setup: v.setup ? String(v.setup) : null,
  teardown: v.teardown ? String(v.teardown) : null,
  schalter: SCHALTER.filter(f => v[f]),
});
const index = {
  schema: 1,
  stand,
  fassung: inhalt,
  labor: BASIS_URL + 'labor.js',
  installieren: BASIS_URL,
  status: STATUS,
  teile: teile.map(x => ({
    key: x.t.key,
    titel: x.t.titel,
    beschreibung: x.t.beschreibung,
    seite: x.t.seite,
    ziel: x.t.ziel || null,
    bloecke: x.t.bloecke || (x.t.ziel ? x.t.ziel.split(',').map(z => z.trim() + ' > *').join(', ') : null),
    kachel: x.t.kachel || (x.varianten.find(y => y.v.status !== 'verworfen') || { v: {} }).v.key || null,
    motor: x.t.motor ? String(x.t.motor) : null,
    varianten: x.varianten.map(({ v, hash: h }) => ({
      key: v.key,
      titel: v.titel,
      beschreibung: v.beschreibung,
      status: v.status,
      erstellt: v.erstellt,
      von: v.von,
      basis: v.basis || null,
      notiz: v.notiz || null,
      hash: h,
      testlink: `${BASIS_URL}t/#${x.t.key}/${v.key}&v=${inhalt}`,
      livelink: `${x.t.seite}#labor=${x.t.key}/${v.key}&v=${inhalt}`,
      code: code(v),
    })),
  })),
};
const indexJson = JSON.stringify(index, null, 2) + '\n';

// Syntax des Bündels prüfen
try { new Function(bundle); } catch (e) { fail('labor.js', 'Bündel ist kein gültiges JavaScript: ' + e.message); }

if (fehler.length) {
  console.error('Layout-Labor: Prüfung fehlgeschlagen\n\n- ' + fehler.join('\n- '));
  process.exit(1);
}

const ziele = [['labor.js', bundle], ['index.json', indexJson]];
if (process.argv.includes('--pruefen')) {
  const alt = ziele.filter(([f, c]) => !fs.existsSync(path.join(ROOT, f)) || fs.readFileSync(path.join(ROOT, f), 'utf8') !== c);
  if (alt.length) {
    console.error(`Layout-Labor: ${alt.map(a => a[0]).join(' und ')} nicht aktuell. Bitte «node tools/build.js» laufen lassen und mitcommitten.`);
    process.exit(1);
  }
  console.log(`Layout-Labor: Prüfung bestanden (${teile.length} Teile, ${teile.reduce((n, x) => n + x.varianten.length, 0)} Varianten, Stand ${stand}).`);
} else {
  for (const [f, c] of ziele) fs.writeFileSync(path.join(ROOT, f), c);
  console.log(`Layout-Labor: labor.js und index.json geschrieben (Stand ${stand}).`);
}
