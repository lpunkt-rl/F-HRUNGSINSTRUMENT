# Nächste Schritte für das Führungsinstrument

Stand: 30. November 2026 · Basis: Version 1.1

Status: Die UI-Anpassungen sind umgesetzt und auf `main` committet. Die folgenden neun Ausbauschritte sind ein Vorschlag; keiner davon ist umgesetzt.

## Ausgangslage

Die Oberfläche ist tragfähig: volle Breite, 18 px Grundschrift, sticky Auswertung ab 1181 px, einzeln auf- und zuklappbare Zielboxen. Der letzte Gesamtlauf war grün (175 Tests, Build 466'057 Bytes).

Vier Lücken bleiben:

1. **Gültigkeit:** 15 von 64 Gewichten sind offen; vier von sieben Bewertungen sind deshalb provisorisch.
2. **Abdeckung:** Drei Ziele sind in keiner Bewertung verankert, sieben Projekte sind unbewertet.
3. **Ausgabe:** Es gibt keine Druck-/PDF-Ansicht und keinen Beschluss-Export fürs Protokoll.
4. **Pflege und Sicherheit:** Projekte stehen fest im Code, der Import ersetzt alles, ein Undo fehlt.

**Rang 1–5** sind schnell umsetzbar und wirken sofort. **Rang 6–9** sind Ausbau, sortiert nach Alltagsnutzen, Abhängigkeit und Risiko. Aufwand: S = klein (unter einem Tag), M = mittel (mehrere Tage), L = gross (eine Woche oder mehr).

## Rangliste

| Rang | Schritt | Nutzen | Aufwand |
|---|---|---|---|
| 1 | Gewichtung abschliessen | belastbare statt provisorische Scores | S–M |
| 2 | Strategieabdeckung | blinde Flecken im Portfolio | M |
| 3 | Sitzungsdossier: Druck/PDF und Beschluss kopieren | Ergebnis verlässt den Browser | S–M |
| 4 | Portfolio-Priorisierung | Budget und Zielbeitrag im Zusammenhang | S–M |
| 5 | Pendenzen, Sicherung und Undo | Sitzungsvorbereitung und Schutz vor Datenverlust | S–M |
| 6 | Projektpflege in zwei Stufen | aktuelles Portfolio ohne Rebuild | M, später L |
| 7 | Entscheid-Revision statt Doppelspur | saubere, zählbare Beschlusshistorie | M |
| 8 | Wirkungsindikatoren | jährliche Steuerung statt nur Ex-ante-Bewertung | L |
| 9 | Sicherungen zusammenführen | paralleles Arbeiten ohne stillen Datenverlust | M |

## Rang 1 — Gewichtung abschliessen (S–M)

**Nutzen:** Vier von sieben Bewertungen verlieren den Provisorium-Vermerk; die Finanzsäule wird beurteilbar. Heute ist kein Ziel ungültig – die offenen Gewichte machen die Scores provisorisch, nicht unmöglich. Die drei archivierten Entscheide bleiben historisch provisorisch; das ist richtig so. Nach einer Gewichtsänderung erscheinen sie zusätzlich als «Bewertung abweichend». Neu dokumentierte Entscheide sind sauber.

**Code:** `views-core.js` (`renderKriterien`), `logic.js` (`setWeight`, `openWeightTotal`), `views-app.js` (Dashboard). Vorhanden sind Zähler, Pro-Ziel-Summe und Reset; neu sind Filter «nur offene», «offene Gewichte gleichmässig verteilen», eine Sprungliste durch die vier Finanzziele und ein Abschlusshinweis.

**Fertig, wenn:** Alle 64 Gewichte definiert sind, jedes Ziel 100 % summiert und keine Bewertung wegen ungültiger Gewichte ausgesetzt ist.

## Rang 2 — Strategieabdeckung (M)

**Nutzen:** KUL-03, FIN-04 und MUS-03 sind heute in keiner Bewertung verankert; sieben Projekte sind unbewertet. Für MUS-03 ist PR-13 «Nachwuchskampagne» der naheliegende Kandidat, aber nicht verknüpft. Die Lücke ist also oft eine fehlende Bewertung, keine fehlende Idee. Das beantwortet die Vorstandsfrage «Decken unsere Projekte die Strategie?».

**Code:** Neue `renderAbdeckung` in `views-core.js`, Route in `views-app.js`. Read-only-Matrix 16 Ziele × 14 Projekte plus die Listen «Ziele ohne Bewertung» und «Projekte ohne Bewertung», jeweils verlinkt. Keine Datenänderung.

**Fertig, wenn:** Jede Lücke sichtbar und verlinkt ist – und im UI klarsteht: «verankert» heisst nicht «Wirkung erzielt».

## Rang 3 — Sitzungsdossier: Druck/PDF und Beschluss kopieren (S–M)

**Nutzen:** Das Instrument verlässt den Browser. Beschlüsse müssen nicht abgetippt werden; der Vorstand kann mit Papier oder PDF arbeiten – die natürliche Verteilform für eine Offline-Datei.

**Code:** `@media print` in `shell.html` (Sidebar, Topbar, Buttons und Sticky aus; Seitenumbrüche; Kopf mit Titel, Datum, Version), eine Aktion «Drucken / als PDF» und pro Entscheid «Beschluss kopieren» (ID, Datum, Projekt, Score, Tendenz, Begründung, Ziele) in `views-app.js`. Optional ein Sitzungsdossier mit Kennzahlen, Fristen und offenen Entscheiden.

**Fertig, wenn:** Eine Bewertung und ein Entscheid als sauberes PDF gedruckt werden können und der Beschlusstext per Klick im Protokoll landet.

## Rang 4 — Portfolio-Priorisierung (S–M)

**Nutzen:** PR-12 «Mentoring» (3'000, 3.6) und PR-06 «Jahreskonzert» (32'000, 3.9) liefern einen ähnlichen Zielbeitrag bei sehr unterschiedlichem Budget; PR-07 «Open-Air» (15'000, 4.1) liegt höher als beide. Solche Muster sieht die Tabelle nicht. Der Score misst strategischen Beitrag, nicht Gesamtnutzen; Budgets sind nicht immer vergleichbar. Im UI als Denkhilfe labeln.

**Code:** SVG-Punktdiagramm in `views-core.js` (Budget x, Zielbeitrag y, Farbe = Status, Klick öffnet die Bewertung), Aggregation in `logic.js`. Dazu ein Auswahlschalter mit Summe Budget und Ø-Score; keine Optimierungsautomatik.

**Fertig, wenn:** Alle bewerteten Projekte in einem Bild stehen und eine Auswahl Summe und Ø-Score zeigt.

## Rang 5 — Pendenzen, Sicherung und Undo (S–M)

**Nutzen:** Sitzungsvorbereitung wird zur Fünf-Minuten-Kontrolle; nichts fällt durch. Der laufende Stand liegt nur im `localStorage` – ohne Export gibt es keine Kopie. Fehlimport und Reset sind reversibel.

**Code:** Karte «Sitzungsvorbereitung» in `views-core.js`: offene Gewichte (15), unvollständige Bewertungen, Entscheide mit veränderter Grundlage, Ziele ohne Bewertung (3), Projekte ohne Bewertung (7), Fristen in 30 Tagen (Stand 30.11.2026: PR-06, PR-01, PR-04, PR-03), letzte Sicherung, Speicherstatus – jede Zeile verlinkt. Dazu Snapshots vor Import, Reset und Entscheid (Ringpuffer, maximal fünf) in `logic.js`. `lastExport` liegt in einem separaten `localStorage`-Schlüssel, nicht im versionierten State.

**Fertig, wenn:** Die Karte alle offenen Punkte und die letzte Sicherung zeigt und ein Fehlimport rückgängig gemacht werden kann.

## Rang 6 — Projektpflege in zwei Stufen (M, später L)

**Stufe 1 (M):** Einen zentralen `projectView(projectId)`-Zugriff einführen, den alle Ansichten nutzen; dahinter Status, Frist, Budget und Meilenstein über eine Override-Map im State bearbeitbar machen. Validierung: bekannte ID, Status aus `STATUS_ORDER`, Datum parsebar, Budget endlich, Textfelder als Strings – sonst stürzt `statusBadge` bei einem manipulierten Import ab.

**Stufe 2 (L):** Projekte ganz in den State verschieben (`state.projects`, Version 2 mit Migration): Neuanlage mit `PR-JJJJ-NN`, Bearbeiten, Archivieren statt Löschen; Import abwärtskompatibel. Die Projekt-ID bleibt unveränderlich, damit archivierte Entscheide gültig bleiben.

**Nutzen:** Stufe 1 behebt den häufigsten Alltagsfall: «In Prüfung» → «Bewilligt», neue Frist, neues Budget – heute braucht jede Änderung einen Eingriff in `data.js` und einen Rebuild. Stufe 2 öffnet das Instrument für neue Anträge.

**Fertig, wenn:** Stufe 1 – die vier Felder ohne Rebuild änderbar sind und alle Ansichten den neuen Stand zeigen. Stufe 2 – ein neues Projekt angelegt, bewertet und archiviert werden kann, ohne bestehende Entscheide zu brechen.

## Rang 7 — Entscheid-Revision statt Doppelspur (M)

**Nutzen:** Keine inflationierten Fallzahlen, keine zwei gleichwertigen Wahrheiten. Heute erzeugt «Entscheid erneut dokumentieren» einen parallelen Eintrag; die Statistik zählt beide. Der Beschlussweg bleibt nachvollziehbar – wichtig für Jahresrevision und Mitgliederversammlung.

**Code:** `supersedes`/`supersededBy` in `saveDecision` (`logic.js`), Filter in `renderEntscheide` (`views-app.js`): Der alte Entscheid wird als «ersetzt durch ENT-…» markiert, der neue verweist auf «ersetzt ENT-…»; Statistiken und Ø-Score zählen nur gültige Entscheide. Optional Sitzungsdatum und Traktandum.

**Fertig, wenn:** Ein erneuter Entscheid den alten sichtbar ersetzt und die Statistik nur den gültigen zählt.

## Rang 8 — Wirkungsindikatoren (L)

**Nutzen:** Schliesst den selbst dokumentierten Befund «Wirkung braucht Kennzahlen» (Review-Befund 4). Aus der Ex-ante-Bewertung wird eine Jahressteuerung: Der Vorstand zeigt, ob Projekte gewirkt haben, statt nur, ob sie plausibel klangen.

**Code:** Pro Ziel ein bis drei Indikatoren mit Einheit, Baseline, Zielwert, Ist-Wert, Stichtag und Quelle; Zielseite und Dashboard zeigen «geplant vs. erreicht», ein Jahresrückblick stellt Bewertung und Wirkung gegenüber. Pilot mit vier Zielen, eines pro Säule. Neues Datenmodell, Pflegeprozess, Import/Export.

**Fertig, wenn:** Vier Pilotziele je 1–3 Indikatoren haben und der Jahresrückblick Soll und Ist gegenüberstellt. Ohne Pflegeroutine veraltet das Instrument – lieber vier gute als 64 schlechte.

## Rang 9 — Sicherungen zusammenführen (M)

**Nutzen:** Zwei Personen können parallel arbeiten, ohne dass eine Sicherung die andere überschreibt oder Entscheide stillschweigend zusammenfallen. Heute ersetzt der Import alles.

**Code:** Import-Modus «Zusammenführen» ohne automatische Übernahme: Bei jeder Abweichung entscheidet der Nutzer pro Projekt; nur eindeutig gleiche oder einseitig vorhandene Einträge werden übernommen. Entscheide werden vereinigt, wenn ID und Inhalt übereinstimmen; bei gleicher ID mit anderem Inhalt wird eine neue, gegen beide Stände geprüfte ID vergeben und – falls Rang 7 umgesetzt ist – die Revisionskette umgehängt. Gewichte werden über `weightsUpdated` als eine Fassung gewählt, nicht gemischt.

**Fertig, wenn:** Zwei Sicherungen ohne stillen Datenverlust zusammengeführt werden können und jede Abweichung eine sichtbare Entscheidung verlangt.

## Technische Schulden (aus den Code-Reviews)

- **View-State:** `collapsedCriterionBlocks` liegt als modulweites `Set` in `views-app.js`, während `ui` den übrigen View-State hält. Nach `ui` verschieben; dann räumt der bestehende Reset mit auf.
- **View-Grösse:** `views-app.js` (1'070 Zeilen) und `views-core.js` (689 Zeilen) sind gross. Bei weiterem Ausbau nach Seitengruppen oder gemeinsamen Partials teilen.
- **Typografie:** Viele einzelne `font-size`-Werte (12–38.5 px) ohne Tokens. Eine Skala (`--text-xs` … `--text-3xl`) würde spätere Anpassungen bündeln.
- **Suchfeld:** Bei 1181 px wird der Platzhalter abgeschnitten («Ziele oder Projekte suche»). Platzhalter kürzen oder `.search` verbreitern.

## Kleinere Hebel

- **Suche ausweiten** auf Entscheide, Dokumente, Kontakte und Kriterien; Treffer gruppieren. ⌘K ist vorhanden.
- **Projektliste sortieren** nach Frist, Budget und Score; überfällige Projekte markieren.
- **Projektvergleich:** zwei Projekte nebeneinander – Ziele, Säulen, Budget, Frist.
- **Kurz-Score unter 780 px:** Dort rutscht die Auswertung unter die Kriterien; ein Score in der Kopfzeile würde den Blick ersparen.

## Bewusst nicht

- **Server, Login, Cloud-Sync:** widerspricht der Offline- und Datenschutzlogik. Wenn Mehrbenutzerbetrieb nötig wird, ist eine gemeinsame Datenbasis (die im Portfolio erwähnte Grist-Einführung) der bessere Weg als ein Backend in der HTML-Datei.
- **KI-generierte Bewertungen:** untergräbt die bewusste Beurteilung durch den Vorstand und braucht Netz und Schlüssel.
- **Ziele und Kriterientexte im UI editierbar:** Die Strategie ist ein beschlossener Rahmen; der Hebel sind die Gewichte. Änderungen sollten versioniert beschlossen werden.
- **Dark Mode, mehr Demo-Daten, Animationen:** kosmetisch, kein Entscheidungswert.

## Reihenfolge

- **Ausgangspunkt:** Arbeitsbaum clean; die UI-Anpassungen sind auf `main` committet. Die Etappen beginnen mit Rang 1.
- **Etappe A:** Rang 1, 2, 3. **Etappe B:** Rang 4, 5, 6 Stufe 1, 7. **Etappe C:** Rang 6 Stufe 2, 8, 9.
- **Wenn nur ein Schritt:** Rang 1. **Wenn ein sichtbarer neuer Nutzen:** Rang 2.
