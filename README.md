# hp-layout-labor

Layout-Labor für hochparterre.ch: Varianten von Teilen der Website, die sich auf der echten Seite ausprobieren lassen. Ein Lesezeichen öffnet ein Bedienfeld, das nur im Browser der Person wirkt, die es anklickt. Die Website selbst wird nicht verändert.

- **Installieren und Übersicht:** https://hochparterre.github.io/hp-layout-labor/
- **Testlink einer Variante** (für Meldungen in DX und Jira): `https://hochparterre.github.io/hp-layout-labor/t/#<teil>/<variante>`, z.B. [`t/#raster/treppe`](https://hochparterre.github.io/hp-layout-labor/t/#raster/treppe)
- **Verzeichnis für DX:** https://hochparterre.github.io/hp-layout-labor/index.json
- **Varianten anlegen:** Regeln für Agenten und Menschen in [CLAUDE.md](CLAUDE.md)

## So funktioniert es

- Das Lesezeichen enthält nur ein kurzes Lade-Skript. Bei jedem Klick holt es die aktuelle `labor.js` von GitHub Pages. Es läuft nur auf hochparterre.ch (nicht auf dx.hochparterre.ch oder anderen Websites). Wer es einmal eingerichtet hat, bekommt neue Teile und Varianten automatisch, rund eine Minute nach dem Zusammenführen auf `main`.
- Das Bedienfeld zeigt die Teile der aktuellen Seite und ihre Varianten. Ein Livelink `https://www.hochparterre.ch/#labor=<teil>/<variante>` öffnet beim Klick auf das Lesezeichen nur diesen Teil, mit dieser Variante. «Link für DX kopieren» im Bedienfeld gibt den Testlink.
- Varianten haben einen Status (`entwurf`, `diskussion`, `bestellt`, `umgesetzt`, `verworfen`). Ab `diskussion` sind sie unveränderlich; eine Änderung wird eine neue Variante. So zeigt ein Link in einer Meldung immer, was besprochen wurde.

## Verzeichnis für DX (`index.json`, Schema 1)

```json
{
  "schema": 1,
  "stand": "2026-12-21 · aaa8e73",
  "labor": "https://hochparterre.github.io/hp-layout-labor/labor.js",
  "installieren": "https://hochparterre.github.io/hp-layout-labor/",
  "status": ["entwurf", "diskussion", "bestellt", "umgesetzt", "verworfen"],
  "teile": [{
    "key": "raster", "titel": "Startseite: Raster", "beschreibung": "…", "seite": "https://www.hochparterre.ch/",
    "varianten": [{
      "key": "treppe", "titel": "Treppe", "beschreibung": "…", "status": "diskussion",
      "erstellt": "2026-12-21", "von": "…", "basis": "dicht", "notiz": null,
      "hash": "…",
      "testlink": "https://hochparterre.github.io/hp-layout-labor/t/#raster/treppe",
      "livelink": "https://www.hochparterre.ch/#labor=raster/treppe"
    }]
  }]
}
```

- `teil` + `variante` (`key`) bilden zusammen die feste Adresse einer Variante. Sie bleibt gültig, auch wenn die Variante verworfen wird.
- `hash` ändert sich nur, wenn sich die Wirkung ändert; für Varianten ab `diskussion` bleibt er gleich.
- GitHub Pages liefert die Datei mit `Access-Control-Allow-Origin: *` aus. DX kann sie auf dem Server abrufen und zwischenspeichern; im Browser verbietet die Content-Security-Policy von DX den Abruf.
- Neue Felder kommen nur dazu; eine Änderung, die bestehende Felder bricht, bekommt `schema: 2`.

## Prüfungen

Bei jedem Pull Request und Push auf `main` (GitHub Actions, «Prüfen»):

1. `node tools/build.js --pruefen`: Pflichtfelder, verbotene Befehle (kein Senden, Lesen oder Speichern von Daten, kein fremder Code, kein HTML), besprochene Varianten unverändert und nicht gelöscht, `labor.js` und `index.json` aktuell.
2. `node tools/rauchtest.js`: jede Variante auf der echten Seite bei 1440 und 390 px, keine Überlappungen, keine Fehler, nach dem Schliessen alles wie vorher, Direktlink öffnet die richtige Variante.

## Sicherheit

Was auf `main` liegt, läuft auf hochparterre.ch bei allen, die das Lesezeichen nutzen. GitHub Pages veröffentlicht `main` sofort, auch wenn die Prüfung noch läuft oder fehlschlägt. Darum:

- **Branch-Schutz auf `main`** (Settings › Branches): Änderungen nur über Pull Request, Prüfung «pruefen» muss grün sein, eine Freigabe durch eine zweite Person, kein Force-Push.
- **Zwei-Faktor-Anmeldung** in der Organisation erzwingen, Schreibrechte nur für wenige Personen, Repository beobachten («Watch»).
- Die verbotenen Befehle in `tools/build.js` sind eine Schutzschiene gegen Versehen, kein Ersatz für das Lesen jedes Pull Requests.

Die Website sendet derzeit keine Content-Security-Policy. Führt sie eine ein, kann das Nachladen von GitHub blockiert werden.
