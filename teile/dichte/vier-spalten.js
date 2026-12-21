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
