#!/usr/bin/env node
// Vorschaubilder: jede Variante (und das Original) auf der echten Seite, bei 1440 und 390 px, als JPEG.
//
//   node tools/bilder.js <ordner>        schreibt <teil>__<variante>__<breite>.jpg und <teil>__<variante>__kachel.jpg
//
// Die Kachel ist ein Schema aus den gemessenen Blöcken der Seite (dunkel: Bild, grau: Text), kein Bildschirmfoto.
//
// Braucht Playwright mit Chromium und Zugang zu www.hochparterre.ch (in GitHub Actions: echte Bilder und Anzeigen).
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const LABOR = fs.readFileSync(path.join(ROOT, 'labor.js'), 'utf8');
const INDEX = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));
const ziel = process.argv[2];
if (!ziel) { console.error('Ordner fehlt.'); process.exit(1); }
fs.mkdirSync(ziel, { recursive: true });

const BREITEN = { 1440: { width: 1440, height: 900, hoehe: 2600 }, 390: { width: 390, height: 844, hoehe: 2400 } };

// Blöcke des Teils ausmessen, ab der Oberkante des ersten, so viel wie in die Kachel passt
const KACHEL = { w: 600, h: 400, seite: 1900 }; // seite: so viele Pixel der Seite sind in der Höhe zu sehen
const messen = ([selektor, k]) => {
  const breite = document.documentElement.clientWidth, f = k.h / k.seite, links = (k.w - breite * f) / 2;
  const rs = [...document.querySelectorAll(selektor)].map(e => {
    const bild = e.matches('.articleTeaser__media,img,picture') ? e : e.querySelector('.articleTeaser__media,img,picture');
    return { r: e.getBoundingClientRect(), m: bild && bild.getBoundingClientRect() };
  }).filter(x => x.r.width > 20 && x.r.height > 20 && x.r.left < breite && x.r.right > 0);
  const oben = Math.min(...rs.map(x => x.r.top)) - 60;
  const kasten = r => ({ x: links + r.left * f, y: (r.top - oben) * f, w: r.width * f, h: r.height * f });
  return rs.map(x => ({ block: kasten(x.r), bild: x.m && x.m.height > 20 ? kasten(x.m) : null })).filter(x => x.block.y < k.h);
};
const schema = bs => `<!DOCTYPE html><body style="margin:0"><svg width="${KACHEL.w}" height="${KACHEL.h}" style="display:block;background:#e9e9e9"><rect x="${(KACHEL.w - 1440 * KACHEL.h / KACHEL.seite) / 2}" width="${1440 * KACHEL.h / KACHEL.seite}" height="${KACHEL.h}" fill="#fff"/>${bs.map(b =>
  [[b.block, '#d2d2d2'], [b.bild, '#111']].filter(x => x[0]).map(([r, c]) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${c}"/>`).join('')).join('')}</svg>`;

async function laden(page, url) {
  for (let i = 1; ; i++) {
    try { return await page.goto(url, { waitUntil: 'load', timeout: 60000 }); }
    catch (e) {
      if (i >= 3) throw e;
      await new Promise(r => setTimeout(r, i * 5000));
    }
  }
}

(async () => {
  const browser = await chromium.launch();
  let n = 0;
  const zeichner = await browser.newPage({ viewport: { width: KACHEL.w, height: KACHEL.h } });
  for (const teil of INDEX.teile) {
    for (const [breite, b] of Object.entries(BREITEN)) {
      const page = await browser.newPage({ viewport: { width: b.width, height: b.height }, deviceScaleFactor: 1 });
      await laden(page, teil.seite);
      await page.waitForTimeout(4000);
      // Cookie-Hinweis weg, Bilder laden (einmal ganz hinunter und zurück)
      await page.evaluate(() => document.querySelectorAll('[class*=klaro],.klaro').forEach(e => e.remove()));
      await page.evaluate(async () => { for (let y = 0; y < 4000; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); } scrollTo(0, 0); });
      await page.waitForTimeout(1500);
      await page.evaluate(LABOR);
      await page.waitForTimeout(300);
      await page.evaluate(() => { const p = document.getElementById('hp-labor'); if (p) p.style.display = 'none'; });
      for (const v of [{ key: 'original' }, ...teil.varianten.filter(x => x.status !== 'verworfen')]) {
        await page.evaluate(([t, k]) => window['hp-labor'].an(t, k, 1), [teil.key, v.key]);
        await page.waitForTimeout(1200);
        await page.evaluate(() => scrollTo(0, 0));
        const hoehe = Math.min(b.hoehe, await page.evaluate(() => document.documentElement.scrollHeight));
        await page.screenshot({
          path: path.join(ziel, `${teil.key}__${v.key}__${breite}.jpg`),
          type: 'jpeg', quality: 70, fullPage: true, clip: { x: 0, y: 0, width: b.width, height: hoehe },
        });
        n++;
        if (breite === '1440' && teil.bloecke) {
          await zeichner.setContent(schema(await page.evaluate(messen, [teil.bloecke, KACHEL])));
          await zeichner.screenshot({ path: path.join(ziel, `${teil.key}__${v.key}__kachel.jpg`), type: 'jpeg', quality: 85 });
          n++;
        }
      }
      await page.evaluate(() => window['hp-labor'].destroy());
      await page.close();
    }
  }
  await browser.close();
  console.log(`${n} Vorschaubilder in ${ziel}.`);
})().catch(e => { console.error(e); process.exit(1); });
