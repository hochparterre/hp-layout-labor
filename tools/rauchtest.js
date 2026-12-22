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

// Zustand des Ziels: Überlappungen und Reste des Labors. Das Labor setzt Inline-Styles immer mit !important;
// die Seite selbst verändert sich laufend (Anzeigen, Bilder), darum zählen nur solche Reste, nicht Höhen.
const messen = ziel => {
  const els = [...document.querySelectorAll(ziel)];
  if (!els.length) return null;
  let ov = 0, rest = 0, fremd = 0;
  for (const g of els) {
    const kinder = [...g.children].filter(c => !c.classList.contains('hp-spacer'));
    const bs = kinder.map(c => c.getBoundingClientRect()).filter(b => b.height > 0 && b.width > 0);
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], b = bs[j];
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ov++;
    }
    rest += [g, ...g.querySelectorAll('[style]')].filter(e => /!\s*important/.test(e.getAttribute('style') || '')).length;
    fremd += g.querySelectorAll('.hp-spacer').length;
  }
  return { ov, rest, fremd,
    css: document.querySelectorAll('style[data-labor]').length
      + [...document.querySelectorAll('style')].filter(x => x.textContent.includes('hp-spacer')).length };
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
      // Ohne Direktlink: der erste Klick auf › zeigt die erste Variante
      await page.evaluate(() => window['hp-labor'].destroy());
      await page.evaluate(LABOR);
      const start = await page.evaluate(tk => {
        const r = document.getElementById('hp-labor').shadowRoot, s = r.querySelector('select');
        s.value = tk; s.dispatchEvent(new Event('change'));
        r.querySelector('.w').click();
        return r.querySelector('.m button[aria-pressed=true] span').textContent;
      }, teil.key);
      const soll1 = teil.varianten.find(x => x.status !== 'verworfen');
      if (soll1 && start !== soll1.titel) probleme.push(`${teil.key} @${breite}: erster Klick auf › zeigt «${start}» statt «${soll1.titel}»`);
      // Schliessen: alles wie vorher
      await page.evaluate(() => window['hp-labor'].destroy());
      await page.waitForTimeout(400);
      const nachher = zielSel ? await page.evaluate(messen, zielSel) : null;
      if (vorher && JSON.stringify(vorher) !== JSON.stringify(nachher)) probleme.push(`${teil.key} @${breite}: nach dem Schliessen nicht wie vorher (${JSON.stringify(vorher)} → ${JSON.stringify(nachher)})`);
      if (await page.evaluate(() => !!document.getElementById('hp-labor') || /labor=/.test(location.hash))) probleme.push(`${teil.key} @${breite}: Leiste oder Adresse bleibt nach dem Schliessen`);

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
        // Leiste: «Heute» und zurück, blättern, Code, Rahmen beim Direktlink
        const leiste = await page.evaluate(([teilKey]) => {
          const r = document.getElementById('hp-labor').shadowRoot, q = x => r.querySelector(x);
          const css = () => document.querySelector(`style[data-labor^="${teilKey}/"]`), an = () => q('.m button[aria-pressed=true] span').textContent;
          const out = { rahmen: !!document.getElementById('hp-labor-rahmen'), start: an() };
          q('.heute').click(); out.heute = an(); out.cssWeg = !css();
          q('.neu').click(); out.zurueck = an();
          q('.w').click(); out.weiter = an(); q('.v').click(); out.retour = an();
          q('.c').click(); out.code = !q('.code').hidden && q('pre').textContent.includes(out.start);
          q('.c').click();
          const l = q('.l').getBoundingClientRect(); out.passt = l.left >= 0 && l.right <= innerWidth && l.bottom <= innerHeight;
          return out;
        }, [teil.key]);
        const sichtbar = teil.varianten.filter(x => x.status !== 'verworfen');
        const soll = { rahmen: true, start: erste.titel, heute: 'Heute', cssWeg: true, zurueck: erste.titel, weiter: (sichtbar[1] || erste).titel, retour: erste.titel, code: true, passt: true };
        for (const [f, w] of Object.entries(soll)) if (leiste[f] !== w) probleme.push(`${teil.key} @${breite}: Leiste, ${f}: «${leiste[f]}» statt «${w}»`);
        await page.evaluate(() => window['hp-labor'].destroy());
        if (await page.evaluate(() => !!document.getElementById('hp-labor-rahmen'))) probleme.push(`${teil.key} @${breite}: Rahmen bleibt nach dem Schliessen`);
      }
      if (laborFehler.length) probleme.push(`${teil.key} @${breite}: ${laborFehler.join('; ')}`);
      console.log(`${teil.key} @${breite}: ${teil.varianten.length} Varianten geprüft`);
      await page.close();
    }
  }
  // Kombinationen: Teile derselben Seite zusammen (jede Variante mit jeder), bei 1440 px
  const zielVon = key => { const m = LABOR.match(new RegExp(`key: '${key}'[\\s\\S]*?ziel: '([^']+)'`)); return m ? m[1] : null; };
  const seiten = [...new Set(INDEX.teile.map(t => t.seite))];
  for (const seite of seiten) {
    const ts = INDEX.teile.filter(t => t.seite === seite && (!nur || t.key === nur || INDEX.teile.some(x => x.key === nur && x.seite === seite)));
    if (ts.length < 2) continue;
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const laborFehler = [];
    page.on('console', m => { if (m.type() === 'error' && m.text().includes('Layout-Labor')) laborFehler.push(m.text()); });
    page.on('dialog', d => { laborFehler.push('Meldung: ' + d.message()); d.dismiss(); });
    await laden(page, seite);
    await page.waitForTimeout(3000);
    await page.evaluate(() => document.querySelectorAll('[class*=klaro],.klaro').forEach(e => e.remove()));
    const ziele = [...new Set(ts.map(t => zielVon(t.key)).filter(Boolean))];
    await page.addScriptTag({ content: `window.__messen = ${messen.toString()};` });
    const v0 = await page.evaluate(zs => zs.map(z => window.__messen(z)), ziele);
    await page.evaluate(LABOR);
    await page.waitForTimeout(300);
    let n = 0;
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const A = ts[i], B = ts[j];
      for (const a of A.varianten.filter(x => x.status !== 'verworfen')) for (const b of B.varianten.filter(x => x.status !== 'verworfen')) {
        // beide Reihenfolgen des Einschaltens zählen: zuerst A, dann B
        await page.evaluate(([ta, ka, tb, kb]) => { window['hp-labor'].an(ta, ka); window['hp-labor'].an(tb, kb); }, [A.key, a.key, B.key, b.key]);
        await page.waitForTimeout(700);
        for (const z of ziele) {
          const m = await page.evaluate(zz => window.__messen(zz), z);
          if (m && m.ov) probleme.push(`Kombination ${A.key}/${a.key} + ${B.key}/${b.key}: ${m.ov} überlappende Blöcke`);
        }
        n++;
      }
    }
    await page.evaluate(() => window['hp-labor'].destroy());
    await page.waitForTimeout(400);
    const v1 = await page.evaluate(zs => zs.map(z => window.__messen(z)), ziele);
    if (JSON.stringify(v0) !== JSON.stringify(v1)) probleme.push(`Kombinationen auf ${seite}: nach dem Schliessen nicht wie vorher (${JSON.stringify(v0)} → ${JSON.stringify(v1)})`);
    if (laborFehler.length) probleme.push(`Kombinationen auf ${seite}: ${laborFehler.join('; ')}`);
    console.log(`Kombinationen auf ${seite}: ${n} geprüft`);
    await page.close();
  }

  await browser.close();
  if (probleme.length) { console.error('\nRauchtest fehlgeschlagen:\n- ' + probleme.join('\n- ')); process.exit(1); }
  console.log('Rauchtest bestanden.');
})().catch(e => { console.error(e); process.exit(1); });
