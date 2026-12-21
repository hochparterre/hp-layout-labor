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
