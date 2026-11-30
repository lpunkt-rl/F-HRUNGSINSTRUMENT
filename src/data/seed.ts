import type {
  Assessment,
  Contact,
  Decision,
  DocumentItem,
  Goal,
  OrgUnit,
  Project,
} from "../types";
import { goals } from "./instrument";
import { evaluate } from "../lib/scoring";

export const projects: Project[] = [
  {
    id: "PR-2026-01",
    title: "Neue Sommeruniform",
    category: "Beschaffung",
    status: "In Prüfung",
    milestone: "Bewertung abschliessen",
    deadline: "2026-12-15",
    owner: "Vorstand",
    budget: 18000,
    year: 2026,
    description:
      "Beschaffung neuer Sommeruniformen inkl. Zubehör für alle Aktivmitglieder. Die bestehenden Uniformen sind rund zwanzig Jahre alt und entsprechen nicht mehr dem einheitlichen Auftritt.",
    image: "/images/sommeruniform.jpg",
  },
  {
    id: "PR-2026-02",
    title: "Musikreise Wien",
    category: "Reise",
    status: "Idee",
    milestone: "Konzept erstellen",
    deadline: "2027-01-15",
    owner: "Vorstand",
    budget: 12500,
    year: 2027,
    description:
      "Viertägige Konzertreise nach Wien mit Auftritt im Rahmen eines internationalen Blasmusikfestivals. Die Reise soll Gemeinschaft und Aussenwirkung zugleich stärken.",
  },
  {
    id: "PR-2026-03",
    title: "Konzertprojekt 2027",
    category: "Veranstaltung",
    status: "Bewilligt",
    milestone: "Planung starten",
    deadline: "2026-12-20",
    owner: "MuKo",
    budget: 24000,
    year: 2027,
    description:
      "Jahreskonzert 2027 mit einem anspruchsvollen Programm und einer Zusammenarbeit mit der Musikschule Winterthur. Ziel ist ein musikalisches Highlight mit breiter Publikumswirkung.",
  },
  {
    id: "PR-2026-04",
    title: "Sponsoringkonzept",
    category: "Organisation",
    status: "In Prüfung",
    milestone: "Entwurf besprechen",
    deadline: "2026-12-18",
    owner: "Vorstand",
    budget: 4000,
    year: 2026,
    description:
      "Systematisches Sponsoringkonzept mit Leistungskatalog, Zielgruppen und einem Plan für die Pflege bestehender Gönnerbeziehungen.",
  },
  {
    id: "PR-2026-05",
    title: "Grist Einführung",
    category: "IT/Organisation",
    status: "Bewilligt",
    milestone: "Umsetzung starten",
    deadline: "2027-01-20",
    owner: "Vorstand",
    budget: 2400,
    year: 2027,
    description:
      "Einführung einer gemeinsamen Datenbasis für Projekte, Termine und Aufgaben. Ersetzt verstreute Tabellen und erleichtert die Nachvollziehbarkeit von Entscheiden.",
  },
  {
    id: "PR-2026-06",
    title: "Jahreskonzert 2027",
    category: "Veranstaltung",
    status: "In Umsetzung",
    milestone: "Probenplan kommunizieren",
    deadline: "2026-12-10",
    owner: "MuKo",
    budget: 32000,
    year: 2027,
    description:
      "Das Jahreskonzert im Stadthaus Winterthur mit sinfonischer Blasmusik und einem Gastensemble. Die Planung der Proben und der Saaltechnik läuft.",
  },
  {
    id: "PR-2026-07",
    title: "Open-Air Stadtgarten",
    category: "Veranstaltung",
    status: "In Umsetzung",
    milestone: "Bewilligung einholen",
    deadline: "2027-02-12",
    owner: "MuKo",
    budget: 15000,
    year: 2027,
    description:
      "Sommerliches Open-Air im Stadtgarten Winterthur mit kurzem, zugänglichem Programm und einem Angebot für Familien.",
  },
  {
    id: "PR-2025-08",
    title: "Uniformenarchiv digitalisieren",
    category: "Dokumentation",
    status: "Abgeschlossen",
    milestone: "Abgeschlossen",
    deadline: null,
    owner: "Vorstand",
    budget: 3500,
    year: 2025,
    description:
      "Inventarisierung und fotografische Dokumentation aller historischen Uniformteile und Abzeichen der Stadtmusik.",
  },
  {
    id: "PR-2026-09",
    title: "Vereinsapp",
    category: "IT/Organisation",
    status: "Idee",
    milestone: "Anforderungen sammeln",
    deadline: "2027-02-28",
    owner: "Vorstand",
    budget: 6000,
    year: 2027,
    description:
      "Geprüft wird eine schlanke App für Anwesenheiten, Noten und Mitteilungen. Der Nutzen soll vor einer Investition sorgfältig abgewogen werden.",
  },
  {
    id: "PR-2026-10",
    title: "Sponsorenlauf",
    category: "Fundraising",
    status: "In Prüfung",
    milestone: "Bewertung abschliessen",
    deadline: "2027-01-15",
    owner: "Vorstand",
    budget: 5000,
    year: 2027,
    description:
      "Öffentlicher Sponsorenlauf mit Musikstationen in der Altstadt. Der Anlass soll neue Einnahmen erschliessen und die Sichtbarkeit erhöhen.",
  },
  {
    id: "PR-2026-11",
    title: "Instrumentenfonds",
    category: "Finanzen",
    status: "Bewilligt",
    milestone: "Reglement ausarbeiten",
    deadline: "2027-01-31",
    owner: "Vorstand",
    budget: 20000,
    year: 2027,
    description:
      "Aufbau eines zweckgebundenen Fonds für Reparaturen und Ersatzbeschaffungen von Instrumenten. Der Fonds soll die Abhängigkeit von einzelnen Gönnern reduzieren.",
  },
  {
    id: "PR-2026-12",
    title: "Mentoring-Programm",
    category: "Ausbildung",
    status: "In Prüfung",
    milestone: "Bewertung abschliessen",
    deadline: "2027-01-22",
    owner: "MuKo",
    budget: 3000,
    year: 2027,
    description:
      "Erfahrene Mitglieder begleiten neue Musikerinnen und Musiker während des ersten Jahres. Das Programm stärkt Integration und Wissenstransfer.",
  },
  {
    id: "PR-2026-13",
    title: "Nachwuchskampagne",
    category: "Nachwuchs",
    status: "Idee",
    milestone: "Grobkonzept erstellen",
    deadline: "2027-02-15",
    owner: "MuKo",
    budget: 8000,
    year: 2027,
    description:
      "Kampagne an Winterthurer Schulen mit Schnuppertagen und einem Instrumentenparcours, um den Nachwuchs langfristig zu sichern.",
  },
  {
    id: "PR-2026-14",
    title: "Marschmusik-Workshop",
    category: "Ausbildung",
    status: "Bewilligt",
    milestone: "Termin fixieren",
    deadline: "2027-02-05",
    owner: "MuKo",
    budget: 2500,
    year: 2027,
    description:
      "Eintägiger Workshop mit einer Gastdozentin zu Marschmusik, Schwenktechnik und Bühnenpräsenz.",
  },
];

export const nextStepProjectIds = [
  "PR-2026-01",
  "PR-2026-03",
  "PR-2026-04",
  "PR-2026-05",
];

export const featuredProjectId = "PR-2026-01";

function scoresFor(goalId: string, values: number[]): Record<string, number> {
  const goal: Goal | undefined = goals.find((item) => item.id === goalId);
  if (!goal) throw new Error(`Unbekanntes Ziel: ${goalId}`);

  const scores: Record<string, number> = {};
  goal.criteria.forEach((criterion, index) => {
    const value = values[index];
    if (typeof value === "number") scores[criterion.id] = value;
  });
  return scores;
}

function makeAssessment(
  projectId: string,
  entries: Array<[string, number[]]>,
  status: Assessment["status"],
  updatedAt: string,
  notes: Record<string, string> = {},
): Assessment {
  return {
    projectId,
    goalIds: entries.map(([goalId]) => goalId),
    scores: entries.reduce<Record<string, number>>(
      (all, [goalId, values]) => ({ ...all, ...scoresFor(goalId, values) }),
      {},
    ),
    notes,
    status,
    updatedAt,
  };
}

export const seedAssessments: Record<string, Assessment> = {
  "PR-2026-01": makeAssessment(
    "PR-2026-01",
    [
      ["ST-Z-KUL-01", [5, 4, 4, 4]],
      ["ST-Z-KUL-04", [5, 4, 4, 3]],
      ["ST-Z-SOZ-01", [4, 4, 3, 3]],
      ["ST-Z-FIN-03", [2, 4, 4, 3]],
    ],
    "Entwurf",
    "2026-11-26T16:10:00+01:00",
    {
      "ST-Z-KUL-01-3":
        "Einheitliches Rot bleibt Leitfarbe; Namensschild und Emblem werden neu umgesetzt.",
      "ST-Z-FIN-03-1":
        "Anschaffung über drei Jahre gestaffelt; Restwert nach fünf Jahren rund 40 %.",
    },
  ),
  "PR-2026-03": makeAssessment(
    "PR-2026-03",
    [
      ["ST-Z-MUS-01", [5, 4, 4, 5]],
      ["ST-Z-MUS-04", [4, 5, 4, 5]],
      ["ST-Z-KUL-02", [4, 4, 4, 4]],
    ],
    "Entwurf",
    "2026-11-21T09:35:00+01:00",
  ),
  "PR-2026-04": makeAssessment(
    "PR-2026-04",
    [
      ["ST-Z-FIN-02", [4, 3, 4, 3]],
      ["ST-Z-KUL-03", [4, 3, 4, 3]],
      ["ST-Z-KUL-04", [4, 3, 4, 3]],
    ],
    "Entwurf",
    "2026-11-18T18:05:00+01:00",
  ),
  "PR-2026-05": makeAssessment(
    "PR-2026-05",
    [
      ["ST-Z-SOZ-03", [4, 4, 5, 4]],
      ["ST-Z-SOZ-04", [4, 4, 4, 4]],
      ["ST-Z-FIN-03", [3, 3, 4, 4]],
    ],
    "Entschieden",
    "2026-11-12T19:20:00+01:00",
  ),
  "PR-2026-06": makeAssessment(
    "PR-2026-06",
    [
      ["ST-Z-MUS-01", [5, 4, 4, 4]],
      ["ST-Z-MUS-04", [4, 4, 4, 5]],
      ["ST-Z-KUL-02", [3, 4, 3, 4]],
    ],
    "Entschieden",
    "2026-11-05T20:00:00+01:00",
  ),
  "PR-2026-07": makeAssessment(
    "PR-2026-07",
    [
      ["ST-Z-KUL-02", [5, 4, 5, 4]],
      ["ST-Z-KUL-04", [4, 3, 4, 4]],
      ["ST-Z-SOZ-01", [4, 4, 4, 4]],
    ],
    "Entwurf",
    "2026-11-24T11:45:00+01:00",
  ),
  "PR-2025-08": makeAssessment(
    "PR-2025-08",
    [
      ["ST-Z-KUL-01", [4, 5, 4, 3]],
      ["ST-Z-SOZ-03", [3, 3, 4, 4]],
    ],
    "Entschieden",
    "2026-03-18T17:30:00+01:00",
  ),
  "PR-2026-10": makeAssessment(
    "PR-2026-10",
    [
      ["ST-Z-KUL-03", [4, 4, 3, 3]],
      ["ST-Z-FIN-02", [3, 4, 3, 3]],
    ],
    "Entwurf",
    "2026-11-27T08:25:00+01:00",
  ),
  "PR-2026-11": makeAssessment(
    "PR-2026-11",
    [
      ["ST-Z-FIN-01", [4, 5, 4, 4]],
      ["ST-Z-FIN-02", [4, 4, 5, 3]],
      ["ST-Z-MUS-02", [4, 4, 3, 4]],
    ],
    "Entschieden",
    "2026-05-06T18:40:00+02:00",
  ),
  "PR-2026-12": makeAssessment(
    "PR-2026-12",
    [
      ["ST-Z-MUS-02", [4, 4, 4, 3]],
      ["ST-Z-SOZ-02", [4, 3, 4, 3]],
    ],
    "Entwurf",
    "2026-11-19T07:55:00+01:00",
  ),
};

function makeDecision(
  id: string,
  projectId: string,
  date: string,
  rationale: string,
): Decision {
  const assessment = seedAssessments[projectId];
  const selected = goals.filter((goal) => assessment.goalIds.includes(goal.id));
  const evaluation = evaluate(selected, assessment.scores);
  const project = projects.find((item) => item.id === projectId);
  if (!project) throw new Error(`Unbekanntes Projekt: ${projectId}`);

  const pillarScores = Object.fromEntries(
    Object.entries(evaluation.pillars).filter(
      (entry): entry is [keyof typeof evaluation.pillars, number] =>
        entry[1] !== null,
    ),
  );

  return {
    id,
    projectId,
    projectTitle: project.title,
    date,
    score: evaluation.total ?? 0,
    pillarScores,
    tendency: evaluation.tendency ?? "Überarbeiten",
    rationale,
    decidedBy: "Vorstand",
  };
}

export const seedDecisions: Decision[] = [
  makeDecision(
    "ENT-2026-001",
    "PR-2025-08",
    "2026-03-18",
    "Das digitalisierte Uniformenarchiv sichert Identität und Vereinsvermögen. Die Massnahme ist abgeschlossen und wird nicht weitergeführt.",
  ),
  makeDecision(
    "ENT-2026-002",
    "PR-2026-11",
    "2026-05-06",
    "Der Instrumentenfonds stärkt die langfristige Handlungsfähigkeit und reduziert die Abhängigkeit von einzelnen Gönnern. Die Auflagen zur Reservehaltung sind eingehalten.",
  ),
  makeDecision(
    "ENT-2026-003",
    "PR-2026-06",
    "2026-11-05",
    "Das Jahreskonzert 2027 ist musikalisch und kulturell stark abgestützt. Budget und Reserven tragen das Risiko.",
  ),
  makeDecision(
    "ENT-2026-004",
    "PR-2026-05",
    "2026-11-12",
    "Die Einführung schafft Transparenz bei Aufgaben und Sitzungen. Die Kosten von rund CHF 2'400 sind tragbar; der Nutzen für die Vereinsführung überwiegt.",
  ),
].sort((a, b) => b.date.localeCompare(a.date));

// Demo-Kontakte: Adressen ausschliesslich @example.org (siehe check-privacy.py).
export const contacts: Contact[] = [
  {
    id: "praesidium",
    role: "Präsidium",
    unit: "Vorstand",
    responsibilities: [
      "Gesamtstrategie und Leitbild",
      "Vertretung nach aussen",
      "Kontakt zu Behörden und Partnern",
    ],
    email: "praesidium@example.org",
    goalIds: ["ST-Z-KUL-02", "ST-Z-KUL-04"],
  },
  {
    id: "vize",
    role: "Vize-Präsidium",
    unit: "Vorstand",
    responsibilities: [
      "Stellvertretung des Präsidiums",
      "Projektportfolio und Traktanden",
      "Sponsoring und Gönnerpflege",
    ],
    email: "vize@example.org",
    goalIds: ["ST-Z-KUL-03", "ST-Z-FIN-02"],
  },
  {
    id: "finanzen",
    role: "Finanzen",
    unit: "Vorstand",
    responsibilities: [
      "Budget und Jahresrechnung",
      "Reserven und Liquiditätsplanung",
      "Finanzielle Beurteilung von Projekten",
    ],
    email: "finanzen@example.org",
    goalIds: ["ST-Z-FIN-01", "ST-Z-FIN-03"],
  },
  {
    id: "aktuariat",
    role: "Aktuariat",
    unit: "Vorstand",
    responsibilities: [
      "Protokolle und Dokumentation",
      "Entscheidarchiv und Datenpflege",
      "Traktanden und Sitzungsorganisation",
    ],
    email: "aktuariat@example.org",
    goalIds: ["ST-Z-SOZ-03", "ST-Z-FIN-04"],
  },
  {
    id: "veranstaltungen",
    role: "Beisitz Veranstaltungen",
    unit: "Vorstand",
    responsibilities: [
      "Konzerte und Anlässe",
      "Logistik und Infrastruktur",
      "Zusammenarbeit mit der Stadt",
    ],
    email: "veranstaltungen@example.org",
    goalIds: ["ST-Z-KUL-02", "ST-Z-MUS-04"],
  },
  {
    id: "nachwuchs",
    role: "Beisitz Nachwuchs",
    unit: "Vorstand",
    responsibilities: [
      "Nachwuchsförderung",
      "Kontakt zu Musikschulen",
      "Jugendformationen",
    ],
    email: "nachwuchs@example.org",
    goalIds: ["ST-Z-MUS-03", "ST-Z-SOZ-01"],
  },
  {
    id: "muko",
    role: "Musikkommission",
    unit: "MuKo",
    responsibilities: [
      "Repertoire und Programmgestaltung",
      "Musikalische Qualität",
      "Förderung der Mitglieder",
    ],
    email: "muko@example.org",
    goalIds: ["ST-Z-MUS-01", "ST-Z-MUS-02"],
  },
  {
    id: "material",
    role: "Material und Uniformen",
    unit: "Ressort",
    responsibilities: [
      "Instrumente und Inventar",
      "Uniformen und Tenue",
      "Werterhalt und Unterhalt",
    ],
    email: "material@example.org",
    goalIds: ["ST-Z-FIN-03", "ST-Z-KUL-01"],
  },
  {
    id: "kommunikation",
    role: "Kommunikation",
    unit: "Ressort",
    responsibilities: [
      "Website und Social Media",
      "Medienarbeit",
      "Einheitlicher Aussenauftritt",
    ],
    email: "kommunikation@example.org",
    goalIds: ["ST-Z-KUL-04", "ST-Z-SOZ-04"],
  },
  {
    id: "sponsoring",
    role: "Sponsoring und Gönner",
    unit: "Ressort",
    responsibilities: [
      "Finanzierung und Partnerschaften",
      "Gönnerpflege",
      "Fundraising",
    ],
    email: "sponsoring@example.org",
    goalIds: ["ST-Z-FIN-02", "ST-Z-KUL-03"],
  },
];

export const orgUnits: OrgUnit[] = [
  {
    id: "vorstand",
    name: "Vorstand",
    lead: "Präsidium",
    members: 6,
    mandate:
      "Führt den Verein strategisch und operativ, verantwortet Budget und Jahresrechnung und bereitet die Geschäfte der Mitgliederversammlung vor.",
    goalIds: [
      "ST-Z-KUL-01",
      "ST-Z-KUL-02",
      "ST-Z-KUL-03",
      "ST-Z-KUL-04",
      "ST-Z-SOZ-01",
      "ST-Z-SOZ-02",
      "ST-Z-SOZ-03",
      "ST-Z-SOZ-04",
      "ST-Z-FIN-01",
      "ST-Z-FIN-02",
      "ST-Z-FIN-03",
      "ST-Z-FIN-04",
    ],
  },
  {
    id: "muko",
    name: "Musikkommission",
    lead: "Musikdirektion",
    members: 4,
    mandate:
      "Verantwortet Repertoire, Probenarbeit und die musikalische Entwicklung des Vereins. Sie beurteilt Projekte mit musikalischem Schwerpunkt.",
    goalIds: [
      "ST-Z-MUS-01",
      "ST-Z-MUS-02",
      "ST-Z-MUS-03",
      "ST-Z-MUS-04",
    ],
  },
  {
    id: "ressorts",
    name: "Ressorts",
    lead: "Ressortleitung",
    members: 4,
    mandate:
      "Material, Veranstaltungen, Kommunikation und Sponsoring setzen die Beschlüsse um und liefern die Grundlagen für die Bewertung.",
    goalIds: [
      "ST-Z-FIN-02",
      "ST-Z-FIN-03",
      "ST-Z-KUL-04",
      "ST-Z-MUS-04",
    ],
  },
];

export const documents: DocumentItem[] = [
  {
    id: "doc-leitbild-review",
    title: "Leitbild, strategische Ziele und Bewertungskriterien",
    category: "Leitbild & Strategie",
    type: "PDF",
    date: "2026-11-30",
    status: "In Review",
    owner: "Vorstand",
    note: "Arbeits- und Review-Fassung: 4 Säulen, 16 Ziele, 64 Kriterien. Grundlage des Führungsinstruments.",
    source: true,
  },
  {
    id: "doc-bewertung",
    title: "Bewertungskriterien und Gewichtung",
    category: "Leitbild & Strategie",
    type: "Arbeitspapier",
    date: "2026-11-30",
    status: "Aktuell",
    owner: "Vorstand",
    note: "Gewichtete Kriterien je Ziel, Bewertungsskala 0–5 und Berechnungslogik.",
  },
  {
    id: "doc-portfolio",
    title: "Projektportfolio 2026/2027",
    category: "Projekte",
    type: "Übersicht",
    date: "2026-11-28",
    status: "Aktuell",
    owner: "Vorstand",
    note: "14 Projekte in fünf Statusphasen, inkl. Budget und nächstem Meilenstein.",
  },
  {
    id: "doc-uniform",
    title: "Entscheidungsgrundlage Neue Sommeruniform",
    category: "Projekte",
    type: "Bewertung",
    date: "2026-11-26",
    status: "In Review",
    owner: "Vorstand",
    note: "Bewertung von vier strategischen Zielen; Entscheid noch offen.",
  },
  {
    id: "doc-statuten",
    title: "Statuten Stadtmusik Winterthur",
    category: "Reglemente",
    type: "Reglement",
    date: "2024-03-14",
    status: "Aktuell",
    owner: "Mitgliederversammlung",
    note: "Zweck, Organisation und Zuständigkeiten des Vereins.",
  },
  {
    id: "doc-finanzen",
    title: "Finanzreglement",
    category: "Reglemente",
    type: "Reglement",
    date: "2025-06-05",
    status: "Aktuell",
    owner: "Vorstand",
    note: "Kompetenzen, Reservehaltung und Beschlusswege für finanzielle Entscheide.",
  },
  {
    id: "doc-protokoll",
    title: "Protokoll Vorstandssitzung November",
    category: "Protokolle",
    type: "Protokoll",
    date: "2026-11-12",
    status: "Aktuell",
    owner: "Aktuariat",
    note: "Beschlüsse zu Grist, Jahreskonzert und Instrumentenfonds.",
  },
];

export const reviewFindings = [
  {
    title: "15 von 64 Gewichten sind offen",
    text: "Alle vier Finanzziele sind ganz oder teilweise ungewichtet. Bis zur Festlegung rechnet das Instrument mit einer provisorischen Gewichtung und kennzeichnet das Ergebnis.",
  },
  {
    title: "Zwei Kriterien waren invers formuliert",
    text: "«Auswirkungen auf Reserven und Liquidität» und «Folgekosten» hätten eine hohe Belastung als hohen Zielbeitrag gewertet. Im Instrument sind sie positiv formuliert und als angepasst markiert.",
  },
  {
    title: "Redundanzen prüfen",
    text: "Einzelne Kriterien überschneiden sich: KUL-01 «Vereinskultur stärken» mit SOZ-01 «Zusammenhalt fördern», KUL-04 «Positive Aussenwirkung» mit «Reichweite».",
  },
  {
    title: "Wirkung braucht Kennzahlen",
    text: "Das Instrument bewertet den erwarteten Beitrag, nicht die tatsächliche Wirkung. Für die Jahressteuerung fehlen Indikatoren und Zielwerte pro strategischem Ziel.",
  },
];
