import type { Criterion, Goal, Pillar, PillarId } from "../types";

export const PILLAR_ORDER: PillarId[] = ["kultur", "soziales", "finanzen", "musik"];

export const pillars: Pillar[] = [
  {
    id: "kultur",
    name: "Kultur",
    claim: "Identität und Dialog",
    summary: "Identität, Auftrag und Dialog mit der Gesellschaft.",
    text: "Die Stadtmusik Winterthur verbindet musikalische Exzellenz mit kultureller Verantwortung. Wir pflegen unsere Traditionen, fördern den offenen Austausch mit der Gesellschaft und tragen als politisch und konfessionell neutraler Verein aktiv zum kulturellen Leben in Winterthur und darüber hinaus bei.",
    purpose:
      "Stärkung der Identität der Stadtmusik sowie ihres kulturellen Auftrags und ihrer öffentlichen Wahrnehmung.",
  },
  {
    id: "soziales",
    name: "Soziales",
    claim: "Gemeinschaft und Verantwortung",
    summary: "Zusammenhalt, Engagement und eine zukunftsfähige Vereinsführung.",
    text: "Die Stadtmusik Winterthur lebt von einer starken Gemeinschaft und dem Engagement ihrer Mitglieder. Wir fördern Zusammenhalt, gegenseitige Wertschätzung und verantwortungsvolles Handeln. Durch transparente Führung und offene Kommunikation schaffen wir die Grundlagen für eine lebendige und zukunftsfähige Vereinskultur.",
    purpose:
      "Förderung einer starken, engagierten und wertschätzenden Vereinsgemeinschaft.",
  },
  {
    id: "finanzen",
    name: "Finanzen",
    claim: "Nachhaltigkeit und Transparenz",
    summary: "Tragfähige Finanzierung und verantwortungsvoller Mitteleinsatz.",
    text: "Wir sichern die langfristige finanzielle Handlungsfähigkeit des Vereins durch eine vorausschauende Planung, ein ausgewogenes Verhältnis zwischen Einnahmen und Ausgaben, eine angemessene Reservehaltung und die Pflege unterschiedlicher Finanzierungsquellen. Damit schaffen wir die Voraussetzungen für musikalische Exzellenz, eine starke Gemeinschaft und die Erfüllung unseres kulturellen Auftrags.",
    purpose:
      "Langfristige Sicherung der finanziellen Handlungsfähigkeit des Vereins.",
  },
  {
    id: "musik",
    name: "Musik",
    claim: "Exzellenz und Entwicklung",
    summary: "Qualität, Förderung der Mitglieder und Nachwuchs.",
    text: "Wir fördern die musikalische Entwicklung unserer Mitglieder und streben gemeinsam nach höchster Qualität. Durch Engagement, gezielte Förderung und anspruchsvolle Projekte entwickeln wir unser künstlerisches Niveau kontinuierlich weiter und begeistern unser Publikum. Die musikalische Ausbildung und die Förderung des Nachwuchses sind uns dabei ein besonderes Anliegen.",
    purpose:
      "Förderung der musikalischen Qualität, der Mitglieder und des Nachwuchses.",
  },
];

type RawCriterion = Omit<Criterion, "id">;
type RawGoal = Omit<Goal, "criteria"> & { criteria: RawCriterion[] };

const rawGoals: RawGoal[] = [
  {
    id: "ST-Z-KUL-01",
    pillar: "kultur",
    title: "Identität bewahren und weiterentwickeln",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik Winterthur pflegt ihre Traditionen und entwickelt diese zeitgemäss weiter.",
    criteria: [
      {
        name: "Identität stärken",
        question:
          "Stärkt die Massnahme die Identität und das Selbstverständnis der Stadtmusik Winterthur?",
        weight: 35,
      },
      {
        name: "Traditionen pflegen",
        question:
          "Unterstützt die Massnahme die Pflege oder zeitgemässe Weiterentwicklung von Traditionen?",
        weight: 25,
      },
      {
        name: "Wiedererkennbarkeit fördern",
        question:
          "Verbessert die Massnahme das einheitliche und unverwechselbare Erscheinungsbild der Stadtmusik?",
        weight: 20,
      },
      {
        name: "Vereinskultur stärken",
        question:
          "Fördert die Massnahme die gemeinsame Kultur und das Zugehörigkeitsgefühl innerhalb des Vereins?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-KUL-02",
    pillar: "kultur",
    title: "Kulturellen Auftrag aktiv wahrnehmen",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik leistet einen sichtbaren und wertvollen Beitrag zum kulturellen Leben in Winterthur.",
    criteria: [
      {
        name: "Beitrag zum kulturellen Leben",
        question:
          "Leistet die Massnahme einen Beitrag zum kulturellen Leben in Winterthur oder darüber hinaus?",
        weight: 35,
      },
      {
        name: "Öffentlichen Auftrag erfüllen",
        question:
          "Unterstützt die Massnahme die Wahrnehmung des öffentlichen und gesellschaftlichen Auftrags der Stadtmusik?",
        weight: 25,
      },
      {
        name: "Kulturelle Teilhabe fördern",
        question:
          "Ermöglicht die Massnahme neuen Zielgruppen den Zugang zur Blasmusik und zur Vereinskultur?",
        weight: 20,
      },
      {
        name: "Gesellschaftliche Wirkung erzielen",
        question:
          "Fördert die Massnahme Begegnung, Austausch oder gesellschaftlichen Mehrwert?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-KUL-03",
    pillar: "kultur",
    title: "Dialog und Vernetzung fördern",
    priority: "Mittel",
    owner: "Vorstand",
    description:
      "Die Stadtmusik pflegt den Austausch mit Mitgliedern, Bevölkerung, Behörden, Sponsoren und Partnerorganisationen.",
    criteria: [
      {
        name: "Zusammenarbeit stärken",
        question:
          "Fördert die Massnahme die Zusammenarbeit mit Partnern, Vereinen oder Institutionen?",
        weight: 30,
      },
      {
        name: "Dialog fördern",
        question:
          "Unterstützt die Massnahme den Austausch mit Mitgliedern, Publikum oder weiteren Anspruchsgruppen?",
        weight: 30,
      },
      {
        name: "Beziehungen pflegen",
        question:
          "Stärkt die Massnahme bestehende Beziehungen zu Sponsoren, Gönnern, Behörden oder Partnerorganisationen?",
        weight: 20,
      },
      {
        name: "Neue Netzwerke erschliessen",
        question:
          "Hilft die Massnahme beim Aufbau neuer Kontakte oder Partnerschaften?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-KUL-04",
    pillar: "kultur",
    title: "Die Stadtmusik als Botschafterin Winterthurs positionieren",
    priority: "Mittel",
    owner: "Vorstand",
    description:
      "Die Stadtmusik repräsentiert Winterthur innerhalb und ausserhalb der Stadtgrenzen mit einem professionellen und einheitlichen Auftritt.",
    criteria: [
      {
        name: "Positive Aussenwirkung",
        question:
          "Verbessert die Massnahme die Wahrnehmung der Stadtmusik in der Öffentlichkeit?",
        weight: 30,
      },
      {
        name: "Repräsentation Winterthurs",
        question:
          "Unterstützt die Massnahme die Rolle der Stadtmusik als kulturelle Botschafterin Winterthurs?",
        weight: 30,
      },
      {
        name: "Professionelles Erscheinungsbild",
        question:
          "Fördert die Massnahme einen professionellen, glaubwürdigen und einheitlichen Auftritt?",
        weight: 20,
      },
      {
        name: "Reichweite und Sichtbarkeit",
        question:
          "Erhöht die Massnahme die Sichtbarkeit der Stadtmusik über bestehende Zielgruppen hinaus?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-01",
    pillar: "soziales",
    title: "Gemeinschaft stärken",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik Winterthur fördert einen respektvollen, generationenübergreifenden und kameradschaftlichen Umgang. Gemeinsame Erlebnisse stärken den Zusammenhalt und die Identifikation mit dem Verein.",
    criteria: [
      {
        name: "Zusammenhalt fördern",
        question:
          "Trägt die Massnahme zur Stärkung des Zusammenhalts innerhalb des Vereins bei?",
        weight: 35,
      },
      {
        name: "Vereinsidentifikation stärken",
        question:
          "Fördert die Massnahme die Identifikation der Mitglieder mit der Stadtmusik Winterthur?",
        weight: 25,
      },
      {
        name: "Integration und Teilhabe ermöglichen",
        question:
          "Unterstützt die Massnahme die Integration neuer Mitglieder sowie die aktive Teilhabe aller Vereinsmitglieder?",
        weight: 20,
      },
      {
        name: "Generationenübergreifenden Austausch fördern",
        question:
          "Fördert die Massnahme den Austausch und die Zusammenarbeit zwischen verschiedenen Generationen und Mitgliedergruppen?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-02",
    pillar: "soziales",
    title: "Engagement und Eigenverantwortung fördern",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik schafft Rahmenbedingungen, in denen Mitglieder Verantwortung übernehmen, sich aktiv einbringen und zum Erfolg des Vereins beitragen können.",
    criteria: [
      {
        name: "Eigenverantwortung stärken",
        question:
          "Fördert die Massnahme die Übernahme von Verantwortung durch Mitglieder?",
        weight: 30,
      },
      {
        name: "Ehrenamtliches Engagement fördern",
        question:
          "Unterstützt die Massnahme die Bereitschaft, sich aktiv für den Verein einzusetzen?",
        weight: 30,
      },
      {
        name: "Verantwortlichkeiten klären",
        question:
          "Unterstützt die Massnahme eine klare Aufgaben- und Rollenverteilung?",
        weight: 20,
      },
      {
        name: "Mitgestaltung ermöglichen",
        question:
          "Schafft die Massnahme Möglichkeiten für Mitglieder, sich einzubringen und den Verein aktiv mitzugestalten?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-03",
    pillar: "soziales",
    title: "Transparente und zukunftsfähige Vereinsführung sicherstellen",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik verfügt über klare Strukturen, nachvollziehbare Prozesse und eine verantwortungsvolle Führung. Zuständigkeiten, Kompetenzen und Abläufe sind transparent geregelt.",
    criteria: [
      {
        name: "Strukturen und Prozesse verbessern",
        question:
          "Verbessert die Massnahme die Klarheit von Strukturen, Prozessen oder Zuständigkeiten?",
        weight: 30,
      },
      {
        name: "Zukunftsfähigkeit stärken",
        question:
          "Unterstützt die Massnahme die langfristige Entwicklung und Stabilität des Vereins?",
        weight: 30,
      },
      {
        name: "Effizienz der Vereinsführung erhöhen",
        question:
          "Verbessert die Massnahme die Effizienz von Abläufen, Sitzungen oder Entscheidungsprozessen?",
        weight: 20,
      },
      {
        name: "Governance stärken",
        question:
          "Unterstützt die Massnahme die Einhaltung definierter Zuständigkeiten, Prozesse und Führungsgrundsätze?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-04",
    pillar: "soziales",
    title: "Offene Kommunikation und Teilhabe fördern",
    priority: "Mittel",
    owner: "Vorstand",
    description:
      "Die Stadtmusik pflegt eine offene, respektvolle und transparente Kommunikation. Mitglieder werden angemessen informiert und in die Weiterentwicklung des Vereins einbezogen.",
    criteria: [
      {
        name: "Transparente Information fördern",
        question:
          "Verbessert die Massnahme die Verfügbarkeit und Verständlichkeit von Informationen?",
        weight: 30,
      },
      {
        name: "Austausch fördern",
        question:
          "Unterstützt die Massnahme den Dialog zwischen Mitgliedern, Gremien und Funktionsträgern?",
        weight: 25,
      },
      {
        name: "Mitwirkung und Mitsprache stärken",
        question:
          "Unterstützt die Massnahme die Beteiligung der Mitglieder an Vereinsentwicklungen und Entscheidungen?",
        weight: 25,
      },
      {
        name: "Kommunikationskultur stärken",
        question:
          "Fördert die Massnahme eine respektvolle, wertschätzende und konstruktive Kommunikation?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-FIN-01",
    pillar: "finanzen",
    title: "Langfristige finanzielle Stabilität sichern",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik Winterthur stellt ihre finanzielle Handlungsfähigkeit langfristig sicher und schafft die Voraussetzungen für eine nachhaltige Vereinsentwicklung.",
    criteria: [
      {
        name: "Finanzielle Tragbarkeit",
        question:
          "Ist die Massnahme unter den aktuellen finanziellen Rahmenbedingungen tragbar?",
        weight: 30,
      },
      {
        name: "Langfristiger Nutzen",
        question:
          "Schafft die Massnahme einen nachhaltigen Nutzen für den Verein über mehrere Jahre?",
        weight: null,
      },
      {
        name: "Schonung von Reserven und Liquidität",
        question:
          "Wie gut schont die Massnahme die Reserven und die Liquidität des Vereins?",
        weight: null,
        note: "Gegenüber der Review-Fassung positiv formuliert. Original: «Auswirkungen auf Reserven und Liquidität» (hohe Belastung wäre dort fälschlich als hoher Beitrag gewertet worden).",
      },
      {
        name: "Tragbare Folgekosten",
        question:
          "Bleiben die finanziellen Verpflichtungen nach der Umsetzung für den Verein tragbar?",
        weight: null,
        note: "Gegenüber der Review-Fassung positiv formuliert. Original: «Folgekosten» (die Bewertungsfrage war nicht eindeutig gerichtet).",
      },
    ],
  },
  {
    id: "ST-Z-FIN-02",
    pillar: "finanzen",
    title: "Einnahmequellen diversifizieren",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik stützt ihre Finanzierung auf mehrere unabhängige Einnahmequellen und reduziert finanzielle Abhängigkeiten.",
    criteria: [
      {
        name: "Zusätzliche Einnahmen erschliessen",
        question:
          "Bewertet den Beitrag einer Massnahme zur Generierung zusätzlicher finanzieller Mittel. Berücksichtigt sowohl neue als auch gesteigerte bestehende Einnahmequellen.",
        weight: null,
      },
      {
        name: "Abhängigkeiten reduzieren",
        question:
          "Bewertet, ob die finanzielle Basis des Vereins breiter abgestützt wird und Risiken durch einseitige Finanzierungsquellen vermindert werden.",
        weight: null,
      },
      {
        name: "Langfristige Planbarkeit verbessern",
        question:
          "Bewertet, ob durch die Massnahme wiederkehrende, stabile oder langfristig gesicherte Einnahmen entstehen und die finanzielle Planungssicherheit erhöht wird.",
        weight: null,
      },
      {
        name: "Aufwand-Nutzen-Verhältnis",
        question:
          "Bewertet die Wirtschaftlichkeit der Massnahme unter Berücksichtigung von Zeitaufwand, Personalressourcen, Investitionen und erwartetem finanziellem Ertrag.",
        weight: null,
      },
    ],
  },
  {
    id: "ST-Z-FIN-03",
    pillar: "finanzen",
    title: "Ressourcen verantwortungsvoll einsetzen",
    priority: "Hoch",
    owner: "Vorstand",
    description:
      "Die Stadtmusik setzt finanzielle Mittel sowie ihr Inventar wirtschaftlich, nachhaltig und zweckmässig ein.",
    criteria: [
      {
        name: "Wirtschaftlichkeit",
        question:
          "Steht der erwartete Nutzen der Massnahme in einem angemessenen Verhältnis zu den eingesetzten finanziellen Mitteln?",
        weight: null,
      },
      {
        name: "Nachhaltiger Ressourceneinsatz",
        question:
          "Fördert die Massnahme einen langfristigen und nachhaltigen Nutzen der eingesetzten Ressourcen?",
        weight: null,
      },
      {
        name: "Werterhalt und Schonung von Vereinsvermögen",
        question:
          "Trägt die Massnahme zum Werterhalt, zur Pflege oder zur zweckmässigen Nutzung von Vereinsvermögen, Inventar oder Infrastruktur bei?",
        weight: null,
      },
      {
        name: "Effiziente Nutzung von Personal- und Vereinsressourcen",
        question:
          "Werden die verfügbaren personellen und organisatorischen Ressourcen sinnvoll und effizient eingesetzt?",
        weight: null,
      },
    ],
  },
  {
    id: "ST-Z-FIN-04",
    pillar: "finanzen",
    title: "Transparenz und Vertrauen stärken",
    priority: "Mittel",
    owner: "Vorstand",
    description:
      "Die Stadtmusik schafft durch nachvollziehbare Finanzentscheide und offene Kommunikation Vertrauen bei Mitgliedern, Sponsoren, Gönnern und Partnern.",
    criteria: [
      {
        name: "Nachvollziehbarkeit von Entscheidungen",
        question:
          "Ist die finanzielle Entscheidung für Mitglieder und Verantwortliche nachvollziehbar dokumentiert und begründet?",
        weight: null,
      },
      {
        name: "Transparente Kommunikation",
        question:
          "Werden finanzielle Auswirkungen, Risiken und Nutzen der Massnahme offen und verständlich kommuniziert?",
        weight: null,
      },
      {
        name: "Vertrauensförderung",
        question:
          "Stärkt die Massnahme das Vertrauen der Mitglieder, Sponsoren, Gönner oder Partner in die Vereinsführung?",
        weight: null,
      },
      {
        name: "Einhaltung von Regeln und Zuständigkeiten",
        question:
          "Erfolgt die Planung und Umsetzung der Massnahme im Einklang mit den definierten Zuständigkeiten, Reglementen und Beschlusswegen?",
        weight: null,
      },
    ],
  },
  {
    id: "ST-Z-MUS-01",
    pillar: "musik",
    title: "Musikalische Qualität kontinuierlich weiterentwickeln",
    priority: "Hoch",
    owner: "MuKo",
    description:
      "Die Stadtmusik Winterthur strebt ein hohes musikalisches und künstlerisches Niveau an und entwickelt ihre Leistungsfähigkeit kontinuierlich weiter.",
    criteria: [
      {
        name: "Beitrag zur musikalischen Qualität",
        question:
          "Verbessert die Massnahme die musikalische und künstlerische Qualität des Vereins?",
        weight: 35,
      },
      {
        name: "Nachhaltiger musikalischer Nutzen",
        question:
          "Erzeugt die Massnahme einen langfristigen musikalischen Nutzen für den Verein?",
        weight: 25,
      },
      {
        name: "Beitrag zur Leistungsfähigkeit",
        question:
          "Unterstützt die Massnahme die Vorbereitung auf Konzerte, Wettbewerbe oder andere musikalische Herausforderungen?",
        weight: 20,
      },
      {
        name: "Künstlerischer Mehrwert",
        question:
          "Fördert die Massnahme die musikalische Vielfalt, Ausdruckskraft oder künstlerische Weiterentwicklung?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-MUS-02",
    pillar: "musik",
    title: "Mitglieder gezielt fördern und fordern",
    priority: "Hoch",
    owner: "MuKo",
    description:
      "Die Stadtmusik schafft Rahmenbedingungen, in denen sich ihre Mitglieder musikalisch weiterentwickeln können und gleichzeitig Verantwortung für ihren eigenen Fortschritt übernehmen.",
    criteria: [
      {
        name: "Individuelle Förderung",
        question:
          "Unterstützt die Massnahme die musikalische Entwicklung einzelner Mitglieder?",
        weight: 30,
      },
      {
        name: "Motivation und Engagement",
        question:
          "Fördert die Massnahme Motivation, Eigenverantwortung und Engagement der Mitglieder?",
        weight: 25,
      },
      {
        name: "Wissenstransfer und Lernen",
        question:
          "Fördert die Massnahme den Austausch von Wissen und Erfahrungen innerhalb des Vereins?",
        weight: 20,
      },
      {
        name: "Anspruch und Herausforderung",
        question:
          "Fordert die Massnahme die Mitglieder musikalisch heraus und unterstützt deren Weiterentwicklung?",
        weight: 25,
      },
    ],
  },
  {
    id: "ST-Z-MUS-03",
    pillar: "musik",
    title: "Nachwuchs gewinnen und entwickeln",
    priority: "Mittel",
    owner: "MuKo",
    description:
      "Die Stadtmusik engagiert sich aktiv für die Nachwuchsförderung und unterstützt die musikalische Ausbildung zukünftiger Generationen.",
    criteria: [
      {
        name: "Nachwuchsgewinnung",
        question:
          "Unterstützt die Massnahme die Gewinnung neuer Musikerinnen und Musiker?",
        weight: 30,
      },
      {
        name: "Nachwuchsförderung",
        question:
          "Unterstützt die Massnahme die musikalische Entwicklung des Nachwuchses?",
        weight: 30,
      },
      {
        name: "Zusammenarbeit mit Partnern",
        question:
          "Fördert die Massnahme die Zusammenarbeit mit Jugendformationen und Musikschulen?",
        weight: 20,
      },
      {
        name: "Langfristige Vereinsentwicklung",
        question:
          "Trägt die Massnahme zur langfristigen Sicherung der musikalischen Zukunft des Vereins bei?",
        weight: 20,
      },
    ],
  },
  {
    id: "ST-Z-MUS-04",
    pillar: "musik",
    title: "Attraktive und anspruchsvolle Konzerterlebnisse schaffen",
    priority: "Mittel",
    owner: "MuKo",
    description:
      "Die Stadtmusik gestaltet abwechslungsreiche und qualitativ hochwertige Konzertprogramme, die Publikum und Mitglieder gleichermassen begeistern.",
    criteria: [
      {
        name: "Publikumsattraktivität",
        question:
          "Steigert die Massnahme die Attraktivität des Konzert- oder Veranstaltungsangebots?",
        weight: 30,
      },
      {
        name: "Künstlerische Qualität des Konzertangebots",
        question:
          "Verbessert die Massnahme die Qualität und den Anspruch der Konzertprogramme?",
        weight: 30,
      },
      {
        name: "Innovation und Vielfalt",
        question:
          "Fördert die Massnahme neue Konzertformate, kreative Ideen oder musikalische Vielfalt?",
        weight: 20,
      },
      {
        name: "Wirkung auf Publikum und Öffentlichkeit",
        question:
          "Verbessert die Massnahme die Wahrnehmung und das Erlebnis für Publikum und Öffentlichkeit?",
        weight: 20,
      },
    ],
  },
];

export const goals: Goal[] = rawGoals.map((goal) => ({
  ...goal,
  criteria: goal.criteria.map((criterion, index) => ({
    ...criterion,
    id: `${goal.id}-${index + 1}`,
  })),
}));

export const scale = [
  { value: 0, label: "kein Beitrag / nicht erfüllt", short: "kein Beitrag" },
  { value: 1, label: "sehr gering", short: "sehr gering" },
  { value: 2, label: "gering", short: "gering" },
  { value: 3, label: "mittel", short: "mittel" },
  { value: 4, label: "hoch", short: "hoch" },
  { value: 5, label: "sehr hoch / vollständig erfüllt", short: "sehr hoch" },
] as const;

export const reviewSource = {
  title: "Leitbild, strategische Ziele und Bewertungskriterien",
  subtitle: "Arbeits- und Review-Fassung für den Vorstand",
  version: "Review-Fassung",
  pages: 10,
  date: "2026-11-30",
};

export function goalsByPillar(pillar: PillarId): Goal[] {
  return goals.filter((goal) => goal.pillar === pillar);
}

export function getGoal(id: string): Goal | undefined {
  return goals.find((goal) => goal.id === id);
}

export function getPillar(id: PillarId): Pillar {
  return pillars.find((pillar) => pillar.id === id) ?? pillars[0];
}

export function getCriterion(criterionId: string): Criterion | undefined {
  for (const goal of goals) {
    const criterion = goal.criteria.find((item) => item.id === criterionId);
    if (criterion) return criterion;
  }
  return undefined;
}

export function getGoalForCriterion(criterionId: string): Goal | undefined {
  return goals.find((goal) =>
    goal.criteria.some((criterion) => criterion.id === criterionId),
  );
}

export const openWeightCount = goals.reduce(
  (count, goal) =>
    count + goal.criteria.filter((criterion) => criterion.weight === null).length,
  0,
);

export const totalCriteria = goals.reduce(
  (count, goal) => count + goal.criteria.length,
  0,
);
