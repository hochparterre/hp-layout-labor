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
