#!/usr/bin/env node
// Rauchtest: lädt labor.js auf den echten Seiten von hochparterre.ch und schaltet jede Variante ein.
// Prüft: keine Fehler aus dem Labor, Blöcke des Ziels überlappen nicht, nach dem Schliessen ist alles wie vorher,
// der Direktlink #labor=teil/variante öffnet genau diese Variante.
//
//   node tools/rauchtest.js            alle Teile und Varianten, Breiten 1440 und 390
//   node tools/rauchtest.js raster     nur ein Teil
//
// Braucht Playwright mit Chromium (in GitHub Actions: npx playwright install --with-deps chromium).
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const LABOR = fs.readFileSync(path.join(ROOT, 'labor.js'), 'utf8');
const INDEX = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));
const nur = process.argv[2];
const BREITEN = [1440, 390];
const probleme = [];

// Zustand des Ziels: Höhe, Überlappungen, Inline-Styles, eingefügte Elemente
const messen = ziel => {
  const els = [...document.querySelectorAll(ziel)];
  if (!els.length) return null;
  let ov = 0, styles = 0, fremd = 0;
  for (const g of els) {
    const kinder = [...g.children].filter(c => !c.classList.contains('hp-spacer'));
    const bs = kinder.map(c => c.getBoundingClientRect()).filter(b => b.height > 0 && b.width > 0);
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], b = bs[j];
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ov++;
    }
    styles += kinder.filter(c => c.getAttribute('style')).length;
    fremd += g.querySelectorAll('.hp-spacer').length;
  }
  return { h: Math.round(els.reduce((s, g) => s + g.getBoundingClientRect().height, 0)), ov, styles, fremd,
    css: document.querySelectorAll('style[data-labor]').length };
};

// Seite laden, bei Netzwerkfehlern bis zu dreimal (GitHub-Rechner erreichen hochparterre.ch nicht immer beim ersten Mal)
async function laden(page, url) {
  for (let i = 1; ; i++) {
    try { return await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
    catch (e) {
      if (i >= 3 || !/net::ERR_|Timeout/.test(e.message)) throw e;
      console.log(`  ${url}: ${e.message.split('\n')[0]}, neuer Versuch in ${i * 5} s`);
      await new Promise(r => setTimeout(r, i * 5000));
    }
  }
}

(async () => {
  const browser = await chromium.launch();
  for (const teil of INDEX.teile.filter(t => !nur || t.key === nur)) {
    const zielSel = await (async () => {
      const m = LABOR.match(new RegExp(`key: '${teil.key}'[\\s\\S]*?ziel: '([^']+)'`));
      return m ? m[1] : null;
    })();
    for (const breite of BREITEN) {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      const laborFehler = [];
      page.on('console', m => { if (m.type() === 'error' && m.text().includes('Layout-Labor')) laborFehler.push(m.text()); });
      page.on('dialog', d => { laborFehler.push('Meldung: ' + d.message()); d.dismiss(); });
      await laden(page, teil.seite);
      await page.waitForTimeout(3000);
      await page.evaluate(() => document.querySelectorAll('[class*=klaro],.klaro').forEach(e => e.remove()));
      const vorher = zielSel ? await page.evaluate(messen, zielSel) : null;

      await page.evaluate(LABOR);
      await page.waitForTimeout(300);
      if (!(await page.evaluate(() => !!window['hp-labor']))) { probleme.push(`${teil.key} @${breite}: Labor startet nicht (${laborFehler.join('; ')})`); await page.close(); continue; }

      for (const v of teil.varianten.filter(x => x.status !== 'verworfen')) {
        for (const s of [1, 2]) {
          await page.evaluate(([t, k, st]) => window['hp-labor'].an(t, k, st), [teil.key, v.key, s]);
          await page.waitForTimeout(700);
          const m = zielSel ? await page.evaluate(messen, zielSel) : null;
          const wo = `${teil.key}/${v.key} @${breite} Stärke ${s}`;
          if (m && m.ov) probleme.push(`${wo}: ${m.ov} überlappende Blöcke`);
          if (!(await page.evaluate(() => location.hash)).includes(`labor=${teil.key}/${v.key}`)) probleme.push(`${wo}: Adresse nicht nachgeführt`);
        }
      }
      // Schliessen: alles wie vorher
      await page.evaluate(() => window['hp-labor'].destroy());
      await page.waitForTimeout(400);
      const nachher = zielSel ? await page.evaluate(messen, zielSel) : null;
      if (vorher && JSON.stringify(vorher) !== JSON.stringify(nachher)) probleme.push(`${teil.key} @${breite}: nach dem Schliessen nicht wie vorher (${JSON.stringify(vorher)} → ${JSON.stringify(nachher)})`);
      if (await page.evaluate(() => !!document.getElementById('hp-labor') || /labor=/.test(location.hash))) probleme.push(`${teil.key} @${breite}: Bedienfeld oder Adresse bleibt nach dem Schliessen`);

      // Direktlink: öffnet genau die Variante
      const erste = teil.varianten.find(x => x.status !== 'verworfen');
      if (erste) {
        await page.evaluate(h => { location.hash = h; }, `labor=${teil.key}/${erste.key}`);
        await page.evaluate(LABOR);
        await page.waitForTimeout(500);
        const aktiv = await page.evaluate(() => {
          const r = document.getElementById('hp-labor').shadowRoot;
          return r.querySelector('.m button[aria-pressed=true] span').textContent;
        });
        if (aktiv !== erste.titel) probleme.push(`${teil.key} @${breite}: Direktlink öffnet «${aktiv}» statt «${erste.titel}»`);
        await page.evaluate(() => window['hp-labor'].destroy());
      }
      if (laborFehler.length) probleme.push(`${teil.key} @${breite}: ${laborFehler.join('; ')}`);
      console.log(`${teil.key} @${breite}: ${teil.varianten.length} Varianten geprüft`);
      await page.close();
    }
  }
  await browser.close();
  if (probleme.length) { console.error('\nRauchtest fehlgeschlagen:\n- ' + probleme.join('\n- ')); process.exit(1); }
  console.log('Rauchtest bestanden.');
})().catch(e => { console.error(e); process.exit(1); });
