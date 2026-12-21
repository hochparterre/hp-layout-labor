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
