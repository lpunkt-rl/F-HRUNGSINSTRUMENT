# Führungsinstrument Stadtmusik Winterthur

Eigenständige HTML-Fassung des Führungsinstruments: Leitbild, 16 strategische Ziele,
64 Kriterien mit Gewichtung, Projektbewertung, dokumentierte Entscheide und Dashboard.

## Öffnen

`Fuehrungsinstrument.html` doppelklicken. Es braucht keinen Server, keinen Build und
keine Internetverbindung; alle Schriften und Bilder sind in der Datei eingebettet.

Bewertungen, Gewichte und Entscheide werden im `localStorage` des Browsers gespeichert.
Die HTML-Datei selbst enthält nur die Demo-Ausgangsdaten. «Demo zurücksetzen» in der
Fusszeile stellt diesen Stand wieder her. Alle Kontaktadressen sind Demo-Werte auf
`example.org` und keine echten Angaben.

## Weiterarbeiten

Die Quellen liegen in `_standalone/`:

- `data.js`, `logic.js`, `views-core.js`, `views-app.js`, `shell.html`
- `build.py` baut daraus `Fuehrungsinstrument.html`
- `fonts/` enthält Geist Sans, Geist Italic und Geist Mono als WOFF2 sowie die Lizenz
- `test-dom.cjs` prüft die gebaute Datei mit jsdom
- `check-privacy.py` prüft alle getrackten Textdateien auf echte E-Mail-Adressen

Bauen:

```bash
python _standalone/build.py
```

Testen:

```bash
npm install --no-save jsdom
node _standalone/test-dom.cjs
```

## Typografie

Geist Sans / Geist Mono (Vercel), eingebettet als WOFF2, SIL Open Font License 1.1.
Die Lizenz liegt in `_standalone/fonts/OFL.txt` und zusätzlich im Dokument selbst.

## Build und Tests

GitHub Actions baut bei jedem Push `Fuehrungsinstrument.html` neu und führt die
jsdom-Tests aus. Der Workflow liegt in `.github/workflows/build.yml`; er prüft
auch, ob die committete HTML-Datei zum Build passt und keine echten
E-Mail-Adressen enthält.

## React-Fassung

`index.html` und `src/` sind ein unfertiger React-Entwurf und nicht Teil der
HTML-Lieferung. Massgebend ist `Fuehrungsinstrument.html`.
