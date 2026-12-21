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
