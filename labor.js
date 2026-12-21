// Erzeugt von tools/build.js – nicht von Hand ändern. Quelle: src/kern.js und teile/.
// Layout-Labor für hochparterre.ch · Stand 2026-12-21 · 64768c0
(() => {
const META = {"stand":"2026-12-21 · 64768c0","fassung":"64768c0","basis":"https://hochparterre.github.io/hp-labor/"};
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

const ORIGINAL = { key: 'original', titel: 'Original', beschreibung: 'So, wie die Seite heute ist.', status: '' };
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
  if (!passt(t)) { alert(`Layout-Labor: «${t.titel}» gehört auf ${t.seite}`); return; }
}
if (!hier.length) {
  alert('Layout-Labor: Auf dieser Seite gibt es keine Laborteile.\n\nTeile: ' + TEILE.map(t => `${t.titel} (${t.seite})`).join(', '));
  return;
}

// Zustand je Teil: aktive Variante, Stärke, eigenes CSS, gesetzte Inline-Styles, Motor
const zustand = new Map(hier.map(t => [t.key, {
  v: 'original', s: 1, style: null, touched: new Map(), motor: t.motor ? t.motor() : null,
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
  aus(t);
  if (s != null) st.s = s;
  const v = finde(t, key);
  st.v = v.key;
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
  merkeLink(t, v, st);
  render();
}

// Adresse nachführen, damit Neuladen + Lesezeichen dieselbe Ansicht bringt
function merkeLink(t, v, st) {
  const rest = location.hash.replace(/#?labor=[^&]*(&s=[\d.]+)?&?/, '').replace(/^#/, '');
  const neu = v.key === 'original' ? rest : `labor=${t.key}/${v.key}${v.strength ? '&s=' + st.s : ''}${rest ? '&' + rest : ''}`;
  history.replaceState(null, '', location.pathname + location.search + (neu ? '#' + neu : ''));
}

// Bedienfeld (Shadow DOM, damit das Seiten-CSS nicht hineinwirkt)
let aktiv = link ? link.teil : hier[0].key;  // Teil, der im Bedienfeld gezeigt wird
let fokus = !!link;                          // nur den verlinkten Teil zeigen

const host = document.createElement('div');
host.id = ID;
host.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `
  <style>
    *{box-sizing:border-box}
    .p{width:300px;background:#fff;color:#111;border:2px solid #111;box-shadow:8px 8px 0 #111;
       font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
    .h{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 12px;border-bottom:2px solid #111}
    .h b{flex:1;font-size:15px}
    .h button{width:32px;height:32px;border:0;background:#111;color:#fff;font-size:18px;line-height:1;cursor:pointer}
    .b{padding:10px 12px 12px}
    select{width:100%;font:inherit;min-height:34px;margin-bottom:8px;border:1px solid #111;background:#fff;color:#111}
    .teil{font-weight:600;margin:0 0 6px}
    .m{display:flex;flex-direction:column;gap:2px;max-height:45vh;overflow:auto}
    .m button{display:flex;gap:8px;align-items:center;text-align:left;width:100%;min-height:34px;padding:4px 8px;
       border:1px solid transparent;background:none;color:#111;font:inherit;cursor:pointer}
    .m button:hover{border-color:#111}
    .m button[aria-pressed=true]{background:#111;color:#fff}
    .m kbd{font:12px ui-monospace,monospace;opacity:.6;width:1em;flex:none}
    .m span{flex:1}
    .m small{font-size:11px;opacity:.7}
    label{display:flex;align-items:center;gap:8px;margin-top:10px}
    label[hidden],[hidden]{display:none!important}
    input{flex:1;accent-color:#111}
    .d{margin:10px 0 0;color:#444;font-size:13px}
    .a{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
    .a button{font:inherit;font-size:12px;min-height:30px;padding:0 10px;border:1px solid #111;background:#fff;color:#111;cursor:pointer}
    .k{margin:8px 0 0;color:#777;font-size:12px}
    button:focus-visible,select:focus-visible{outline:3px solid #d4001a;outline-offset:1px}
    .min .b{display:none}
  </style>
  <div class="p">
    <div class="h"><b>Layout-Labor</b>
      <button class="t" title="Einklappen" aria-label="Einklappen">–</button>
      <button class="x" title="Schliessen und Original herstellen" aria-label="Schliessen">×</button></div>
    <div class="b">
      <select aria-label="Teil"></select>
      <p class="teil"></p>
      <div class="m"></div>
      <label class="s">Stärke <input type="range" min="0.2" max="2" step="0.1" value="1"></label>
      <p class="d"></p>
      <div class="a">
        <button class="cp" title="Testlink dieser Variante kopieren, z.B. für eine Meldung in DX">Link für DX kopieren</button>
        <button class="alle" hidden>Alle Teile</button>
      </div>
      <p class="k"></p>
    </div>
  </div>`;
document.body.appendChild(host);

const $ = s => root.querySelector(s);
const sel = $('select');

function render() {
  const t = teilVon(aktiv), st = zustand.get(aktiv), v = finde(t, st.v);
  const zeigeWahl = !fokus && hier.length > 1;
  sel.hidden = !zeigeWahl;
  $('.teil').hidden = zeigeWahl;
  $('.teil').textContent = t.titel;
  sel.replaceChildren(...hier.map(x => {
    const o = document.createElement('option');
    o.value = x.key; o.textContent = x.titel; o.selected = x.key === aktiv;
    return o;
  }));
  const list = varianten(t);
  // aktive Variante auch zeigen, wenn sie verworfen ist (z.B. über einen alten Link)
  if (!list.includes(v)) list.push(v);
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
  $('.s').hidden = !v.strength;
  $('input').value = st.s;
  $('.d').textContent = v.beschreibung + (v.von ? ` (${v.von}, ${v.erstellt})` : '');
  $('.cp').hidden = v.key === 'original';
  $('.alle').hidden = !fokus || hier.length < 2;
  $('.k').textContent = `Tasten 1–${Math.min(list.length, 9)} · Fassung ${META.fassung}`;
}

sel.addEventListener('change', () => { aktiv = sel.value; render(); });
$('input').addEventListener('input', e => { const st = zustand.get(aktiv); an(aktiv, st.v, +e.target.value); });
$('.t').addEventListener('click', () => { const p = $('.p'); p.classList.toggle('min'); $('.t').textContent = p.classList.contains('min') ? '+' : '–'; });
$('.x').addEventListener('click', () => destroy());
$('.alle').addEventListener('click', () => { fokus = false; render(); });
$('.cp').addEventListener('click', async e => {
  const t = teilVon(aktiv), v = finde(t, zustand.get(aktiv).v), b = e.currentTarget;
  try { await navigator.clipboard.writeText(testlink(t, v)); b.textContent = 'Kopiert'; }
  catch { prompt('Link kopieren:', testlink(t, v)); }
  setTimeout(() => { b.textContent = 'Link für DX kopieren'; }, 2000);
});

const onKey = e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable) return;
  if (!/^[1-9]$/.test(e.key)) return;
  const x = varianten(teilVon(aktiv))[+e.key - 1];
  if (x) an(aktiv, x.key);
};
addEventListener('keydown', onKey);

function destroy() {
  hier.forEach(aus);
  const rest = location.hash.replace(/#?labor=[^&]*(&s=[\d.]+)?&?/, '').replace(/^#/, '');
  history.replaceState(null, '', location.pathname + location.search + (rest ? '#' + rest : ''));
  removeEventListener('keydown', onKey);
  host.remove();
  delete window[ID];
}

window[ID] = { destroy, an, stand: META.stand, teile: hier.map(t => t.key) };

if (link) an(link.teil, link.variante, link.s);
else render();

})();
