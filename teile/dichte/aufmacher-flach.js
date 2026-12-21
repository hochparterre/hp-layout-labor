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
