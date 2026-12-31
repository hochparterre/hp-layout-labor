// Erzeugt von tools/build.js – nicht von Hand ändern. Quelle: src/kern.js und teile/.
// Layout-Labor für hochparterre.ch · Stand 2026-12-21 · 3bf58d9
(() => {
const META = {"stand":"2026-12-21 · 3bf58d9","fassung":"3bf58d9","basis":"https://hochparterre.github.io/hp-labor/"};
const TEILE = [
(() => { const t = (() => { const module = { exports: {} }; const exports = module.exports;
// Teil «dichte»: wie viel auf der Startseite auf einmal zu sehen ist (Spalten, Abstände, Bildhöhe, Text, Aufmacher).
// Nur CSS und CSS-Variablen der Website (--grid-cols, Bildformat der Teaser). Lässt sich mit dem Teil «raster» kombinieren.
// Ausgangslage (21.12.2026, 1440 px): 3 Spalten à 432 px, Abstand 40 px, Teaser 495 px hoch (Bild 322 px),
// Titel 24 px, Lead 16 px; der Aufmacher füllt den ersten Bildschirm, das Raster beginnt bei 968 px.
module.exports = {
  key: 'dichte',
  titel: 'Startseite: Dichte',
  beschreibung: 'Wie viel auf der Startseite auf einmal zu sehen ist: Spalten, Abstände, Bildhöhe, Text und Aufmacher.',
  seite: 'https://www.hochparterre.ch/',
  pfad: '^/$',
  ziel: '.blog__grid--list',
  rahmen: '.blog__highlight, .blog__grid--list',
  bloecke: '.blog__highlight, .blog__grid--list > *',
  kachel: 'vier-spalten',
};

;return module.exports; })();
t.varianten = [
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'aufmacher-flach',
  titel: 'Flacher Aufmacher',
  status: 'entwurf',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Der Aufmacher (Slider oben) ist flacher, Bild im Format 1075:400 statt 1075:575. Auf Desktop beginnt das Raster damit im ersten Bildschirm. Das Raster selbst bleibt.',
  css: `
    @media (min-width: 768px) {
      .blog__highlight .articleTeaser .articleTeaser__media { aspect-ratio: 1075 / 400 !important; }
    }`,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'grosszuegig',
  titel: 'Grosszügig',
  status: 'entwurf',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Weniger dicht als heute: ab Tablet Abstand 64 statt 40 px, auf breiten Bildschirmen höchstens 3 Spalten. Auf dem Handy wie heute. Zum Vergleich in die andere Richtung.',
  css: `
    @media (min-width: 768px) { .blog__grid--list { column-gap: 64px !important; row-gap: 64px; } }
    @media (min-width: 1500px) { .blog__grid--list { --grid-cols: 3 !important; } }`,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'kompakt',
  titel: 'Kompakt',
  status: 'entwurf',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Gleiche Spalten, aber Abstand 24 px, Bilder im Format 16:9 statt rund 4:3 und Lead auf zwei Zeilen. Etwa ein Viertel mehr Teaser auf gleichem Scrollweg.',
  css: `
    .blog__grid--list { column-gap: 24px !important; row-gap: 24px; }
    .blog__grid--list .articleTeaser__media:not(.articleTeaser__media--portrait) { aspect-ratio: 16 / 9 !important; }
    .blog__grid--list .articleTeaser__teaser { display: -webkit-box !important; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }`,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'nur-titel',
  titel: 'Nur Titel',
  status: 'entwurf',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Teaser ohne Lead, nur Bild 16:9, Titel und Autorenzeile; ab Tablet Abstand 32 px. Die dichteste Variante, eher Übersicht als Einladung zum Lesen.',
  css: `
    @media (min-width: 768px) { .blog__grid--list { column-gap: 32px !important; row-gap: 32px; } }
    .blog__grid--list .articleTeaser__media:not(.articleTeaser__media--portrait) { aspect-ratio: 16 / 9 !important; }
    .blog__grid--list .articleTeaser__teaser { display: none !important; }`,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'regler',
  titel: 'Regler',
  status: 'entwurf',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Zum Ausloten: Der Schieber «Stärke» steuert Abstand und Bildhöhe zusammen. 1 = wie heute (Abstand und Bild rund 4:3), kleiner = dichter (bis ein Fünftel des Abstands, flache Bilder), grösser = lockerer (doppelter Abstand, höhere Bilder).',
  strength: true,
  css: `
    .blog__grid--list { column-gap: var(--hp-abstand) !important; row-gap: var(--hp-abstand); }
    .blog__grid--list .articleTeaser__media:not(.articleTeaser__media--portrait) { aspect-ratio: var(--hp-bild) !important; }`,
  setup(ctx) {
    const s = ctx.strength;
    const hoehe = 0.55 + 0.45 * s; // 1 = heute (263:196)
    ctx.ziel.forEach(g => {
      const basis = parseFloat(getComputedStyle(g).getPropertyValue('--gap-s')) || 40; // Abstand der Seite: 40 px, auf dem Handy 24 px
      ctx.setStyle(g, '--hp-abstand', Math.round(basis * s) + 'px');
      ctx.setStyle(g, '--hp-bild', '263 / ' + (196 * hoehe).toFixed(1));
    });
  },
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'vier-spalten',
  titel: 'Vier Spalten',
  status: 'entwurf',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Vier Spalten schon ab 1100 px Fensterbreite (heute ab 1500 px), fünf ab 1500 px; ab Tablet Abstand 32 px. Kleinere Bilder, Schrift bleibt gleich. Auf dem Handy wie heute.',
  css: `
    @media (min-width: 768px) { .blog__grid--list { column-gap: 32px !important; row-gap: 32px; } }
    @media (min-width: 1100px) { .blog__grid--list { --grid-cols: 4 !important; } }
    @media (min-width: 1500px) { .blog__grid--list { --grid-cols: 5 !important; } }`,
};

;return module.exports; })()
];
return t; })(),
(() => { const t = (() => { const module = { exports: {} }; const exports = module.exports;
// Teil «raster»: Anordnung der Artikel-Blöcke auf der Startseite von hochparterre.ch.
//
// Der Motor setzt drei Schalter um, die Varianten dieses Teils nutzen können:
//   masonry: true   Blöcke fliessen in die Lücken unter kürzeren Nachbarn
//   stagger: true   Spalten beginnen versetzt (nur mit masonry)
//   jitter:  true   jeder Artikel mit festem Versatz in Breite, Lage und Abstand (nur mit masonry)
// Die Stärke (ctx.strength, 0.2–2) wirkt auf stagger und jitter.
// Abstand zwischen den Blöcken: der Spaltenabstand der Seite (so wirken Varianten anderer Teile, z.B. «dichte», mit).
module.exports = {
  key: 'raster',
  titel: 'Startseite: Raster',
  beschreibung: 'Anordnung der Artikel-Blöcke auf der Startseite.',
  seite: 'https://www.hochparterre.ch/',
  pfad: '^/$',
  ziel: '.blog__grid--list',
  kachel: 'luftig',

  motor() {
    const UNIT = 4;                 // Rasterhöhe in px für Masonry
    const SPACER = 'hp-spacer';
    const CSS = `
      .blog__grid--list { grid-auto-rows:${UNIT}px!important; grid-template-rows:none!important; row-gap:0!important;
        grid-auto-flow:row dense!important; align-items:start!important; }
      .blog__grid--list > *:not(.${SPACER}) { grid-row-start:auto!important; }
      .blog__grid--list > .adWrapper { height:auto!important; }
      .${SPACER} { pointer-events:none; visibility:hidden; }`;

    let v = null, c = null, gap = 40, raf = 0, lastCols = null, ro = null, mo = null, style = null;
    const offsets = new Map();
    const grids = () => c.ziel;
    const cols = () => getComputedStyle(grids()[0]).gridTemplateColumns.split(' ').length;
    const items = g => [...g.children].filter(e => !e.classList.contains(SPACER));

    // Fester Zufall pro Artikel (aus dem Link): gleiches Layout bei jedem Laden
    const rand = (key, salt) => {
      let h = 2166136261;
      for (const ch of key + salt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      return ((h >>> 0) % 10000) / 10000;
    };

    const addSpacers = () => {
      const n = cols();
      if (n < 2) return;
      const steps = n === 2 ? [0, 1] : [0, 1, 0.5];
      grids().forEach(g => steps.forEach((f, i) => {
        if (!f || i >= n) return;
        const s = document.createElement('div');
        s.className = SPACER;
        const span = Math.max(1, Math.round((160 * c.strength * f) / UNIT));
        s.style.cssText = `grid-column:${i + 1}!important;grid-row:1 / span ${span}!important;`;
        g.prepend(s);
      }));
    };

    const loosen = el => {
      if (el.classList.contains('adWrapper') || !el.offsetParent) { offsets.set(el, 0); return; }
      const key = el.getAttribute('href') || el.textContent.slice(0, 80);
      const wide = el.classList.contains('articleTeaser--span2');
      const single = cols() < 2;
      const minAll = Math.max(0.6, 1 - 0.2 * c.strength);
      const minW = single ? Math.max(minAll, 0.9) : wide ? (1 + minAll) / 2 : minAll;
      const w = minW + (1 - minW) * rand(key, 'w');
      c.setStyle(el, 'width', `${(w * 100).toFixed(1)}%`);
      c.setStyle(el, 'justify-self', ['start', 'center', 'end'][Math.floor(rand(key, 'x') * 3)]);
      const top = Math.round(110 * c.strength * (single ? 0.3 : 1) * rand(key, 'y'));
      c.setStyle(el, 'margin-top', `${top}px`);
      offsets.set(el, top);
    };

    const fit = el => {
      if (v.jitter && !offsets.has(el)) loosen(el);
      const h = el.getBoundingClientRect().height;
      const span = h > 0 ? Math.ceil((h + (offsets.get(el) || 0) + gap) / UNIT) : 1;
      c.setStyle(el, 'grid-row-end', `span ${span}`);
    };

    const layout = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!v) return;
        const n = cols();
        if (lastCols !== null && n !== lastCols) { // Umbruch Handy/Desktop: neu aufbauen
          const keep = [v, c]; aus(); an(...keep); return;
        }
        lastCols = n;
        grids().forEach(g => items(g).forEach(fit));
      });
    };

    function an(variante, ctx) {
      if (!variante.masonry) return;
      v = variante; c = ctx;
      gap = parseFloat(getComputedStyle(grids()[0]).columnGap) || gap;
      style = document.createElement('style');
      style.textContent = CSS;
      document.head.appendChild(style);
      if (v.stagger) addSpacers();
      ro = new ResizeObserver(layout);
      const observe = () => grids().forEach(g => items(g).forEach(e => ro.observe(e)));
      mo = new MutationObserver(() => { observe(); layout(); });
      grids().forEach(g => mo.observe(g, { childList: true }));
      addEventListener('resize', layout);
      observe();
      layout();
    }

    function aus() {
      if (!v) return;
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      removeEventListener('resize', layout);
      style.remove();
      grids().forEach(g => g.querySelectorAll(':scope > .' + SPACER).forEach(s => s.remove()));
      offsets.clear();
      lastCols = null;
      v = null;
    }

    // Ein anderer Teil auf derselben Seite hat umgeschaltet: Abstand neu lesen und neu anordnen
    function neu() {
      if (!v) return;
      gap = parseFloat(getComputedStyle(grids()[0]).columnGap) || gap;
      offsets.clear();
      layout();
    }

    return { an, aus, neu };
  },
};

;return module.exports; })();
t.varianten = [
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'dicht',
  titel: 'Dicht',
  status: 'diskussion',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Blöcke rutschen in die Lücken unter kürzeren Nachbarn (Masonry). Die Reihenfolge ändert sich leicht.',
  masonry: true,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'gleich',
  titel: 'Gleich hoch',
  status: 'diskussion',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Raster bleibt. Blöcke einer Zeile sind gleich hoch, der Lead ist auf drei Zeilen gekürzt.',
  css: `
    .blog__grid--list { align-items:stretch!important; }
    .blog__grid--list > .articleTeaser > .articleTeaser__bg { height:100%; }
    .blog__grid--list > .articleTeaser--blackReduced { align-self:start!important; }
    .blog__grid--list .articleTeaser__teaser { display:-webkit-box!important; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }`,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'luftig',
  titel: 'Luftig',
  status: 'diskussion',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Wie «Dicht», jeder Artikel mit festem Versatz in Breite, Lage und Abstand. Anzeigen bleiben unverändert.',
  basis: 'dicht',
  masonry: true,
  jitter: true,
  strength: true,
};

;return module.exports; })(),
(() => { const module = { exports: {} }; const exports = module.exports;
module.exports = {
  key: 'treppe',
  titel: 'Treppe',
  status: 'diskussion',
  erstellt: '2026-12-21',
  von: 'Claude, Chat «Hochparterre.ch Skripts»',
  beschreibung: 'Wie «Dicht», die Spalten beginnen versetzt. Ordnung mit Bewegung.',
  basis: 'dicht',
  masonry: true,
  stagger: true,
  strength: true,
};

;return module.exports; })()
];
return t; })()
];
// Kern des Layout-Labors. tools/build.js bündelt ihn mit den Teilen zu labor.js.
// Im Bündel stehen davor: META (Stand, Adressen) und TEILE (Teile mit ihren Varianten).
// Der Kern ist für alle Teile gleich. Neue Varianten gehören in teile/, nicht hierher.

const ID = 'hp-labor';
// Vom Lesezeichen übergeben: Schlüssel für Links nach DX und Jira (nie in die Adresse der Seite schreiben)
const ZUGANG = window['hp-labor-zugang'] || {};
delete window['hp-labor-zugang'];

// Nur auf hochparterre.ch (nicht auf dx.hochparterre.ch)
const ort = location.hostname;
if (!/(^|\.)hochparterre\.ch$/.test(ort) || /^dx\./.test(ort)) { alert('Das Layout-Labor läuft nur auf hochparterre.ch.'); return; }
if (window[ID]) { window[ID].destroy(); return; }

const ORIGINAL = { key: 'original', titel: 'Heute', beschreibung: 'So, wie die Seite heute ist.', status: '' };
const varianten = t => [ORIGINAL, ...t.varianten.filter(v => v.status !== 'verworfen')];
const finde = (t, key) => t.varianten.find(v => v.key === key) || ORIGINAL;
const teilVon = key => TEILE.find(t => t.key === key);
const testlink = (t, v) => `${META.basis}t/#${t.key}/${v.key}&v=${META.fassung}${ZUGANG.k ? '&k=' + ZUGANG.k : ''}`;
const STATUS = { entwurf: 'Entwurf', diskussion: 'zur Diskussion', bestellt: 'bestellt', umgesetzt: 'umgesetzt', verworfen: 'verworfen' };

// Direktlink: #labor=teil/variante (optional &s=Stärke)
const link = (() => {
  const m = location.hash.match(/labor=([a-z0-9-]+)\/([a-z0-9-]+)(?:&s=([\d.]+))?/);
  return m ? { teil: m[1], variante: m[2], s: m[3] ? Math.min(2, Math.max(0.2, +m[3])) : null } : null;
})();

const passt = t => new RegExp(t.pfad).test(location.pathname) && (!t.ziel || document.querySelector(t.ziel));
const hier = TEILE.filter(passt);

if (link) {
  const t = teilVon(link.teil);
  if (!t) { alert(`Layout-Labor: Den Teil «${link.teil}» gibt es nicht (mehr).`); return; }
  if (link.variante !== 'original' && finde(t, link.variante) === ORIGINAL) { alert(`Layout-Labor: Die Variante «${link.variante}» gibt es bei «${t.titel}» nicht.`); return; }
  if (!passt(t)) { alert(`Layout-Labor: «${t.titel}» gehört auf ${t.seite}`); return; }
}
if (!hier.length) {
  alert('Layout-Labor: Auf dieser Seite gibt es keine Laborteile.\n\nTeile: ' + TEILE.map(t => `${t.titel} (${t.seite})`).join(', '));
  return;
}

// Zustand je Teil: aktive Variante, Stärke, eigenes CSS, gesetzte Inline-Styles, Motor
const zustand = new Map(hier.map(t => [t.key, {
  v: 'original', letzte: (varianten(t)[1] || ORIGINAL).key, s: 1, style: null, touched: new Map(), motor: t.motor ? t.motor() : null,
}]));

const ctxFor = (t, st) => ({
  teil: t.key,
  strength: st.s,
  ziel: t.ziel ? [...document.querySelectorAll(t.ziel)] : [],
  $: sel => [...document.querySelectorAll(sel)],
  setStyle(el, prop, value) {
    el.style.setProperty(prop, value, 'important');
    if (!st.touched.has(el)) st.touched.set(el, new Set());
    st.touched.get(el).add(prop);
  },
});

const fehler = (t, v, e) => console.error(`Layout-Labor: Fehler in ${t.key}/${v.key}`, e);

function aus(t) {
  const st = zustand.get(t.key), v = finde(t, st.v);
  if (st.motor) { try { st.motor.aus(); } catch (e) { fehler(t, v, e); } }
  if (v.teardown) { try { v.teardown(ctxFor(t, st)); } catch (e) { fehler(t, v, e); } }
  st.touched.forEach((props, el) => props.forEach(p => el.style.removeProperty(p)));
  st.touched.clear();
  if (st.style) { st.style.remove(); st.style = null; }
}

function an(teilKey, key, s) {
  const t = teilVon(teilKey), st = zustand.get(teilKey);
  if (!st) return;
  // Wer mitten im Teil steht, soll beim Umschalten an derselben Stelle bleiben
  const anker = t.ziel && document.querySelector(t.ziel), oben = anker ? anker.getBoundingClientRect().top : 0;
  aus(t);
  if (s != null) st.s = s;
  const v = finde(t, key);
  st.v = v.key;
  if (v.key !== 'original') { st.letzte = v.key; st.gezeigt = true; }
  if (v.css) {
    st.style = document.createElement('style');
    st.style.dataset.labor = `${t.key}/${v.key}`;
    st.style.textContent = v.css;
    document.head.appendChild(st.style);
  }
  const c = ctxFor(t, st);
  if (v.setup) { try { v.setup(c); } catch (e) { fehler(t, v, e); } }
  if (st.motor && v.key !== 'original') { try { st.motor.an(v, c); } catch (e) { fehler(t, v, e); } }
  // Andere Teile auf dieser Seite benachrichtigen (z.B. Raster neu anordnen, wenn die Dichte wechselt)
  requestAnimationFrame(() => hier.forEach(x => {
    const s2 = zustand.get(x.key);
    if (x.key !== t.key && s2.motor && s2.motor.neu) { try { s2.motor.neu(); } catch (e) { fehler(x, finde(x, s2.v), e); } }
  }));
  if (anker && oben < 0) scrollBy({ top: anker.getBoundingClientRect().top - oben, behavior: 'instant' });
  merkeLink(t, v, st);
  render();
}

// Adresse nachführen, damit Neuladen + Lesezeichen dieselbe Ansicht bringt
function merkeLink(t, v, st) {
  const rest = location.hash.replace(/#?labor=[^&]*(&s=[\d.]+)?&?/, '').replace(/^#/, '');
  const neu = v.key === 'original' ? rest : `labor=${t.key}/${v.key}${v.strength ? '&s=' + st.s : ''}${rest ? '&' + rest : ''}`;
  history.replaceState(null, '', location.pathname + location.search + (neu ? '#' + neu : ''));
}

// Rahmen: zeigt kurz, wo auf der Seite der Teil wirkt
let rahmen = null, rahmenTakt = 0;
function rahmenWeg() { clearInterval(rahmenTakt); if (rahmen) rahmen.remove(); rahmen = null; }
function zeigeRahmen(t, hin) {
  rahmenWeg();
  const flaeche = () => {
    const rs = [...document.querySelectorAll(t.rahmen || t.ziel || 'main')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    if (!rs.length) return null;
    const l = Math.max(4, Math.min(...rs.map(r => r.left)) - 10), o = Math.min(...rs.map(r => r.top)) - 10;
    return { l, o, b: Math.min(document.documentElement.clientWidth - 4, Math.max(...rs.map(r => r.right)) + 10) - l, h: Math.max(...rs.map(r => r.bottom)) + 10 - o };
  };
  const f = flaeche();
  if (!f) return;
  if (hin) scrollBy({ top: f.o - 90, behavior: 'instant' }); // 90 px: Kopfzeile der Website
  rahmen = document.createElement('div');
  rahmen.id = ID + '-rahmen';
  const schild = document.createElement('span');
  schild.textContent = 'Hier wirkt das Bauteil';
  schild.style.cssText = 'position:absolute;top:-3px;left:-3px;background:#d4001a;color:#fff;font:600 13px/1.3 system-ui,sans-serif;padding:4px 8px';
  rahmen.append(schild);
  document.documentElement.appendChild(rahmen);
  // «fixed» und laufend nachgeführt: verlängert die Seite nicht und folgt dem Scrollen
  const setzen = () => {
    const g = flaeche();
    if (!g || !rahmen) return;
    rahmen.style.cssText = `position:fixed;z-index:2147483646;pointer-events:none;box-sizing:border-box;border:3px dashed #d4001a;left:${g.l}px;top:${g.o}px;width:${g.b}px;height:${g.h}px`;
  };
  setzen();
  const ende = Date.now() + 3000;
  rahmenTakt = setInterval(() => { if (Date.now() > ende) rahmenWeg(); else setzen(); }, 30);
}

// Code der Variante, zum Kopieren für die Umsetzung
function codeText(t, v) {
  // Einrückung aus der Datei wegnehmen: bei CSS die der ersten Zeile, bei Funktionen die der letzten (schliessende Klammer)
  const ein = x => {
    const z = String(x).replace(/^\n/, '').trimEnd().split('\n');
    const n = (typeof x === 'function' ? z[z.length - 1] : z[0]).match(/^ */)[0].length;
    return z.map(y => y.slice(Math.min(n, y.match(/^ */)[0].length))).join('\n');
  };
  const schalter = ['masonry', 'stagger', 'jitter', 'strength'].filter(f => v[f]);
  return [`/* Layout-Labor · ${t.titel} · ${v.titel} (Fassung ${META.fassung})\n   ${v.beschreibung} */`,
    v.css && `/* CSS */\n${ein(v.css)}`,
    v.setup && `/* JavaScript beim Einschalten (setup) */\n${ein(v.setup)}`,
    v.teardown && `/* JavaScript beim Ausschalten (teardown) */\n${ein(v.teardown)}`,
    schalter.length && t.motor && `/* Verhalten «${schalter.join(', ')}» aus dem Motor des Teils: Vorlage für die Umsetzung, kein fertiger Code */\n${ein(t.motor)}`,
  ].filter(Boolean).join('\n\n') + '\n';
}

// Leiste unten auf der Seite (Shadow DOM, damit das Seiten-CSS nicht hineinwirkt)
let aktiv = link ? link.teil : hier[0].key;  // Teil, der in der Leiste gezeigt wird
let fokus = !!link;                          // nur den verlinkten Teil zeigen
let offen = null;                            // geöffnetes Fach: 'wahl', 'code' oder keines

const host = document.createElement('div');
host.id = ID;
host.style.cssText = 'position:fixed;left:0;right:0;bottom:16px;z-index:2147483647;pointer-events:none;';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `
  <style>
    *{box-sizing:border-box}
    .p{width:fit-content;max-width:calc(100vw - 32px);margin:0 auto;color:#111;font:15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}
    .fach,.l{pointer-events:auto;background:#fff;border:2px solid #111;box-shadow:6px 6px 0 #111}
    button{font:inherit;color:inherit;background:none;border:0;margin:0;cursor:pointer}
    .l{display:flex;flex-wrap:wrap;align-items:stretch}
    .l>*{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 14px;border-right:1px solid #ccc}
    .l>.x{border-right:0}
    .l>button:hover{background:#f0f0f0}
    .v,.w,.x{font-size:22px}
    .l>.n{flex-direction:column;align-items:flex-start;justify-content:center;gap:0;width:170px;text-align:left}
    .n small{font-size:12px;color:#666}
    .n b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .n b::after{content:" ▴";font-weight:400;color:#666}
    .l>.g{gap:0;padding:6px 10px}
    .g button{min-height:38px;padding:0 14px;border:1px solid #111;white-space:nowrap}
    .g button+button{border-left:0}
    .g button[aria-pressed=true]{background:#111;color:#fff;font-weight:600}
    input{width:110px;accent-color:#111}
    .fach{margin-bottom:10px;padding:12px;max-height:55vh;overflow:auto}
    .wahl{width:min(420px,100%)}
    select{width:100%;font:inherit;min-height:38px;margin-bottom:8px;border:1px solid #111;background:#fff;color:#111}
    .m{display:flex;flex-direction:column;gap:2px}
    .m button{display:flex;gap:8px;align-items:center;text-align:left;width:100%;min-height:38px;padding:4px 8px;border:1px solid transparent}
    .m button:hover{border-color:#111}
    .m button[aria-pressed=true]{background:#111;color:#fff}
    .m kbd{font:12px ui-monospace,monospace;opacity:.6;width:1em;flex:none}
    .m span{flex:1}
    .m small{font-size:12px;opacity:.7}
    .d{margin:10px 0 0;color:#444;font-size:14px}
    .k{margin:8px 0 0;color:#666;font-size:12px}
    .alle{margin-top:10px;min-height:34px;padding:0 10px;border:1px solid #111}
    .code{width:100%}
    .code button{min-height:38px;padding:0 14px;background:#111;color:#fff;font-weight:600}
    pre{margin:10px 0 0;font:12px/1.45 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
    [hidden]{display:none!important}
    :focus-visible{outline:3px solid #d4001a;outline-offset:1px}
    @media(max-width:900px){.l>.s{display:none}}
    @media(max-width:760px){
      .p{width:auto}
      .l>.n{flex:1;width:auto;order:-2;min-width:0}.l>.v{order:-1}
      .l>.s,.l>.c,.l>.cp{display:none}
      .l>.g{width:100%;order:1;border-right:0;border-top:1px solid #ccc}.g button{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
    }
  </style>
  <div class="p" role="region" aria-label="Layout-Labor">
    <div class="fach wahl" hidden>
      <select aria-label="Änderung"></select>
      <div class="m"></div>
      <p class="d"></p>
      <button class="alle" hidden>Alle Änderungen dieser Seite</button>
      <p class="k"></p>
    </div>
    <div class="fach code" hidden><button class="ck">Code kopieren</button><pre></pre></div>
    <div class="l">
      <button class="v" title="Vorherige Variante" aria-label="Vorherige Variante">‹</button>
      <button class="n" title="Alle Varianten zeigen" aria-expanded="false"><small></small><b></b></button>
      <button class="w" title="Nächste Variante" aria-label="Nächste Variante">›</button>
      <div class="g" role="group" aria-label="Vergleichen"><button class="heute">Heute</button><button class="neu"></button></div>
      <label class="s">Stärke <input type="range" min="0.2" max="2" step="0.1" value="1"></label>
      <button class="c" title="Code dieser Variante zeigen" aria-expanded="false">Code</button>
      <button class="cp" title="Link dieser Variante kopieren, z.B. für eine Meldung in DX">Link für DX</button>
      <button class="x" title="Schliessen und Original herstellen" aria-label="Schliessen">×</button>
    </div>
  </div>`;
document.body.appendChild(host);

const $ = s => root.querySelector(s);
const sel = $('select');

// Varianten in der Liste und auf den Zifferntasten; eine verworfene nur, wenn sie über einen alten Link offen ist
const liste = t => {
  const l = varianten(t), letzte = finde(t, zustand.get(t.key).letzte);
  return l.includes(letzte) ? l : [...l, letzte];
};

function render() {
  const fokusWahl = root.activeElement && root.activeElement.closest('.m'); // die Knöpfe werden ersetzt
  const t = teilVon(aktiv), st = zustand.get(aktiv), v = finde(t, st.v), letzte = finde(t, st.letzte);
  sel.hidden = fokus || hier.length < 2;
  sel.replaceChildren(...hier.map(x => {
    const o = document.createElement('option');
    o.value = x.key; o.textContent = x.titel; o.selected = x.key === aktiv;
    return o;
  }));
  const list = liste(t);
  $('.m').replaceChildren(...list.map((x, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-pressed', x.key === st.v);
    const kbd = document.createElement('kbd'); kbd.textContent = i < 9 ? i + 1 : '';
    const span = document.createElement('span'); span.textContent = x.titel;
    const small = document.createElement('small'); small.textContent = STATUS[x.status] || '';
    b.append(kbd, span, small);
    b.addEventListener('click', () => an(t.key, x.key));
    return b;
  }));
  if (fokusWahl) $('.m button[aria-pressed=true]').focus();
  $('.n small').textContent = t.titel;
  $('.n b').textContent = letzte.titel;
  $('.neu').textContent = letzte.titel;
  $('.heute').setAttribute('aria-pressed', v.key === 'original');
  $('.neu').setAttribute('aria-pressed', v.key !== 'original');
  for (const x of ['.neu', '.c', '.cp']) $(x).hidden = letzte.key === 'original'; // Teil ohne sichtbare Variante
  $('.s').hidden = !v.strength;
  $('input').value = st.s;
  $('.d').textContent = v.beschreibung + (v.von ? ` (${v.von}, ${v.erstellt})` : '');
  $('.alle').hidden = !fokus || hier.length < 2;
  $('.k').textContent = `Tasten 1–${Math.min(list.length, 9)} · Fassung ${META.fassung}`;
  $('pre').textContent = codeText(t, letzte);
  for (const [fach, knopf] of [['wahl', '.n'], ['code', '.c']]) {
    $('.' + fach).hidden = offen !== fach;
    $(knopf).setAttribute('aria-expanded', offen === fach);
  }
}

function blaettern(schritt) {
  const t = teilVon(aktiv), st = zustand.get(aktiv), list = liste(t).filter(v => v.key !== 'original');
  if (!list.length) return;
  if (!st.gezeigt) return an(aktiv, st.letzte); // noch nichts gezeigt: mit der ersten beginnen
  const i = list.findIndex(v => v.key === st.letzte);
  an(aktiv, list[i < 0 ? 0 : (i + schritt + list.length) % list.length].key);
}

async function kopieren(b, text, alt) {
  try { await navigator.clipboard.writeText(text); } catch { prompt('Kopieren:', text); return; }
  b.textContent = 'Kopiert';
  setTimeout(() => { b.textContent = alt; }, 2000);
}
const fach = name => { offen = offen === name ? null : name; render(); };

sel.addEventListener('change', () => { aktiv = sel.value; render(); zeigeRahmen(teilVon(aktiv), false); });
$('input').addEventListener('input', e => { const st = zustand.get(aktiv); an(aktiv, st.v, +e.target.value); });
$('.v').addEventListener('click', () => blaettern(-1));
$('.w').addEventListener('click', () => blaettern(1));
$('.n').addEventListener('click', () => fach('wahl'));
$('.c').addEventListener('click', () => fach('code'));
$('.heute').addEventListener('click', () => an(aktiv, 'original'));
$('.neu').addEventListener('click', () => an(aktiv, zustand.get(aktiv).letzte));
$('.x').addEventListener('click', () => destroy());
$('.alle').addEventListener('click', () => { fokus = false; render(); });
$('.ck').addEventListener('click', e => kopieren(e.currentTarget, $('pre').textContent, 'Code kopieren'));
$('.cp').addEventListener('click', e => { const t = teilVon(aktiv); kopieren(e.currentTarget, testlink(t, finde(t, zustand.get(aktiv).letzte)), 'Link für DX'); });

const onKey = e => {
  if (e.key === 'Escape' && offen) { const k = $(offen === 'wahl' ? '.n' : '.c'); offen = null; render(); k.focus(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable) return;
  if (!/^[1-9]$/.test(e.key)) return;
  const x = liste(teilVon(aktiv))[+e.key - 1];
  if (x) an(aktiv, x.key);
};
addEventListener('keydown', onKey);

function destroy() {
  rahmenWeg();
  hier.forEach(aus);
  const rest = location.hash.replace(/#?labor=[^&]*(&s=[\d.]+)?&?/, '').replace(/^#/, '');
  history.replaceState(null, '', location.pathname + location.search + (rest ? '#' + rest : ''));
  removeEventListener('keydown', onKey);
  host.remove();
  delete window[ID];
}

window[ID] = { destroy, an, stand: META.stand, teile: hier.map(t => t.key) };

if (link) { an(link.teil, link.variante, link.s); zeigeRahmen(teilVon(link.teil), true); }
else render();

})();
