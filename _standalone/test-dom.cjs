/* DOM-Smoketest für die eigenständige HTML-Fassung. */
const fs = require("fs");
const { execFileSync } = require("child_process");
/* Benötigt jsdom: `npm i -D jsdom` oder JSDOM_PATH auf eine bestehende Installation setzen. */
let jsdom;
try {
  jsdom = require("jsdom");
} catch (error) {
  jsdom = require(process.env.JSDOM_PATH || "/tmp/smw-jsdom/node_modules/jsdom");
}
const { JSDOM, VirtualConsole } = jsdom;

const html = fs.readFileSync("Fuehrungsinstrument.html", "utf8");
const errors = [];
let failures = 0;

function ok(condition, message) {
  if (condition) {
    console.log("ok   " + message);
  } else {
    failures += 1;
    console.error("FAIL " + message);
  }
}

let privacyError = "";
let privacyOk = true;
try {
  execFileSync("python", ["_standalone/check-privacy.py"], { encoding: "utf8", stdio: "pipe" });
} catch (error) {
  privacyOk = false;
  privacyError = `${error.stdout || ""}${error.stderr || ""}`.trim();
}
ok(privacyOk, `keine echten E-Mail-Adressen im Repo${privacyOk ? "" : `: ${privacyError}`}`);

function makeDom(seed) {
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => {
    if (!/Not implemented/.test(error.message)) {
      errors.push("jsdomError: " + error.message);
    }
  });
  virtualConsole.on("error", (...args) => errors.push("console.error: " + args.join(" ")));

  return new JSDOM(html, {
    runScripts: "dangerously",
    url: "http://localhost/Fuehrungsinstrument.html",
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      if (seed) window.localStorage.setItem("smw-fi-html-v1", seed);
      window.addEventListener("error", (event) => {
        errors.push("window error: " + event.message);
      });
      window.addEventListener("unhandledrejection", (event) => {
        errors.push("unhandled rejection: " + event.reason);
      });
    },
  });
}

const wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));

function helpers(window) {
  const doc = window.document;
  return {
    window,
    doc,
    text(selector) {
      const element = doc.querySelector(selector);
      return element ? element.textContent.replace(/\s+/g, " ").trim() : "";
    },
    count(selector) {
      return doc.querySelectorAll(selector).length;
    },
    async go(hash) {
      window.location.hash = hash;
      await wait(70);
    },
  };
}

(async () => {
  const dom = makeDom();
  const { window } = dom;
  const { doc, text, count, go } = helpers(window);

  ok(text(".page-title") === "Dashboard", "Dashboard wird gerendert");
  ok(doc.title === "Führungsinstrument Stadtmusik Winterthur", "Dokumenttitel auf dem Dashboard");
  const markup = doc.documentElement.innerHTML;
  ok((markup.match(/@font-face/g) || []).length === 3, "drei Schriften eingebettet");
  ok(markup.includes("data:font/woff2;base64,"), "Schriften als Data-URI");
  const encodedFont = (markup.match(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/) || [])[1];
  ok(
    encodedFont && Buffer.from(encodedFont, "base64").subarray(0, 4).toString("ascii") === "wOF2",
    "Font-Daten sind gültige WOFF2",
  );
  ok(!markup.includes("url(http"), "keine externen Font-Requests");
  ok(Boolean(doc.getElementById("font-license")), "OFL-Lizenz eingebettet");
  ok(text(".search-kbd") === "Ctrl K", "Tastaturhinweis passt zur Plattform");
  ok(count(".pillar-card") === 4, "vier Säulenkarten");
  ok(text(".donut-center strong") === "14", "Donut zeigt 14 Projekte");
  ok(count(".example-grid > div") === 4, "Beispielbewertung vierteilig");
  ok(text(".example-card .card-sub").includes("Demo-Bewertungen"), "Beispiel ist als berechnete Demo gekennzeichnet");
  ok(text(".example-eval").includes("provisorisch"), "Beispiel kennzeichnet provisorische Gewichtung");
  ok(count(".nav-item") === 10, "zehn Navigationspunkte");

  await go("#/leitbild");
  ok(text(".page-title") === "Leitbild", "Leitbild wird gerendert");
  ok(count(".pillar-section") === 4, "vier Leitbild-Abschnitte");
  ok(count(".pillar-goals a") === 16, "16 Ziele im Leitbild verlinkt");
  ok(text(".nav-item.is-active") === "Leitbild", "Navigation markiert Leitbild");

  await go("#/ziele");
  ok(text(".page-title") === "Strategische Ziele", "Ziele-Seite wird gerendert");
  ok(count(".goal-card") === 16, "16 Zielkarten");
  ok(count(".tab") === 5, "fünf Säulenfilter");
  ok(count(".goal-card .badge") >= 16, "Zielkarten zeigen Badges");

  await go("#/ziel/ST-Z-KUL-01");
  ok(text(".page-title") === "Identität bewahren und weiterentwickeln", "Ziel-Detail wird gerendert");
  ok(count(".table tbody tr") === 4, "vier Kriterien im Ziel-Detail");
  ok(count(".related-list li") >= 1, "verknüpfte Projekte vorhanden");

  await go("#/ziel/ST-Z-GIBT-ES-NICHT");
  ok(text(".empty-state h3") === "Ziel nicht gefunden", "unbekanntes Ziel wird abgefangen");

  await go("#/kriterien");
  ok(text(".page-title") === "Kriterien und Gewichtung", "Kriterienseite wird gerendert");
  ok(count(".weight-group") === 16, "16 Gewichtsgruppen");
  ok(count("input[data-weight]") === 64, "64 Gewichtsfelder");
  ok(text(".callout strong").includes("15 von 64"), "15 offene Gewichte ausgewiesen");

  const weightInput = doc.querySelector('input[data-weight="ST-Z-FIN-01-2"]');
  weightInput.value = "20";
  weightInput.dispatchEvent(new window.Event("change", { bubbles: true }));
  await wait(40);
  ok(text(".callout strong").includes("14 von 64"), "Gewichtsänderung senkt offene Gewichte");
  ok(doc.querySelector('input[data-weight="ST-Z-FIN-01-2"]').value === "20", "Gewicht bleibt gespeichert");
  const weightInput2 = doc.querySelector('input[data-weight="ST-Z-FIN-01-2"]');
  weightInput2.value = "";
  weightInput2.dispatchEvent(new window.Event("change", { bubbles: true }));
  await wait(40);
  ok(text(".callout strong").includes("15 von 64"), "geleertes Gewicht zählt wieder als offen");

  await go("#/projekte");
  ok(text(".page-title") === "Projekte", "Projektesicht wird gerendert");
  ok(count(".table tbody tr") === 14, "14 Projekte in der Tabelle");
  ok(count(".tab") === 6, "fünf Statusfilter plus Alle");
  ok(text(".page-note").includes("Demoangaben"), "Projektkennzahlen als Demo markiert");

  await go("#/bewertung");
  ok(text(".page-title") === "Projektbewertung", "Bewertungsauswahl wird gerendert");
  ok(count(".picker-row") === 14, "14 Projekte zur Auswahl");
  ok(count(".process-strip li") === 7, "sieben Prozessschritte");

  await go("#/bewertung/PR-2026-01");
  ok(text(".page-title") === "Projektbewertung", "Evaluator wird gerendert");
  ok(text(".page-subtitle").includes("Neue Sommeruniform"), "Projektname im Kopf");
  ok(count(".goal-option input:checked") === 4, "vier Ziele vorausgewählt");
  ok(count(".criterion-block") === 4, "vier Kriterienblöcke");
  ok(count("details.criterion-block") === 4, "vier aufklappbare Kriterienblöcke");
  ok([...doc.querySelectorAll("details.criterion-block")].every((block) => block.open), "Kriterienblöcke starten offen");
  ok(count(".criterion-row") === 16, "16 Kriterienzeilen");
  ok(count("input[data-score]") === 96, "sechs Skalenstufen je Kriterium");
  ok(text("#eval-summary .eval-total strong") === "3.7", "Gesamtscore 3.7");
  ok(text("#eval-summary").includes("Durchführen"), "Tendenz Durchführen");
  ok(!doc.querySelector('[data-action="open-decision"]').disabled, "Entscheid-Button aktiv");
  ok(count(".stepper-step") === 7, "sieben Schritte im Stepper");
  ok(doc.title === "Projektbewertung · Führungsinstrument Stadtmusik Winterthur", "Dokumenttitel im Evaluator");

  const firstBlock = doc.querySelector("details.criterion-block");
  firstBlock.open = false;
  firstBlock.dispatchEvent(new window.Event("toggle"));
  const secondBlock = doc.querySelector('details.criterion-block[data-goal="ST-Z-KUL-04"]');
  secondBlock.open = false;
  secondBlock.dispatchEvent(new window.Event("toggle"));
  ok(!firstBlock.open && !secondBlock.open, "zwei Zielblöcke lassen sich unabhängig zuklappen");

  const radio = doc.querySelector('input[data-criterion="ST-Z-KUL-01-1"][value="3"]');
  radio.checked = true;
  radio.dispatchEvent(new window.Event("change", { bubbles: true }));
  await wait(40);
  ok(text("#eval-summary .eval-total strong") === "3.6", "Score aktualisiert sich nach Bewertung");
  ok(text('[data-goal-score="ST-Z-KUL-01"]').startsWith("3.6"), "Zielscore aktualisiert sich");
  ok(!doc.querySelector("details.criterion-block").open, "Zuklappzustand bleibt bei der Bewertung erhalten");

  const toggle = doc.querySelector('input[data-goal-toggle][data-goal="ST-Z-SOZ-01"]');
  toggle.checked = false;
  toggle.dispatchEvent(new window.Event("change", { bubbles: true }));
  await wait(50);
  ok(count(".criterion-block") === 3, "Zielabwahl reduziert Kriterienblöcke");
  ok(count(".goal-option input:checked") === 3, "Zielabwahl bleibt markiert");
  const rerenderedFirst = doc.querySelector('details.criterion-block[data-goal="ST-Z-KUL-01"]');
  const rerenderedSecond = doc.querySelector('details.criterion-block[data-goal="ST-Z-KUL-04"]');
  ok(rerenderedFirst && rerenderedFirst !== firstBlock, "Zielabwahl rendert den Bewertungsbereich neu");
  ok(!rerenderedFirst.open && !rerenderedSecond.open, "beide Zuklappzustände bleiben nach Vollrender erhalten");
  rerenderedFirst.open = true;
  rerenderedFirst.dispatchEvent(new window.Event("toggle"));
  ok(rerenderedFirst.open && !rerenderedSecond.open, "Zielblöcke lassen sich unabhängig wieder öffnen");

  await go("#/bewertung/PR-2026-14");
  ok(count(".criterion-block") === 0, "unbewertetes Projekt startet ohne Ziele");
  ok(text(".empty-state h3") === "Noch keine Ziele gewählt", "Leerzustand im Evaluator");
  ok(doc.querySelectorAll(".stepper-hint")[4].textContent === "–", "Gewichtung ohne Ziele nicht als definiert markiert");
  ok(!doc.querySelectorAll(".stepper-step")[4].classList.contains("is-done"), "Gewichtungsschritt bleibt offen");

  await go("#/entscheide");
  ok(text(".page-title") === "Entscheide", "Entscheide werden gerendert");
  ok(count(".decision-card") === 4, "vier Seed-Entscheide");
  const archiveChips = [...doc.querySelectorAll(".decision-card .pillar-chip")].map((chip) => chip.textContent.trim());
  ok(archiveChips.length > 0 && !archiveChips.some((chip) => / 0\.0+$/.test(chip)), "Archiv zeigt keine falschen 0.0-Säulen");
  const gristCard = [...doc.querySelectorAll(".decision-card")].find((card) => card.textContent.includes("Grist Einführung"));
  ok(gristCard && !gristCard.textContent.includes("0.0"), "Archivkarte Grist ohne Nullwerte");
  ok(count(".decision-archive") === 4, "Archiv zeigt archivierte Zielwerte");
  const pillarNames = { KUL: "Kultur", SOZ: "Soziales", FIN: "Finanzen", MUS: "Musik" };
  const archiveMismatches = [];
  [...doc.querySelectorAll(".decision-card")].forEach((card) => {
    const rows = [...card.querySelectorAll(".decision-archive li")].map((row) => ({
      pillar: pillarNames[row.querySelector(".mono").textContent.split("-")[2]],
      score: row.querySelector("strong").textContent.trim(),
    }));
    [...card.querySelectorAll(".pillar-chip")].forEach((chip) => {
      const parts = chip.textContent.trim().split(" ");
      const name = parts[0];
      const value = parts[parts.length - 1];
      const values = rows
        .filter((row) => row.pillar === name && row.score !== "–")
        .map((row) => Number(row.score));
      if (values.length === 0) return;
      const mean = values.reduce((sum, entry) => sum + entry, 0) / values.length;
      if (Math.abs(Number(value) - mean) > 0.06) archiveMismatches.push({ name, value, mean });
    });
  });
  ok(archiveMismatches.length === 0, "Archivierte Zielwerte stimmen mit den Säulen überein");

  await go("#/kontakte");
  ok(text(".page-title") === "Kontakte", "Kontakte werden gerendert");
  ok(count(".contact-card") === 6, "sechs Kontaktkarten");
  const contactMails = [...doc.querySelectorAll(".contact-mail")];
  ok(
    contactMails.length === 6 &&
      contactMails.every((link) => {
        const href = link.getAttribute("href") || "";
        const address = href.replace(/^mailto:/, "");
        return href.startsWith("mailto:") && /^[A-Za-z0-9._%+-]+@example\.org$/.test(address);
      }),
    "Kontaktkarten zeigen nur Demo-Adressen",
  );

  await go("#/organisation");
  ok(text(".page-title") === "Organisation", "Organisation wird gerendert");
  ok(count(".org-card") === 3, "drei Organisationseinheiten");
  ok(count(".assembly-card") === 1, "Mitgliederversammlung vorhanden");

  await go("#/dokumente");
  ok(text(".page-title") === "Dokumente", "Dokumente werden gerendert");
  ok(count(".review-findings article") === 4, "vier Review-Befunde");
  ok(count(".doc-list li") === 7, "sieben Dokumente");
  ok(text(".page-note").includes("Beispieldaten"), "Dokumente als Beispieldaten markiert");

  const searchInput = doc.getElementById("search-input");
  searchInput.value = "uniform";
  searchInput.dispatchEvent(new window.Event("input", { bubbles: true }));
  await wait(20);
  ok(!doc.getElementById("search-results").hidden, "Suchergebnisse öffnen");
  ok(text("#search-results").toLowerCase().includes("neue sommeruniform"), "Suche findet Uniformprojekt");
  searchInput.value = "";
  searchInput.dispatchEvent(new window.Event("input", { bubbles: true }));

  await go("#/gibt-es-nicht");
  ok(text(".empty-state h3") === "Seite nicht gefunden", "unbekannte Route wird abgefangen");
  ok(count(".nav-item.is-active") === 1, "Navigation bleibt markiert");

  await go("#/dashboard");
  ok(text(".page-title") === "Dashboard", "Rückkehr zum Dashboard");

  /* Zweiter Durchlauf: Entscheid dokumentieren. */
  const dom2 = makeDom();
  const second = helpers(dom2.window);
  await second.go("#/bewertung/PR-2026-01");
  second.doc.querySelector('[data-action="open-decision"]').click();
  await wait(30);
  const dialog = second.doc.getElementById("decision-dialog");
  ok(dialog.hasAttribute("open"), "Entscheid-Dialog öffnet sich");
  ok(second.doc.getElementById("dialog-subtitle").textContent.includes("Neue Sommeruniform"), "Dialog zeigt Projekt");
  second.doc.getElementById("dialog-rationale").value = "Die Uniformen sind tragbar und stärken den einheitlichen Auftritt.";
  second.doc.querySelector('input[name="tendency"][value="Durchführen"]').checked = true;
  second.doc.getElementById("decision-form").dispatchEvent(
    new second.window.Event("submit", { bubbles: true, cancelable: true }),
  );
  await wait(70);
  ok(second.text(".success-banner").includes("Entscheid dokumentiert"), "Erfolgsmeldung nach Entscheid");
  ok(!dialog.hasAttribute("open"), "Dialog schliesst nach Speichern");

  await second.go("#/entscheide");
  ok(second.count(".decision-card") === 5, "neuer Entscheid erscheint im Archiv");
  ok(second.text(".decision-card h2") === "Neue Sommeruniform", "neuer Entscheid steht oben");
  ok(second.text(".decision-date").includes("archiviert"), "Archivstand ist gekennzeichnet");
  ok(second.text(".decision-foot a").includes("Aktuelle Bewertung"), "Archiv verlinkt die aktuelle Bewertung");
  ok(second.text(".decision-card").includes("Gewichtung provisorisch"), "Provisorischer Entscheid ist gekennzeichnet");
  ok(second.doc.querySelector(".decision-card").querySelectorAll(".decision-archive li").length === 4, "Archivierte Zielwerte des neuen Entscheids");

  const stored = JSON.parse(dom2.window.localStorage.getItem("smw-fi-html-v1"));
  ok(stored.assessments["PR-2026-01"].status === "Entschieden", "Status im localStorage gespeichert");
  ok(stored.decisions.length === 5, "fünf Entscheide im localStorage");
  ok(stored.decisions.every((decision) => Array.isArray(decision.goals) && decision.scores && decision.weights), "Entscheide enthalten einen unveränderlichen Snapshot");
  ok(stored.decisions[0].goals.length === 4 && Object.keys(stored.decisions[0].scores).length === 16, "Snapshot umfasst Ziele und Kriterien");

  await second.go("#/kriterien");
  const finWeight = second.doc.querySelector('input[data-weight="ST-Z-FIN-03-1"]');
  finWeight.value = "100";
  finWeight.dispatchEvent(new second.window.Event("change", { bubbles: true }));
  await wait(50);
  await second.go("#/bewertung/PR-2026-01");
  ok(second.text("#eval-summary").includes("Bewertungsgrundlage"), "Gewichtsänderung markiert den entschiedenen Stand als abweichend");

  /* Dritter Durchlauf: Datenspeicherung über Neuladen. */
  const dom3 = makeDom(dom2.window.localStorage.getItem("smw-fi-html-v1"));
  const third = helpers(dom3.window);
  await third.go("#/bewertung/PR-2026-01");
  ok(third.text("#eval-summary .badge").includes("Entschieden"), "Entscheid überlebt Neuladen");

  /* Vierter Durchlauf: Gewichtungssumme ≠ 100 % blockiert den Entscheid. */
  const dom4 = makeDom();
  const fourth = helpers(dom4.window);
  await fourth.go("#/dashboard");
  const portfolioBefore = Number(
    (fourth.text(".dashboard-note").match(/(\d+) Projektbewertung/) || [])[1],
  );
  await fourth.go("#/kriterien");
  for (const criterionId of ["ST-Z-FIN-01-1", "ST-Z-FIN-01-2", "ST-Z-FIN-01-3", "ST-Z-FIN-01-4"]) {
    const input = fourth.doc.querySelector(`input[data-weight="${criterionId}"]`);
    input.value = "20";
    input.dispatchEvent(new dom4.window.Event("change", { bubbles: true }));
    await wait(30);
  }
  ok(fourth.text(".callout strong").includes("Gewichtungssumme"), "Kriterienseite warnt vor ungültigen Gewichten");

  await fourth.go("#/ziel/ST-Z-FIN-01");
  ok(fourth.text(".detail-meta").includes("Gewichtung prüfen"), "Zielseite markiert ungültige Gewichtung");
  ok(fourth.text(".detail-grid .card-head .badge") === "Summe 80 %", "Zielseite zeigt die tatsächliche Summe");
  ok(fourth.text(".score-panel .score-big").startsWith("–"), "Zielseite zeigt keinen ungültigen Durchschnitt");
  ok(fourth.text(".inline-warning").includes("nicht in die Auswertung"), "Zielseite erklärt den Ausschluss");

  await fourth.go("#/ziele");
  const invalidGoalCard = [...fourth.doc.querySelectorAll(".goal-card")].find(
    (card) => card.getAttribute("href") === "#/ziel/ST-Z-FIN-01",
  );
  ok(invalidGoalCard && invalidGoalCard.textContent.includes("Gewichtung prüfen"), "Zielkarte markiert ungültige Gewichtung");
  ok(invalidGoalCard && !invalidGoalCard.textContent.includes("Ø "), "Zielkarte zeigt keinen ungültigen Ø-Wert");
  ok(fourth.text(".callout strong").includes("Gewichtungssumme"), "Ziele-Seite warnt vor ungültigen Gewichten");

  await fourth.go("#/projekte");
  const invalidProjectRow = [...fourth.doc.querySelectorAll(".table tbody tr")].find((row) =>
    row.textContent.includes("Instrumentenfonds"),
  );
  ok(
    invalidProjectRow &&
      invalidProjectRow.querySelector(".evaluation-cell").textContent.trim() === "Gewichtung prüfen",
    "Projektliste zeigt keinen ungültigen Score",
  );

  await fourth.go("#/dashboard");
  const portfolioAfter = Number(
    (fourth.text(".dashboard-note").match(/(\d+) Projektbewertung/) || [])[1],
  );
  ok(
    Number.isFinite(portfolioBefore) &&
      Number.isFinite(portfolioAfter) &&
      portfolioAfter < portfolioBefore,
    "ausgesetzte Bewertung zählt nicht ins Portfolio",
  );

  await fourth.go("#/bewertung");
  const invalidPicker = [...fourth.doc.querySelectorAll(".picker-row")].find((row) =>
    row.textContent.includes("Instrumentenfonds"),
  );
  ok(
    invalidPicker &&
      invalidPicker.querySelector(".picker-eval").textContent.trim() === "Gewichtung prüfen",
    "Projektauswahl zeigt keinen ungültigen Score",
  );

  await fourth.go("#/bewertung/PR-2026-11");
  ok(fourth.text("#eval-summary").includes("nicht mit 100 %"), "ungültige Gewichtung wird gewarnt");
  ok(fourth.text("#eval-summary .eval-total strong") === "–", "ungültige Gewichtung setzt den Gesamtscore aus");
  ok(!fourth.doc.querySelector("#eval-summary .eval-tendency .badge"), "keine Tendenz bei ungültiger Gewichtung");
  ok(fourth.text("#eval-summary .eval-note").includes("ausgesetzt"), "Auswertung erklärt die Aussetzung");
  ok(fourth.doc.querySelector('[data-action="open-decision"]').disabled, "Entscheid bei ungültiger Gewichtung blockiert");
  const invalidBlock = [...fourth.doc.querySelectorAll(".criterion-block")].find((block) => block.textContent.includes("Gewichtung ungültig"));
  ok(Boolean(invalidBlock), "ungültiger Kriterienblock ist markiert");
  if (invalidBlock) {
    const invalidScore = invalidBlock.querySelector(".criterion-score");
    const invalidRating = invalidBlock.querySelector("input[data-score]");
    invalidRating.checked = true;
    invalidRating.dispatchEvent(new dom4.window.Event("change", { bubbles: true }));
    await wait(50);
    ok(invalidScore.textContent.trim() === "–", "ungültiger Zielscore bleibt nach Bewertung leer");
  }
  ok(fourth.doc.querySelectorAll(".stepper-hint")[4].textContent === "Summe ≠ 100 %", "Stepper meldet ungültige Gewichtung");
  fourth.doc.querySelector('[data-action="open-decision"]').click();
  await wait(30);
  ok(!fourth.doc.getElementById("decision-dialog").hasAttribute("open"), "Dialog öffnet bei ungültiger Gewichtung nicht");

  await fourth.go("#/kriterien");
  const fixedWeights = ["ST-Z-FIN-01-1", "ST-Z-FIN-01-2", "ST-Z-FIN-01-3", "ST-Z-FIN-01-4"];
  const fixedValues = ["30", "30", "20", "20"];
  for (let index = 0; index < fixedWeights.length; index += 1) {
    const input = fourth.doc.querySelector(`input[data-weight="${fixedWeights[index]}"]`);
    input.value = fixedValues[index];
    input.dispatchEvent(new dom4.window.Event("change", { bubbles: true }));
    await wait(30);
  }
  await fourth.go("#/ziel/ST-Z-FIN-01");
  ok(fourth.text(".detail-grid .card-head .badge") === "Summe 100 %", "Zielseite nach Korrektur wieder gültig");

  await fourth.go("#/bewertung/PR-2026-11");
  ok(!fourth.doc.querySelector('[data-action="open-decision"]').disabled, "Entscheid nach Korrektur wieder möglich");
  ok(fourth.text("#eval-summary").includes("teilweise offen"), "offene Gewichte bleiben als provisorisch markiert");

  /* Fünfter Durchlauf: blockierter Speicher wird sichtbar gemeldet. */
  const dom5 = makeDom();
  const fifth = helpers(dom5.window);
  Object.defineProperty(dom5.window, "localStorage", {
    configurable: true,
    get() {
      throw new Error("storage blocked");
    },
  });
  await fifth.go("#/bewertung/PR-2026-01");
  const fifthRadio = fifth.doc.querySelector('input[data-criterion="ST-Z-KUL-01-1"][value="2"]');
  fifthRadio.checked = true;
  fifthRadio.dispatchEvent(new dom5.window.Event("change", { bubbles: true }));
  await wait(40);
  ok(fifth.text(".last-saved").includes("Speicher nicht verfügbar"), "blockierter Speicher wird im Evaluator gemeldet");
  await fifth.go("#/ziele");
  ok(fifth.text(".storage-warning").includes("Lokales Speichern"), "Warnbanner erscheint nach Speicherfehler");

  /* Sechster Durchlauf: gleicher Score trotz anderer Gewichte wird erkannt. */
  const dom6 = makeDom();
  const sixth = helpers(dom6.window);
  await sixth.go("#/kriterien");
  const musWeight2 = sixth.doc.querySelector('input[data-weight="ST-Z-MUS-01-2"]');
  musWeight2.value = "20";
  musWeight2.dispatchEvent(new dom6.window.Event("change", { bubbles: true }));
  await wait(30);
  const musWeight3 = sixth.doc.querySelector('input[data-weight="ST-Z-MUS-01-3"]');
  musWeight3.value = "25";
  musWeight3.dispatchEvent(new dom6.window.Event("change", { bubbles: true }));
  await wait(30);
  await sixth.go("#/bewertung/PR-2026-06");
  ok(sixth.text("#eval-summary").includes("Bewertungsgrundlage"), "Gleicher Score, andere Gewichte wird als Abweichung erkannt");
  ok(sixth.text("#eval-summary").includes("3.9"), "Score bleibt trotz Gewichtstausch 3.9");
  await sixth.go("#/entscheide");
  const sixthDecisionCard = [...sixth.doc.querySelectorAll(".decision-card")].find((card) =>
    card.textContent.includes("Jahreskonzert 2027"),
  );
  ok(sixthDecisionCard && sixthDecisionCard.textContent.includes("Bewertung abweichend"), "Archiv markiert abweichende Bewertung");

  /* Siebter Durchlauf: vollständige Gewichtung, Copy und Fokuserhalt. */
  const dom7 = makeDom();
  const seventh = helpers(dom7.window);
  await seventh.go("#/kriterien");
  let guard = 0;
  while (guard < 70) {
    const empty = [...seventh.doc.querySelectorAll("input[data-weight]")].find((input) => input.value === "");
    if (!empty) break;
    empty.value = "20";
    empty.dispatchEvent(new dom7.window.Event("change", { bubbles: true }));
    await wait(20);
    guard += 1;
  }
  ok(seventh.count("input[data-weight]") === 64, "Gewichtsfelder bleiben vollständig");
  ok(seventh.text("#open-weights-callout strong").includes("Alle 64"), "vollständige Gewichtung wird ausgewiesen");
  ok(!seventh.text("#open-weights-callout").includes("Review-Fassung"), "Review-Hinweis nur bei offenen Gewichten");
  ok(seventh.doc.querySelector(".tabs").getAttribute("role") === "group", "Filter sind eine Button-Gruppe");
  ok(seventh.doc.querySelector(".tab").hasAttribute("aria-pressed"), "Filter melden ihren Zustand");
  await seventh.go("#/dokumente");
  ok(seventh.text(".review-findings article").includes("waren offen"), "Review-Befund ist als Ausgangslage formuliert");
  ok(seventh.text(".review-foot .text-link").includes("Gewichtung bearbeiten"), "Review-CTA verweist auf die Gewichtung");
  await seventh.go("#/kriterien");
  seventh.doc.querySelector('[data-action="toggle-menu"]').click();
  await wait(30);
  ok(seventh.doc.activeElement === seventh.doc.querySelector(".sidebar-close"), "geöffnetes Menü fokussiert den Schliessen-Knopf");
  seventh.doc.dispatchEvent(new dom7.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await wait(30);
  ok(seventh.doc.activeElement === seventh.doc.querySelector('[data-action="toggle-menu"]'), "Escape gibt den Fokus an den Menüknopf zurück");
  const focusInput = seventh.doc.querySelector('input[data-weight="ST-Z-FIN-02-1"]');
  focusInput.focus();
  focusInput.value = "15";
  focusInput.dispatchEvent(new dom7.window.Event("change", { bubbles: true }));
  await wait(40);
  ok(seventh.doc.activeElement && seventh.doc.activeElement.getAttribute("data-weight") === "ST-Z-FIN-02-1", "Fokus bleibt nach Gewichtsänderung im Feld");

  /* Achter Durchlauf: versionierter Export/Import. */
  const dom8 = makeDom();
  const eighth = helpers(dom8.window);
  await eighth.go("#/dashboard");
  eighth.doc.querySelector('[data-action="open-data"]').click();
  await wait(30);
  ok(eighth.doc.getElementById("data-dialog").hasAttribute("open"), "Daten-Dialog öffnet sich");
  ok(Boolean(eighth.doc.querySelector('[data-action="export-data"]')), "Export-Aktion vorhanden");
  ok(Boolean(eighth.doc.getElementById("data-import")), "Import-Feld vorhanden");

  const backup = dom8.window.createBackup();
  ok(backup.format === "smw-fi-backup" && backup.version === 1, "Sicherung ist format- und versionsmarkiert");
  ok(backup.appVersion === "1.1", "Sicherung enthält die App-Version");
  ok(Boolean(backup.state.assessments["PR-2026-01"]) && backup.state.decisions.length === 4, "Sicherung enthält Bewertungen und Entscheide");

  const roundtrip = dom8.window.parseBackup(dom8.window.backupJson());
  ok(roundtrip.ok && roundtrip.state.decisions.length === 4, "Export lässt sich verlustfrei einlesen");
  ok(!dom8.window.parseBackup("kein json").ok, "Ungültiges JSON wird abgelehnt");
  ok(!dom8.window.parseBackup(JSON.stringify({ ...backup, format: "anderes-format" })).ok, "Fremdes Dateiformat wird abgelehnt");
  ok(!dom8.window.parseBackup(JSON.stringify({ format: "smw-fi-backup", version: 2, state: backup.state })).ok, "Neuere Sicherungsversion wird abgelehnt");
  const damaged = JSON.parse(JSON.stringify(backup));
  damaged.state.assessments = null;
  ok(!dom8.window.parseBackup(JSON.stringify(damaged)).ok, "Beschädigter Datenstand wird abgelehnt");

  const invalidDate = JSON.parse(JSON.stringify(backup));
  invalidDate.state.decisions[0].date = "not-a-date";
  ok(!dom8.window.parseBackup(JSON.stringify(invalidDate)).ok, "Ungültiges Datum wird abgelehnt");
  const invalidScore = JSON.parse(JSON.stringify(backup));
  invalidScore.state.assessments["PR-2026-01"].scores["ST-Z-KUL-01-1"] = 9;
  ok(!dom8.window.parseBackup(JSON.stringify(invalidScore)).ok, "Score ausserhalb 0–5 wird abgelehnt");
  const invalidWeight = JSON.parse(JSON.stringify(backup));
  invalidWeight.state.weights["ST-Z-KUL-01-1"] = 999;
  ok(!dom8.window.parseBackup(JSON.stringify(invalidWeight)).ok, "Gewicht ausserhalb 0–100 wird abgelehnt");
  const invalidStatus = JSON.parse(JSON.stringify(backup));
  invalidStatus.state.assessments["PR-2026-01"].status = "<img src=x>";
  ok(!dom8.window.parseBackup(JSON.stringify(invalidStatus)).ok, "Unbekannter Status wird abgelehnt");
  const invalidTendency = JSON.parse(JSON.stringify(backup));
  invalidTendency.state.decisions[0].tendency = "Hack";
  ok(!dom8.window.parseBackup(JSON.stringify(invalidTendency)).ok, "Unbekannte Tendenz wird abgelehnt");
  const unknownProject = JSON.parse(JSON.stringify(backup));
  unknownProject.state.decisions[0].projectId = "PR-9999-99";
  ok(!dom8.window.parseBackup(JSON.stringify(unknownProject)).ok, "Unbekanntes Projekt wird abgelehnt");
  const inheritedGoal = JSON.parse(JSON.stringify(backup));
  inheritedGoal.state.decisions[0].goals[0] = "constructor";
  ok(!dom8.window.parseBackup(JSON.stringify(inheritedGoal)).ok, "Geerbter Zielschlüssel wird abgelehnt");
  const inheritedProject = JSON.parse(JSON.stringify(backup));
  inheritedProject.state.assessments["PR-2026-01"].projectId = "constructor";
  ok(!dom8.window.parseBackup(JSON.stringify(inheritedProject)).ok, "Geerbter Projektschlüssel wird abgelehnt");
  const inheritedAssessmentGoal = JSON.parse(JSON.stringify(backup));
  inheritedAssessmentGoal.state.assessments["PR-2026-01"].goals[0] = "constructor";
  ok(!dom8.window.parseBackup(JSON.stringify(inheritedAssessmentGoal)).ok, "Geerbter Zielschlüssel in Bewertungen wird abgelehnt");
  const extraAssessment = JSON.parse(JSON.stringify(backup));
  extraAssessment.state.assessments.EVIL = JSON.parse(JSON.stringify(extraAssessment.state.assessments["PR-2026-01"]));
  ok(!dom8.window.parseBackup(JSON.stringify(extraAssessment)).ok, "Bewertung unter unbekanntem Projektschlüssel wird abgelehnt");
  const mismatchedAssessment = JSON.parse(JSON.stringify(backup));
  mismatchedAssessment.state.assessments["PR-2026-02"] = JSON.parse(JSON.stringify(mismatchedAssessment.state.assessments["PR-2026-01"]));
  ok(!dom8.window.parseBackup(JSON.stringify(mismatchedAssessment)).ok, "Bewertung mit fremdem Projektschlüssel wird abgelehnt");

  await eighth.go("#/bewertung/constructor");
  ok(eighth.text("#view").includes("Projektbewertung"), "Unbekanntes Projekt in der Route wird abgefangen");
  await eighth.go("#/ziel/constructor");
  ok(eighth.text("#view").includes("Ziel nicht gefunden"), "Unbekanntes Ziel in der Route wird abgefangen");

  const storedBad = JSON.parse(JSON.stringify(backup.state));
  storedBad.decisions[0].date = "not-a-date";
  const domBadState = makeDom(JSON.stringify(storedBad));
  const badStateHelpers = helpers(domBadState.window);
  await badStateHelpers.go("#/entscheide");
  ok(badStateHelpers.count(".decision-card") === 4, "Ungültiger Speicherstand wird verworfen");
  ok(badStateHelpers.text("#view").includes("Gespeicherter Stand nicht geladen"), "Ungültiger Speicherstand wird gemeldet");

  const imported = JSON.parse(JSON.stringify(backup));
  imported.state.assessments["PR-2026-01"].status = "Entschieden";
  imported.state.decisions[0].projectTitle = '<img src=x onerror="window.__importedXss=1">';
  imported.state.decisions[0].by = '<img src=x2 onerror="window.__importedXss=2">';
  dom8.window.confirm = () => false;
  const beforeCancel = dom8.window.localStorage.getItem("smw-fi-html-v1");
  const cancelled = dom8.window.importBackup(JSON.stringify(imported));
  ok(!cancelled.ok && dom8.window.localStorage.getItem("smw-fi-html-v1") === beforeCancel, "Import lässt sich abbrechen");
  dom8.window.confirm = () => true;
  const getElementById = dom8.window.document.getElementById;
  dom8.window.document.getElementById = () => {
    throw new Error("Testfehler beim Rendern");
  };
  const failedImport = dom8.window.importBackup(JSON.stringify(imported));
  dom8.window.document.getElementById = getElementById;
  ok(!failedImport.ok, "Fehler beim Rendern wird abgefangen");
  const afterFailure = JSON.parse(dom8.window.localStorage.getItem("smw-fi-html-v1"));
  ok(afterFailure && afterFailure.decisions.every((decision) => !decision.projectTitle.includes("<img")), "Fehler beim Rendern rollt den Stand zurück");

  const importResult = dom8.window.importBackup(JSON.stringify(imported));
  ok(importResult.ok, "Gültige Sicherung wird importiert");
  ok(eighth.text(".success-banner").includes("Daten importiert"), "Import wird sichtbar bestätigt");
  const importedStored = JSON.parse(dom8.window.localStorage.getItem("smw-fi-html-v1"));
  ok(importedStored.assessments["PR-2026-01"].status === "Entschieden", "Import ersetzt und speichert den Stand");
  await eighth.go("#/entscheide");
  const injectedCard = [...eighth.doc.querySelectorAll(".decision-card")].find((card) => card.textContent.includes("<img src=x"));
  ok(Boolean(injectedCard) && !injectedCard.querySelector("img"), "Importierte Felder werden escaped");

  if (errors.length > 0) {
    console.error("\nSeitenfehler:");
    errors.forEach((error) => console.error(" - " + error));
    failures += errors.length;
  }

  console.log("\n" + (failures === 0 ? "ALLE PRÜFUNGEN BESTANDEN" : failures + " PRÜFUNG(EN) FEHLGESCHLAGEN"));
  process.exit(failures === 0 ? 0 : 1);
})().catch((error) => {
  console.error("Testabbruch:", error);
  process.exit(1);
});
