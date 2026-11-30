# Führungsinstrument Stadtmusik Winterthur

Eigenständige HTML-Fassung des Führungsinstruments (Version 1.1): Leitbild,
16 strategische Ziele, 64 Kriterien mit Gewichtung, Projektbewertung,
dokumentierte Entscheide und Dashboard.

## Öffnen

`Fuehrungsinstrument.html` doppelklicken. Es braucht keinen Server, keinen Build und
keine Internetverbindung; alle Schriften und Bilder sind in der Datei eingebettet.

Bewertungen, Gewichte und Entscheide werden im `localStorage` des Browsers gespeichert.
Die HTML-Datei selbst enthält nur die Demo-Ausgangsdaten. «Demo zurücksetzen» in der
Fusszeile stellt diesen Stand wieder her. Alle Kontaktadressen sind Demo-Werte auf
`example.org` und keine echten Angaben.

## Daten sichern

Über «Daten sichern» in der Topbar oder Fusszeile lässt sich der aktuelle Stand als
JSON-Datei exportieren und auf einem anderen Gerät wieder importieren. Der Import
ersetzt den aktuellen Stand vollständig.

Das Format ist versioniert:

- `format`: `smw-fi-backup`
- `version`: `1` (Sicherungsformat)
- `appVersion`: App-Version, aktuell `1.1`
- `exportedAt`: Zeitstempel
- `state`: Gewichte, Bewertungen und Entscheide

Importiert werden nur Dateien mit passendem Format, unterstützter Version,
plausiblen Datumsangaben und gültigen Wertebereichen. Beschädigte oder
unvollständige Daten werden abgelehnt; vor dem Ersetzen fragt der Import nach.
Die Datei bleibt lokal; es werden keine Daten an einen Server gesendet. Ein
ungültiger lokaler Stand wird beim Start nicht geladen; die App weist darauf hin
und zeigt den Ausgangszustand, bis eine Sicherung importiert wird.

## Weiterarbeiten

Die Quellen liegen in `_standalone/`:

- `data.js`, `logic.js`, `views-core.js`, `views-app.js`, `shell.html`
- `build.py` baut daraus `Fuehrungsinstrument.html`
- `fonts/` enthält Geist Sans, Geist Italic und Geist Mono als WOFF2 sowie die Lizenz
- `test-dom.cjs` prüft die gebaute Datei mit jsdom
- `check-privacy.py` prüft alle getrackten Textdateien auf echte E-Mail-Adressen
- `package.json` enthält nur noch `jsdom` als Testabhängigkeit; es gibt nur
  diese eine Standalone-Fassung

Die priorisierten nächsten Schritte und offenen Entscheidungspunkte stehen in
[`ROADMAP.md`](ROADMAP.md).

Bauen und testen:

```bash
npm ci
npm run build
npm test
```

Datenschutzprüfung und Gesamtlauf:

```bash
npm run check:privacy
npm run check
```

Alternativ lässt sich der Build direkt mit `python _standalone/build.py` starten.

## Typografie

Geist Sans / Geist Mono (Vercel), eingebettet als WOFF2, SIL Open Font License 1.1.
Die Lizenz liegt in `_standalone/fonts/OFL.txt` und zusätzlich im Dokument selbst.

## Build und Tests

GitHub Actions baut bei jedem Push `Fuehrungsinstrument.html` neu, installiert die
Testabhängigkeit mit `npm ci`, führt die jsdom-Tests und den Datenschutz-Check aus
und prüft, ob die committete HTML-Datei zum Build passt. Der Workflow liegt in
`.github/workflows/build.yml`.
