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
