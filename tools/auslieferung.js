#!/usr/bin/env node
// Legt die aktuelle Fassung verschlüsselt in den Ordner der öffentlichen Auslieferung (Repository hp-labor, GitHub Pages).
//
//   LABOR_PASSWORT=… node tools/auslieferung.js <zielordner> [--bilder <ordner>]
//
// Im Ziel entstehen:
//   v/<fassung>/labor.enc, index.enc, bilder/<hash>.enc   verschlüsselt, unveränderlich (Archiv); der Name des
//   Bildes ist ein Hash aus Schlüssel und <teil>__<variante>__<breite oder «kachel»>, damit er nichts verrät
//   aktuell.json, fassungen.json                                                öffentlich: nur Fassung, Datum, Salz
//   index.html, t/index.html, labor-web.js, .nojekyll                           öffentliche Seiten (ohne Inhalte)
// Bestehende Fassungen bleiben, auch wenn ihre Varianten in der Quelle gelöscht sind; Links aus DX und Jira tragen die Fassung.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./krypto');

const ROOT = path.join(__dirname, '..');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ziel = process.argv[2];
const bilder = arg('--bilder');
const passwort = process.env.LABOR_PASSWORT;

if (!ziel) { console.error('Zielordner fehlt.'); process.exit(1); }
if (!passwort || passwort.length < 12) { console.error('LABOR_PASSWORT fehlt oder ist kürzer als 12 Zeichen.'); process.exit(1); }

const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));
const labor = fs.readFileSync(path.join(ROOT, 'labor.js'));
const fassung = index.fassung;
if (!/^[0-9a-f]{7}$/.test(fassung)) { console.error('index.json ohne gültige Fassung. Zuerst node tools/build.js.'); process.exit(1); }
if (!labor.includes(`"fassung":"${fassung}"`)) { console.error('labor.js passt nicht zu index.json. Zuerst node tools/build.js.'); process.exit(1); }

const key = K.schluessel(passwort);
const schreibe = (rel, daten) => { const f = path.join(ziel, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, daten); };

// Fassung (nur, wenn es sie noch nicht gibt: unveränderlich)
const vdir = `v/${fassung}`;
let neu = false;
if (!fs.existsSync(path.join(ziel, vdir, 'labor.enc'))) {
  neu = true;
  schreibe(`${vdir}/labor.enc`, K.verschluesseln(key, labor));
  schreibe(`${vdir}/index.enc`, K.verschluesseln(key, Buffer.from(JSON.stringify(index))));
  let n = 0;
  if (bilder && fs.existsSync(bilder)) {
    for (const f of fs.readdirSync(bilder).filter(x => /^[a-z0-9-]+__[a-z0-9-]+__(\d+|kachel)\.jpg$/.test(x))) {
      schreibe(`${vdir}/bilder/${K.bildname(key, f.replace(/\.jpg$/, ''))}.enc`, K.verschluesseln(key, fs.readFileSync(path.join(bilder, f))));
      n++;
    }
  }
  console.log(`Fassung ${fassung} verschlüsselt (${n} Bilder).`);
} else {
  console.log(`Fassung ${fassung} gibt es schon; unverändert gelassen.`);
}

// Öffentliche Angaben: nur Fassung, Stand und Verfahren, keine Namen von Teilen oder Varianten
const erzeugt = new Date().toISOString();
schreibe('aktuell.json', JSON.stringify({ schema: 1, fassung, stand: index.stand, salz: K.SALZ, runden: K.RUNDEN, erzeugt }, null, 2) + '\n');
const fPfad = path.join(ziel, 'fassungen.json');
const liste = fs.existsSync(fPfad) ? JSON.parse(fs.readFileSync(fPfad, 'utf8')) : [];
if (!liste.some(x => x.fassung === fassung)) liste.push({ fassung, stand: index.stand, erzeugt });
schreibe('fassungen.json', JSON.stringify(liste, null, 2) + '\n');

// Öffentliche Seiten
for (const f of ['index.html', 't/index.html', 'labor-web.js']) schreibe(f, fs.readFileSync(path.join(ROOT, 'auslieferung', f)));
schreibe('.nojekyll', '');
console.log(`Auslieferung in ${ziel}: aktuell ${fassung}${neu ? ' (neu)' : ''}, ${liste.length} Fassungen im Archiv.`);
