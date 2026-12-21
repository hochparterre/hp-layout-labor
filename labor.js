// Hochparterre Layout-Labor: Bedienfeld mit mehreren Raster-Varianten für die Startseite.
// Nur lokal im eigenen Browser. Erneut ausführen oder × schliesst das Labor und stellt das Original her.
//
// NEUE VARIANTE HINZUFÜGEN: einen Eintrag in VARIANTS ergänzen, VERSION hochzählen, auf GitHub (main) speichern.
// Nach rund einer Minute lädt das Lesezeichen bei allen die neue Fassung. Details: README.md
// Felder eines Eintrags:
//   key, label, desc   Pflicht. key: kurz, ohne Leerzeichen
//   css                CSS-Text, wird beim Aktivieren eingefügt (optional)
//   masonry            true = Blöcke fliessen in Lücken
//   stagger, jitter    Treppe bzw. Versatz pro Artikel (nur mit masonry)
//   strength           true = Schieber «Stärke» anzeigen (Wert in ctx.strength, 0.2–2)
//   setup(ctx)         eigenes JS beim Aktivieren. ctx = { grids, items, strength, cols, setStyle }
//                      setStyle(el, prop, value) setzt Inline-Styles, die beim Wechsel automatisch entfernt werden
//   teardown(ctx)      eigenes Aufräumen beim Wechsel (optional; setStyle-Werte und css werden ohnehin entfernt)
(() => {
  const ID = 'hp-labor';
  const VERSION = '2026-12-21.2';

  const VARIANTS = [
    { key: 'original', label: 'Original', desc: 'Die Startseite, wie sie heute ist.' },
    { key: 'gleich', label: 'Gleich hoch', css: `
      .blog__grid--list { align-items:stretch!important; }
      .blog__grid--list > .articleTeaser > .articleTeaser__bg { height:100%; }
      .blog__grid--list > .articleTeaser--blackReduced { align-self:start!important; }
      .blog__grid--list .articleTeaser__teaser { display:-webkit-box!important; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }`, desc: 'Raster bleibt. Blöcke einer Zeile sind gleich hoch, der Lead ist auf drei Zeilen gekürzt.' },
    { key: 'dicht', label: 'Dicht', masonry: true, desc: 'Blöcke rutschen in die Lücken unter kürzeren Nachbarn.' },
    { key: 'treppe', label: 'Treppe', masonry: true, stagger: true, strength: true, desc: 'Wie «Dicht», die Spalten beginnen versetzt. Ordnung mit Bewegung.' },
    { key: 'luftig', label: 'Luftig', masonry: true, jitter: true, strength: true, desc: 'Wie «Dicht», jeder Artikel mit festem Versatz in Breite, Lage und Abstand.' },
    // Neue Varianten hier anfügen, zum Beispiel:
    // { key: 'gross', label: 'Grosse Titel', desc: 'Titel doppelt so gross.',
    //   css: '.blog__grid--list .articleTeaser__content h2, .blog__grid--list .articleTeaser__content h3 { font-size: 2em !important; }' },
  ];
  const MODES = VARIANTS;
  const byKey = k => MODES.find(m => m.key === k) || MODES[0];

  // Katalog-Modus: die Installationsseite liest hier nur die Liste der Varianten aus
  if (typeof window.HP_LABOR_CATALOG === 'function') { window.HP_LABOR_CATALOG(VARIANTS, VERSION); return; }

  // Nur auf hochparterre.ch (nicht auf Unterseiten-Diensten wie dx.)
  const ort = location.hostname;
  if (!/(^|\.)hochparterre\.ch$/.test(ort) || /^dx\./.test(ort)) { alert('Das Layout-Labor läuft nur auf hochparterre.ch.'); return; }

  if (window[ID]) { window[ID].destroy(); return; }

  const grids = [...document.querySelectorAll('.blog__grid--list')];
  if (!grids.length) { alert('Layout-Labor: Kein Blog-Grid auf dieser Seite gefunden. Bitte auf der Startseite von hochparterre.ch ausführen.'); return; }

  const UNIT = 4;                                                   // Rasterhöhe in px für Masonry
  const GAP = parseFloat(getComputedStyle(grids[0]).rowGap) || 40;  // ursprünglicher Zeilenabstand
  const PROPS = ['grid-row-end', 'margin-top', 'width', 'justify-self'];

  const CSS = {
    masonry: `
      .blog__grid--list { grid-auto-rows:${UNIT}px!important; grid-template-rows:none!important; row-gap:0!important;
        grid-auto-flow:row dense!important; align-items:start!important; }
      .blog__grid--list > *:not(.hp-spacer) { grid-row-start:auto!important; }
      .blog__grid--list > .adWrapper { height:auto!important; }
      .hp-spacer { pointer-events:none; visibility:hidden; }`,
  };

  const style = document.createElement('style');
  style.id = ID + '-css';
  document.head.appendChild(style);

  let mode = 'original', strength = 1, raf = 0, lastCols = null, alive = true;
  const offsets = new Map();

  const cols = () => getComputedStyle(grids[0]).gridTemplateColumns.split(' ').length;
  const items = g => [...g.children].filter(c => !c.classList.contains('hp-spacer'));

  // Fester Zufall pro Artikel (aus dem Link): gleiches Layout bei jedem Laden
  const rand = (key, salt) => {
    let h = 2166136261;
    for (const ch of key + salt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return ((h >>> 0) % 10000) / 10000;
  };

  const touched = new Map(); // el -> Set(props), für setStyle aus eigenen Varianten
  const setStyle = (el, prop, value) => {
    el.style.setProperty(prop, value, 'important');
    if (!touched.has(el)) touched.set(el, new Set());
    touched.get(el).add(prop);
  };
  const ctx = () => ({ grids, items, strength, cols, setStyle });

  const reset = () => {
    const prev = byKey(mode);
    if (prev.teardown) { try { prev.teardown(ctx()); } catch (e) { console.error('Layout-Labor', e); } }
    touched.forEach((props, el) => props.forEach(p => el.style.removeProperty(p)));
    touched.clear();
    style.textContent = '';
    grids.forEach(g => {
      g.querySelectorAll(':scope > .hp-spacer').forEach(s => s.remove());
      [...g.children].forEach(c => PROPS.forEach(p => c.style.removeProperty(p)));
    });
    offsets.clear();
    lastCols = null;
  };

  // Treppe: unsichtbare Platzhalter oben in Spalte 2 und 3
  const addSpacers = () => {
    const n = cols();
    if (n < 2) return;
    const steps = n === 2 ? [0, 1] : [0, 1, 0.5];
    grids.forEach(g => steps.forEach((f, i) => {
      if (!f || i >= n) return;
      const s = document.createElement('div');
      s.className = 'hp-spacer';
      const span = Math.max(1, Math.round((160 * strength * f) / UNIT));
      s.style.cssText = `grid-column:${i + 1}!important;grid-row:1 / span ${span}!important;`;
      g.prepend(s);
    }));
  };

  const loosen = el => {
    if (el.classList.contains('adWrapper') || !el.offsetParent) { offsets.set(el, 0); return; }
    const key = el.getAttribute('href') || el.textContent.slice(0, 80);
    const wide = el.classList.contains('articleTeaser--span2');
    const single = cols() < 2;
    const minAll = Math.max(0.6, 1 - 0.2 * strength);
    const minW = single ? Math.max(minAll, 0.9) : wide ? (1 + minAll) / 2 : minAll;
    const w = minW + (1 - minW) * rand(key, 'w');
    el.style.setProperty('width', `${(w * 100).toFixed(1)}%`, 'important');
    el.style.setProperty('justify-self', ['start', 'center', 'end'][Math.floor(rand(key, 'x') * 3)], 'important');
    const top = Math.round(110 * strength * (single ? 0.3 : 1) * rand(key, 'y'));
    el.style.setProperty('margin-top', `${top}px`, 'important');
    offsets.set(el, top);
  };

  const fit = el => {
    if (byKey(mode).jitter && !offsets.has(el)) loosen(el);
    const h = el.getBoundingClientRect().height;
    const span = h > 0 ? Math.ceil((h + (offsets.get(el) || 0) + GAP) / UNIT) : 1;
    el.style.setProperty('grid-row-end', `span ${span}`, 'important');
  };

  const layout = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (!alive || !byKey(mode).masonry) return;
      const n = cols();
      if (lastCols !== null && n !== lastCols) { setMode(mode); return; } // Umbruch Handy/Desktop
      lastCols = n;
      grids.forEach(g => items(g).forEach(fit));
    });
  };

  function setMode(key) {
    reset();
    mode = byKey(key).key;
    const M = byKey(mode);
    style.textContent = (M.masonry ? CSS.masonry : '') + (M.css || '');
    if (M.masonry && M.stagger) addSpacers();
    if (M.setup) { try { M.setup(ctx()); } catch (e) { console.error('Layout-Labor', e); } }
    if (M.masonry) layout();
    renderPanel();
  }

  // Beobachter: Bilder, Anzeigen, Schriften, nachgeladene Blöcke, Fenstergrösse
  const ro = new ResizeObserver(layout);
  const observe = () => grids.forEach(g => items(g).forEach(c => ro.observe(c)));
  const mo = new MutationObserver(() => { observe(); layout(); });
  grids.forEach(g => mo.observe(g, { childList: true }));
  addEventListener('resize', layout);
  observe();

  // Bedienfeld (Shadow DOM, damit das Seiten-CSS nicht hineinwirkt)
  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      *{box-sizing:border-box}
      .p{width:280px;background:#fff;color:#111;border:2px solid #111;box-shadow:8px 8px 0 #111;
         font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
      .h{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 12px;border-bottom:2px solid #111}
      .h b{flex:1;font-size:15px}
      .h button{width:32px;height:32px;border:0;background:#111;color:#fff;font-size:18px;line-height:1;cursor:pointer}
      .b{padding:10px 12px 12px}
      .m{display:flex;flex-direction:column;gap:2px;max-height:50vh;overflow:auto}
      .m button{display:flex;gap:8px;align-items:center;text-align:left;width:100%;min-height:34px;padding:4px 8px;
         border:1px solid transparent;background:none;color:#111;font:inherit;cursor:pointer}
      .m button:hover{border-color:#111}
      .m button[aria-pressed=true]{background:#111;color:#fff}
      .m kbd{font:12px ui-monospace,monospace;opacity:.6;width:1em}
      label{display:flex;align-items:center;gap:8px;margin-top:10px}
      label[hidden]{display:none}
      input{flex:1;accent-color:#111}
      .d{margin:10px 0 0;color:#444;font-size:13px}
      .k{margin:8px 0 0;color:#777;font-size:12px}
      button:focus-visible{outline:3px solid #d4001a;outline-offset:1px}
      .min .b{display:none}
    </style>
    <div class="p">
      <div class="h"><b>Layout-Labor</b>
        <button class="t" title="Einklappen" aria-label="Einklappen">–</button>
        <button class="x" title="Schliessen und Original herstellen" aria-label="Schliessen">×</button></div>
      <div class="b">
        <div class="m">${MODES.map((m, i) => `<button data-k="${m.key}"><kbd>${i < 9 ? i + 1 : ''}</kbd>${m.label}</button>`).join('')}</div>
        <label class="s">Stärke <input type="range" min="0.2" max="2" step="0.1" value="1"></label>
        <p class="d"></p>
        <p class="k">Tasten 1–${Math.min(MODES.length, 9)} schalten um · Version ${VERSION}</p>
      </div>
    </div>`;
  document.body.appendChild(host);

  const $ = s => root.querySelector(s);
  function renderPanel() {
    root.querySelectorAll('.m button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === mode));
    $('.s').hidden = !byKey(mode).strength;
    $('.d').textContent = byKey(mode).desc;
  }
  root.querySelectorAll('.m button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.k)));
  $('input').addEventListener('input', e => { strength = +e.target.value; setMode(mode); });
  $('.t').addEventListener('click', () => { const p = $('.p'); p.classList.toggle('min'); $('.t').textContent = p.classList.contains('min') ? '+' : '–'; });
  $('.x').addEventListener('click', () => destroy());

  const onKey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable) return;
    const m = /^[1-9]$/.test(e.key) && MODES[+e.key - 1];
    if (m) setMode(m.key);
  };
  addEventListener('keydown', onKey);

  function destroy() {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    mo.disconnect();
    removeEventListener('resize', layout);
    removeEventListener('keydown', onKey);
    reset();
    style.remove();
    host.remove();
    delete window[ID];
  }

  window[ID] = { destroy, setMode, version: VERSION };
  setMode('original');
})();
