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
