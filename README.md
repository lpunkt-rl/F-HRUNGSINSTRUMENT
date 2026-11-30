# Führungsinstrument Stadtmusik Winterthur

Eigenständige HTML-Fassung des Führungsinstruments: Leitbild, 16 strategische Ziele,
64 Kriterien mit Gewichtung, Projektbewertung, dokumentierte Entscheide und Dashboard.

## Öffnen

`Fuehrungsinstrument.html` doppelklicken. Es braucht keinen Server, keinen Build und
keine Internetverbindung; alle Schriften und Bilder sind in der Datei eingebettet.

Bewertungen, Gewichte und Entscheide werden im `localStorage` des Browsers gespeichert.
Die HTML-Datei selbst enthält nur die Demo-Ausgangsdaten. «Demo zurücksetzen» in der
Fusszeile stellt diesen Stand wieder her.

## Weiterarbeiten

Die Quellen liegen in `_standalone/`:

- `data.js`, `logic.js`, `views-core.js`, `views-app.js`, `shell.html`
- `build.py` baut daraus `Fuehrungsinstrument.html`
- `fonts/` enthält Geist Sans, Geist Italic und Geist Mono als WOFF2 sowie die Lizenz
- `test-dom.cjs` prüft die gebaute Datei mit jsdom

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

## React-Fassung

`index.html` und `src/` sind ein unfertiger React-Entwurf und nicht Teil der
HTML-Lieferung. Massgebend ist `Fuehrungsinstrument.html`.
