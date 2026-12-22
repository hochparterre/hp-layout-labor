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
