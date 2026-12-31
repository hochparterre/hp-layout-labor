# Layout-Labor – Arbeitsregeln für Agenten

Das Layout-Labor zeigt Varianten von Teilen der Website hochparterre.ch, nur im Browser der Person mit dem Lesezeichen. Varianten werden besprochen (oft in einer Meldung in DX) und dort per Testlink ausprobiert. Was hier auf `main` liegt, läuft bei allen, die das Lesezeichen nutzen, auch bei eingeloggten Abonnentinnen und Abonnenten. Darum gelten die Regeln unten ohne Ausnahme.

## Aufbau

- `teile/<teil>/teil.js`: ein Teil der Website (z.B. `raster` = Startseite, Anordnung der Blöcke). Felder: `key` (= Ordnername), `titel`, `beschreibung`, `seite` (eine Adresse auf https://www.hochparterre.ch/), `pfad` (regulärer Ausdruck auf den Pfad), `ziel` (CSS-Selektor, der auf der Seite vorkommen muss), optional `motor()` für Verhalten, das mehrere Varianten teilen, `kachel` (Variante, die die Kachel in der Übersicht zeigt; sonst die erste), `rahmen` (Selektor der Fläche, die beim Öffnen umrahmt wird; sonst `ziel`) und `bloecke` (Selektor der Blöcke für das Schema der Kachel; sonst die Kinder von `ziel`).
- `teile/<teil>/<variante>.js`: eine Variante. Pflicht: `key` (= Dateiname), `titel`, `beschreibung`, `status`, `erstellt` (JJJJ-MM-TT), `von`. Wirkung: `css` (Text), `setup(ctx)`, `teardown(ctx)`, Schalter des Motors (bei `raster`: `masonry`, `stagger`, `jitter`, `strength`). Optional `basis` (Variante, auf der sie aufbaut) und `notiz`.
- `src/kern.js`: Leiste, Rahmen, Direktlinks, Ein- und Ausschalten. Für alle Teile gleich; für eine neue Variante nie ändern.
- `labor.js` und `index.json` sind **erzeugt** (`node tools/build.js`). Nie von Hand ändern, immer mitcommitten.
- `index.json` ist das Verzeichnis für DX: alle Teile und Varianten mit Status, Testlink und Livelink.
- `auslieferung/`: öffentliche Seiten der verschlüsselten Auslieferung (Übersicht, Seite einer Variante, `labor-web.js` mit dem Lesezeichen). Enthalten selbst keine Inhalte.
- `tools/bilder.js`, `tools/auslieferung.js`, `tools/krypto.js`: Vorschaubilder und Verschlüsselung; laufen nur in GitHub Actions nach grüner Prüfung auf `main`.

`ctx` in `setup`/`teardown`: `ctx.ziel` (Elemente des Teils), `ctx.$(selektor)`, `ctx.strength` (0.2–2, nur mit `strength: true`), `ctx.setStyle(el, eigenschaft, wert)`. Mit `setStyle` gesetzte Werte und `css` entfernt der Kern beim Wechsel selbst; `teardown` nur für anderes.

## Status und Versionen

| Status | Bedeutung |
|---|---|
| `entwurf` | in Arbeit, darf frei geändert werden |
| `diskussion` | zur Diskussion gestellt, z.B. in einer Meldung in DX verlinkt |
| `bestellt` | bei Future Connection in Auftrag |
| `umgesetzt` | auf der Website umgesetzt |
| `verworfen` | nicht weiterverfolgt; bleibt erreichbar, erscheint aber nicht mehr in den Listen |

- **Ab `diskussion` ist eine Variante unveränderlich**, weil Links in DX und Jira darauf zeigen und alle dasselbe sehen müssen. Erlaubt sind nur noch `titel`, `beschreibung`, `status`, `notiz`. Eine Änderung wird eine **neue Variante** mit neuem Namen und `basis`, z.B. `treppe-2.js` mit `basis: 'treppe'`.
- **Nie löschen**, was nicht `entwurf` ist: `status: 'verworfen'` setzen.
- Die Prüfung (`tools/build.js`) erzwingt beides gegen den letzten Stand von `main`.

## Was eine Variante nie tun darf

Nur die Darstellung ändern. Keine Daten senden, lesen oder speichern, keinen fremden Code laden, kein HTML einsetzen. Die Prüfung lehnt unter anderem ab: `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `document.cookie`, `localStorage`/`sessionStorage`/`indexedDB`, `eval`/`Function`, `import()`, das Erzeugen von `script`, `iframe`, `link`, `form`, `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`, `postMessage`, das Lesen oder Absenden von Formularen, externe Adressen und CSS mit `@import` oder `url()` (ausser `data:`). Diese Liste ist eine Schutzschiene, kein Freibrief: Login, Paywall, Abo-, Konto- und Zahlungsbereiche, Formulare und Anzeigen-Code nicht anfassen; Anzeigen höchstens verschieben, nie verdecken oder entfernen.

Inhalte und Texte der Website nicht verändern (keine erfundenen Titel, Zahlen oder Namen); das Labor zeigt Gestaltung, nicht Inhalt.

## Ablauf

1. Neuer Zweig ab `main`, z.B. `variante/raster-treppe-2`.
2. Datei anlegen, `status: 'entwurf'`, `von`: wer sie angelegt hat (z.B. «Claude, Chat ‹Titel›» oder der Name der Person), `erstellt`: heutiges Datum.
3. `node tools/build.js` (erzeugt `labor.js` und `index.json`, prüft die Regeln).
4. `node tools/rauchtest.js <teil>` (braucht Playwright und Zugang zu www.hochparterre.ch): keine Überlappungen, kein Fehler, nach dem Schliessen alles wie vorher. Wenn möglich die Variante zusätzlich ansehen (Screenshot bei 1440 und 390 px).
5. Pull Request mit Link (`https://hochparterre.github.io/hp-labor/t/#<teil>/<variante>`, **ohne** Schlüssel; nach dem Zusammenführen öffnet er mit dem Passwort) und kurzer Begründung: was die Variante zeigt, wie sie wirkt (nur CSS, oder JavaScript mit `setup`, oder neuer Motor). Die Prüfung in GitHub Actions muss grün sein. Zusammenführen von Hand durch eine Person.
6. Soll die Variante in DX besprochen werden: Status in einem eigenen kleinen Pull Request auf `diskussion` setzen. Den Link mit Schlüssel holt eine Person aus der Leiste («Link für DX») oder von der Seite der Variante und setzt ihn in die Meldung.

**Passwort und Schlüssel** gehören nie in Dateien, Commits, Pull Requests oder Chat-Nachrichten. Das Passwort liegt nur als Secret `LABOR_PASSWORT` in GitHub; Links mit Schlüssel stehen nur in DX und Jira.

Ein Teil pro Pull Request; mehrere Varianten desselben Teils dürfen zusammen kommen. `labor.js` und `index.json` nach einem Rebase neu erzeugen statt Konflikte von Hand lösen.

## Neuer Teil

Ordner `teile/<teil>/` mit `teil.js`. `ziel` so wählen, dass es nur auf den gemeinten Seiten vorkommt. Gemeinsames Verhalten mehrerer Varianten in `motor()`: gibt `{ an(variante, ctx), aus(), neu() }` zurück; `aus()` muss alles zurücknehmen, was `an()` eingefügt hat (Elemente, Beobachter, Listener). `neu()` (optional) ruft der Kern auf, wenn ein anderer Teil auf derselben Seite umschaltet, z.B. um neu zu messen. Mehrere Teile auf derselben Seite müssen sich kombinieren lassen. Der Rauchtest prüft jeden Teil einzeln und alle Kombinationen von Teilen derselben Seite.
