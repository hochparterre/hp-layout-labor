# hp-layout-labor

Layout-Labor für die Startseite von hochparterre.ch: Ein Lesezeichen öffnet ein Bedienfeld, in dem sich Raster-Varianten live vergleichen lassen. Alles läuft nur im Browser der Person, die das Lesezeichen anklickt. Die Website selbst wird nicht verändert.

**Installieren:** https://hochparterre.github.io/hp-layout-labor/

## So funktioniert es

- Das Lesezeichen enthält nur ein kurzes Lade-Skript. Bei jedem Klick holt es die aktuelle `labor.js` von GitHub Pages. Es läuft nur auf hochparterre.ch (nicht auf dx.hochparterre.ch oder anderen Websites).
- Wer das Lesezeichen einmal eingerichtet hat, bekommt jede neue Variante automatisch. Nach einer Änderung auf `main` dauert es rund eine Minute, bis GitHub Pages die neue Fassung ausliefert.
- Die Installationsseite (`index.html`) liest die Variantenliste direkt aus `labor.js` und zeigt sie dadurch immer aktuell an.

## Neue Variante ergänzen

1. In `labor.js` einen Eintrag in `VARIANTS` anfügen.
2. `VERSION` hochzählen, zum Beispiel `2026-12-21.2`. Die Version steht unten im Bedienfeld, so sieht man, ob die neue Fassung geladen ist.
3. Auf `main` speichern (im Browser über den Stift-Symbol-Editor auf GitHub oder per Commit).

Die ersten neun Varianten sind über die Tasten 1 bis 9 erreichbar, weitere nur per Klick.

### Felder eines Eintrags

| Feld | Bedeutung |
|---|---|
| `key` | Pflicht. Kurzer Name ohne Leerzeichen, eindeutig |
| `label` | Pflicht. Name im Bedienfeld |
| `desc` | Pflicht. Ein Satz, was die Variante zeigt |
| `css` | CSS-Text, der beim Aktivieren eingefügt und beim Wechsel entfernt wird |
| `masonry` | `true`: Blöcke fliessen in die Lücken |
| `stagger` | `true`: Spalten beginnen versetzt (nur mit `masonry`) |
| `jitter` | `true`: jeder Artikel mit festem Versatz (nur mit `masonry`) |
| `strength` | `true`: Schieber «Stärke» anzeigen, Wert 0.2 bis 2 in `ctx.strength` |
| `setup(ctx)` | Eigenes JavaScript beim Aktivieren |
| `teardown(ctx)` | Eigenes Aufräumen beim Wechsel (meist unnötig) |

`ctx` enthält `grids` (die Raster-Elemente), `items(grid)` (die Blöcke eines Rasters), `strength`, `cols()` (aktuelle Spaltenzahl) und `setStyle(el, prop, value)`. Mit `setStyle` gesetzte Werte werden beim Wechsel automatisch entfernt.

### Beispiele

Nur CSS:

```js
{ key: 'gross', label: 'Grosse Titel', desc: 'Titel doppelt so gross.',
  css: '.blog__grid--list .articleTeaser__content h2, .blog__grid--list .articleTeaser__content h3 { font-size: 2em !important; }' },
```

Mit JavaScript:

```js
{ key: 'ohnebild', label: 'Jeder zweite ohne Bild', desc: 'Bei jedem zweiten Artikel ist das Bild ausgeblendet.',
  setup(ctx) {
    ctx.grids.forEach(g => ctx.items(g).forEach((el, i) => {
      const img = el.querySelector('.articleTeaser__media');
      if (img && i % 2) ctx.setStyle(img, 'display', 'none');
    }));
  } },
```

Masonry mit eigenem CSS kombinieren:

```js
{ key: 'dichtgrau', label: 'Dicht in Grau', desc: 'Wie «Dicht», Bilder in Graustufen.', masonry: true,
  css: '.blog__grid--list img { filter: grayscale(1); }' },
```

## Testen vor dem Speichern

Den ganzen Inhalt von `labor.js` kopieren, auf hochparterre.ch die Entwicklerkonsole öffnen (F12, Reiter «Konsole»), einfügen und Enter drücken. Ein Fehler in `labor.js` legt das Labor bei allen lahm, deshalb vor dem Speichern auf `main` so prüfen.

## Sicherheit

Das Lesezeichen führt auf hochparterre.ch aus, was in `labor.js` auf `main` steht, und zwar bei allen, die es benutzen, auch bei eingeloggten Abonnentinnen und Abonnenten. Schreibrechte auf dieses Repository deshalb nur wenigen Personen geben und Änderungen von aussen (Pull Requests) vor dem Zusammenführen lesen.

Die Website sendet derzeit keine Content-Security-Policy. Führt sie eine ein, kann das Nachladen von GitHub blockiert werden; dann funktioniert nur noch der Weg über die Konsole.
