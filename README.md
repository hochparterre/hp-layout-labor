# hp-layout-labor

Layout-Labor für hochparterre.ch: Varianten von Teilen der Website, die sich auf der echten Seite ausprobieren lassen. Ein Lesezeichen öffnet unten auf der Seite eine Leiste, die nur im Browser der Person wirkt, die es anklickt. Die Website selbst wird nicht verändert.

Dieses Repository ist die **Quelle** (privat): Varianten, Prüfung, Pull Requests. Ausgeliefert wird **verschlüsselt** über das öffentliche Repository [hochparterre/hp-labor](https://github.com/hochparterre/hp-labor) (GitHub Pages).

- **Übersicht und Lesezeichen:** https://hochparterre.github.io/hp-labor/ (Passwort)
- **Link zu einer Variante** (für Meldungen in DX und Jira): `https://hochparterre.github.io/hp-labor/t/#<teil>/<variante>&v=<fassung>&k=<schlüssel>`. Mit Schlüssel braucht es kein Passwort. «Link für DX» in der Leiste und «Link kopieren» auf der Seite der Variante geben ihn fertig.
- **Varianten anlegen:** Regeln für Agenten und Menschen in [CLAUDE.md](CLAUDE.md)

## So funktioniert es

1. Varianten entstehen hier über Pull Requests. Die Prüfung (GitHub Actions «Prüfen») muss grün sein; zusammengeführt wird von Hand.
2. Nach grüner Prüfung auf `main` macht GitHub Actions eine Kachel jeder Variante (Schema aus den gemessenen Blöcken der Seite) und bis zur Umstellung von DX auch noch Bildschirmfotos (Desktop und Handy), verschlüsselt Bündel, Verzeichnis und Bilder und legt sie als neue **Fassung** in hp-labor ab. Was die Prüfung nicht besteht, wird nicht ausgeliefert.
3. Jede Fassung bleibt unter `v/<fassung>/` erhalten. Links tragen die Fassung, in der sie kopiert wurden; sie zeigen weiterhin, was besprochen wurde, auch wenn die Variante hier später gelöscht wird.
4. Das Lesezeichen läuft nur auf hochparterre.ch. Es nimmt Fassung und Schlüssel aus einem Link (und entfernt sie sofort aus der Adresse) oder fragt einmal je Tab nach dem Passwort, entschlüsselt das Labor im Browser und startet es.

Öffentlich in hp-labor sind nur: die Seiten ohne Inhalte, die Fassungsnummern mit Datum und das Verfahren. Teile, Varianten, Code und Bilder sind verschlüsselt; auch die Namen der Bilddateien verraten nichts.

## Bedienung

Entscheid Michael Volken, 22.12.2026: Die Vorschau zeigt nur ungefähr, worum es geht; beurteilt wird live auf der Seite.

- **Übersicht:** eine Kachel pro Änderung (Teil). «Live testen» öffnet die Seite; das Lesezeichen springt dort zum Bauteil und zeigt drei Sekunden lang mit einem Rahmen, wo es wirkt.
- **Leiste:** ‹ › blättert durch die Varianten, «Heute» vergleicht an derselben Stelle der Seite, ein Klick auf den Namen zeigt alle Varianten. «Code» zeigt den Code zum Kopieren, «Link für DX» kopiert den Link mit Schlüssel. Auf schmalen Fenstern bleiben Blättern, Vergleichen und Schliessen.
- **Ältere Links** öffnen die Fassung, in der sie kopiert wurden, also auch deren Bedienfeld.

## Verschlüsselung

- Schlüssel = PBKDF2-SHA256(Passwort, Salz `hp-layout-labor/v1`, 600 000 Runden), AES-256-GCM je Datei (`tools/krypto.js`, im Browser `auslieferung/labor-web.js`).
- Der Schlüssel (nicht das Passwort) steht in den Links für DX und Jira, als Klartext (Entscheid 21.12.2026). Wer einen solchen Link hat, sieht alle Varianten aller Fassungen mit diesem Passwort.
- Grenzen: ein gemeinsames Passwort, keine Konten je Person. Auf hochparterre.ch selbst ist nichts geheim: Läuft das Labor, könnten die Skripte der Seite (Anzeigen, Statistik) den entschlüsselten Code und den Schlüssel der Sitzung lesen.

## Einrichten (einmalig)

Reihenfolge so, dass das Labor nie ausfällt:

1. **Öffentliches Repository** `hochparterre/hp-labor` anlegen (mit README), Settings › Pages › Source: «Deploy from a branch», `main`, `/ (root)`.
2. **GitHub App** (Deploy-Keys sind in der Organisation gesperrt): Organisation › Settings › Developer settings › GitHub Apps › New GitHub App. Name `hp-labor-auslieferung`, Homepage `https://hochparterre.github.io/hp-labor/`, Webhook **Active** aus, Repository permissions › **Contents: Read and write**, «Only on this account». Danach: App ID notieren, «Generate a private key» (lädt eine .pem-Datei), «Install App» › Only select repositories › `hp-labor`. Hier unter Settings › Secrets and variables › Actions: Variable `AUSLIEFERUNG_APP_ID` (App ID) und Secret `AUSLIEFERUNG_APP_KEY` (ganzer Inhalt der .pem-Datei). Die .pem-Datei danach löschen.
3. **Passwort:** zufällig, aus dem Passwort-Manager (mindestens 12 Zeichen, Entscheid Michael Volken 22.12.2026; länger ist besser, weil die verschlüsselten Dateien öffentlich sind), hier als Secret `LABOR_PASSWORT`.
4. Einen Pull Request zusammenführen (oder «Prüfen» auf `main` neu starten): Die erste Fassung erscheint in hp-labor.
5. Auf https://hochparterre.github.io/hp-labor/ das Lesezeichen neu einrichten.
6. **Dieses Repository privat stellen** (Settings › General › Danger Zone › Change visibility). Die alte Adresse hochparterre.github.io/hp-layout-labor fällt damit weg.

**Passwort wechseln:** Secret `LABOR_PASSWORT` ändern und neu ausliefern. Neue Fassungen haben den neuen Schlüssel; alte Fassungen und Links bleiben mit dem alten Schlüssel lesbar. Soll das nicht sein, alte Fassungen in hp-labor löschen (Links darauf funktionieren dann nicht mehr).

## Verzeichnis (`index.json`, Schema 1)

`index.json` (hier, und verschlüsselt in jeder Fassung) listet alle Teile und Varianten mit Status, Herkunft, Codestücken (`code`), Testlink und Livelink (ohne Schlüssel). Für eine spätere Anbindung an DX: DX kann die verschlüsselte Fassung mit dem Schlüssel lesen; siehe Skizze in hochparterre-dx, `docs/themen/labor.md`.

## Prüfungen

Bei jedem Pull Request und Push auf `main`:

1. `node tools/build.js --pruefen`: Pflichtfelder, verbotene Befehle (kein Senden, Lesen oder Speichern von Daten, kein fremder Code, kein HTML), besprochene Varianten unverändert und nicht gelöscht, `labor.js` und `index.json` aktuell.
2. `node tools/rauchtest.js`: jede Variante auf der echten Seite bei 1440 und 390 px und alle Kombinationen von Teilen derselben Seite; keine Überlappungen, keine Reste nach dem Schliessen, Direktlink öffnet die richtige Variante.

Nur auf `main`, nach grüner Prüfung: `node tools/bilder.js` und `node tools/auslieferung.js` (Job «ausliefern»).

## Sicherheit

- `main` ist geschützt (Ruleset «main schützen»): nur über Pull Request mit grüner Prüfung, Zusammenführen von Hand.
- Ausgeliefert wird nur nach grüner Prüfung; ein Fehler auf `main` erreicht niemanden.
- Die verbotenen Befehle in `tools/build.js` sind eine Schutzschiene gegen Versehen, kein Ersatz für das Lesen jedes Pull Requests. Besonders lesen: Änderungen an `src/kern.js`, an einem `motor()` und an Varianten mit `setup`.
- Die Website sendet derzeit keine Content-Security-Policy. Führt sie eine ein, kann das Lesezeichen blockiert werden.
