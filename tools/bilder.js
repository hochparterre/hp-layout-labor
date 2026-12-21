#!/usr/bin/env node
// Vorschaubilder: jede Variante (und das Original) auf der echten Seite, bei 1440 und 390 px, als JPEG.
//
//   node tools/bilder.js <ordner>        schreibt <teil>__<variante>__<breite>.jpg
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
      }
      await page.evaluate(() => window['hp-labor'].destroy());
      await page.close();
    }
  }
  await browser.close();
  console.log(`${n} Vorschaubilder in ${ziel}.`);
})().catch(e => { console.error(e); process.exit(1); });
