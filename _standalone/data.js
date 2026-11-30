/* Datenbasis: Leitbild, 16 Ziele, 64 Kriterien, Projekte, Entscheide. */

const HERO_IMG = "data:image/jpeg;base64,__HERO_B64__";

const PILLARS = [
  {
    id: "kultur",
    name: "Kultur",
    claim: "Identität und Dialog",
    text: "Die Stadtmusik Winterthur verbindet musikalische Exzellenz mit kultureller Verantwortung. Wir pflegen unsere Traditionen, fördern den offenen Austausch mit der Gesellschaft und tragen als politisch und konfessionell neutraler Verein aktiv zum kulturellen Leben in Winterthur und darüber hinaus bei.",
    purpose:
      "Stärkung der Identität der Stadtmusik sowie ihres kulturellen Auftrags und ihrer öffentlichen Wahrnehmung.",
  },
  {
    id: "soziales",
    name: "Soziales",
    claim: "Gemeinschaft und Verantwortung",
    text: "Die Stadtmusik Winterthur lebt von einer starken Gemeinschaft und dem Engagement ihrer Mitglieder. Wir fördern Zusammenhalt, gegenseitige Wertschätzung und verantwortungsvolles Handeln. Durch transparente Führung und offene Kommunikation schaffen wir die Grundlagen für eine lebendige und zukunftsfähige Vereinskultur.",
    purpose:
      "Förderung einer starken, engagierten und wertschätzenden Vereinsgemeinschaft.",
  },
  {
    id: "finanzen",
    name: "Finanzen",
    claim: "Nachhaltigkeit und Transparenz",
    text: "Wir sichern die langfristige finanzielle Handlungsfähigkeit des Vereins durch eine vorausschauende Planung, ein ausgewogenes Verhältnis zwischen Einnahmen und Ausgaben, eine angemessene Reservehaltung und die Pflege unterschiedlicher Finanzierungsquellen. Damit schaffen wir die Voraussetzungen für musikalische Exzellenz, eine starke Gemeinschaft und die Erfüllung unseres kulturellen Auftrags.",
    purpose:
      "Langfristige Sicherung der finanziellen Handlungsfähigkeit des Vereins.",
  },
  {
    id: "musik",
    name: "Musik",
    claim: "Exzellenz und Entwicklung",
    text: "Wir fördern die musikalische Entwicklung unserer Mitglieder und streben gemeinsam nach höchster Qualität. Durch Engagement, gezielte Förderung und anspruchsvolle Projekte entwickeln wir unser künstlerisches Niveau kontinuierlich weiter und begeistern unser Publikum. Die musikalische Ausbildung und die Förderung des Nachwuchses sind uns dabei ein besonderes Anliegen.",
    purpose:
      "Förderung der musikalischen Qualität, der Mitglieder und des Nachwuchses.",
  },
];

const PILLAR_ORDER = ["kultur", "soziales", "finanzen", "musik"];

const GOALS = [
  {
    id: "ST-Z-KUL-01",
    pillar: "kultur",
    title: "Identität bewahren und weiterentwickeln",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik Winterthur pflegt ihre Traditionen und entwickelt diese zeitgemäss weiter.",
    criteria: [
      {
        n: "Identität stärken",
        q: "Stärkt die Massnahme die Identität und das Selbstverständnis der Stadtmusik Winterthur?",
        w: 35,
      },
      {
        n: "Traditionen pflegen",
        q: "Unterstützt die Massnahme die Pflege oder zeitgemässe Weiterentwicklung von Traditionen?",
        w: 25,
      },
      {
        n: "Wiedererkennbarkeit fördern",
        q: "Verbessert die Massnahme das einheitliche und unverwechselbare Erscheinungsbild der Stadtmusik?",
        w: 20,
      },
      {
        n: "Vereinskultur stärken",
        q: "Fördert die Massnahme die gemeinsame Kultur und das Zugehörigkeitsgefühl innerhalb des Vereins?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-KUL-02",
    pillar: "kultur",
    title: "Kulturellen Auftrag aktiv wahrnehmen",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik leistet einen sichtbaren und wertvollen Beitrag zum kulturellen Leben in Winterthur.",
    criteria: [
      {
        n: "Beitrag zum kulturellen Leben",
        q: "Leistet die Massnahme einen Beitrag zum kulturellen Leben in Winterthur oder darüber hinaus?",
        w: 35,
      },
      {
        n: "Öffentlichen Auftrag erfüllen",
        q: "Unterstützt die Massnahme die Wahrnehmung des öffentlichen und gesellschaftlichen Auftrags der Stadtmusik?",
        w: 25,
      },
      {
        n: "Kulturelle Teilhabe fördern",
        q: "Ermöglicht die Massnahme neuen Zielgruppen den Zugang zur Blasmusik und zur Vereinskultur?",
        w: 20,
      },
      {
        n: "Gesellschaftliche Wirkung erzielen",
        q: "Fördert die Massnahme Begegnung, Austausch oder gesellschaftlichen Mehrwert?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-KUL-03",
    pillar: "kultur",
    title: "Dialog und Vernetzung fördern",
    priority: "Mittel",
    owner: "Vorstand",
    desc: "Die Stadtmusik pflegt den Austausch mit Mitgliedern, Bevölkerung, Behörden, Sponsoren und Partnerorganisationen.",
    criteria: [
      {
        n: "Zusammenarbeit stärken",
        q: "Fördert die Massnahme die Zusammenarbeit mit Partnern, Vereinen oder Institutionen?",
        w: 30,
      },
      {
        n: "Dialog fördern",
        q: "Unterstützt die Massnahme den Austausch mit Mitgliedern, Publikum oder weiteren Anspruchsgruppen?",
        w: 30,
      },
      {
        n: "Beziehungen pflegen",
        q: "Stärkt die Massnahme bestehende Beziehungen zu Sponsoren, Gönnern, Behörden oder Partnerorganisationen?",
        w: 20,
      },
      {
        n: "Neue Netzwerke erschliessen",
        q: "Hilft die Massnahme beim Aufbau neuer Kontakte oder Partnerschaften?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-KUL-04",
    pillar: "kultur",
    title: "Die Stadtmusik als Botschafterin Winterthurs positionieren",
    priority: "Mittel",
    owner: "Vorstand",
    desc: "Die Stadtmusik repräsentiert Winterthur innerhalb und ausserhalb der Stadtgrenzen mit einem professionellen und einheitlichen Auftritt.",
    criteria: [
      {
        n: "Positive Aussenwirkung",
        q: "Verbessert die Massnahme die Wahrnehmung der Stadtmusik in der Öffentlichkeit?",
        w: 30,
      },
      {
        n: "Repräsentation Winterthurs",
        q: "Unterstützt die Massnahme die Rolle der Stadtmusik als kulturelle Botschafterin Winterthurs?",
        w: 30,
      },
      {
        n: "Professionelles Erscheinungsbild",
        q: "Fördert die Massnahme einen professionellen, glaubwürdigen und einheitlichen Auftritt?",
        w: 20,
      },
      {
        n: "Reichweite und Sichtbarkeit",
        q: "Erhöht die Massnahme die Sichtbarkeit der Stadtmusik über bestehende Zielgruppen hinaus?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-01",
    pillar: "soziales",
    title: "Gemeinschaft stärken",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik Winterthur fördert einen respektvollen, generationenübergreifenden und kameradschaftlichen Umgang. Gemeinsame Erlebnisse stärken den Zusammenhalt und die Identifikation mit dem Verein.",
    criteria: [
      {
        n: "Zusammenhalt fördern",
        q: "Trägt die Massnahme zur Stärkung des Zusammenhalts innerhalb des Vereins bei?",
        w: 35,
      },
      {
        n: "Vereinsidentifikation stärken",
        q: "Fördert die Massnahme die Identifikation der Mitglieder mit der Stadtmusik Winterthur?",
        w: 25,
      },
      {
        n: "Integration und Teilhabe ermöglichen",
        q: "Unterstützt die Massnahme die Integration neuer Mitglieder sowie die aktive Teilhabe aller Vereinsmitglieder?",
        w: 20,
      },
      {
        n: "Generationenübergreifenden Austausch fördern",
        q: "Fördert die Massnahme den Austausch und die Zusammenarbeit zwischen verschiedenen Generationen und Mitgliedergruppen?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-02",
    pillar: "soziales",
    title: "Engagement und Eigenverantwortung fördern",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik schafft Rahmenbedingungen, in denen Mitglieder Verantwortung übernehmen, sich aktiv einbringen und zum Erfolg des Vereins beitragen können.",
    criteria: [
      {
        n: "Eigenverantwortung stärken",
        q: "Fördert die Massnahme die Übernahme von Verantwortung durch Mitglieder?",
        w: 30,
      },
      {
        n: "Ehrenamtliches Engagement fördern",
        q: "Unterstützt die Massnahme die Bereitschaft, sich aktiv für den Verein einzusetzen?",
        w: 30,
      },
      {
        n: "Verantwortlichkeiten klären",
        q: "Unterstützt die Massnahme eine klare Aufgaben- und Rollenverteilung?",
        w: 20,
      },
      {
        n: "Mitgestaltung ermöglichen",
        q: "Schafft die Massnahme Möglichkeiten für Mitglieder, sich einzubringen und den Verein aktiv mitzugestalten?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-03",
    pillar: "soziales",
    title: "Transparente und zukunftsfähige Vereinsführung sicherstellen",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik verfügt über klare Strukturen, nachvollziehbare Prozesse und eine verantwortungsvolle Führung. Zuständigkeiten, Kompetenzen und Abläufe sind transparent geregelt.",
    criteria: [
      {
        n: "Strukturen und Prozesse verbessern",
        q: "Verbessert die Massnahme die Klarheit von Strukturen, Prozessen oder Zuständigkeiten?",
        w: 30,
      },
      {
        n: "Zukunftsfähigkeit stärken",
        q: "Unterstützt die Massnahme die langfristige Entwicklung und Stabilität des Vereins?",
        w: 30,
      },
      {
        n: "Effizienz der Vereinsführung erhöhen",
        q: "Verbessert die Massnahme die Effizienz von Abläufen, Sitzungen oder Entscheidungsprozessen?",
        w: 20,
      },
      {
        n: "Governance stärken",
        q: "Unterstützt die Massnahme die Einhaltung definierter Zuständigkeiten, Prozesse und Führungsgrundsätze?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-SOZ-04",
    pillar: "soziales",
    title: "Offene Kommunikation und Teilhabe fördern",
    priority: "Mittel",
    owner: "Vorstand",
    desc: "Die Stadtmusik pflegt eine offene, respektvolle und transparente Kommunikation. Mitglieder werden angemessen informiert und in die Weiterentwicklung des Vereins einbezogen.",
    criteria: [
      {
        n: "Transparente Information fördern",
        q: "Verbessert die Massnahme die Verfügbarkeit und Verständlichkeit von Informationen?",
        w: 30,
      },
      {
        n: "Austausch fördern",
        q: "Unterstützt die Massnahme den Dialog zwischen Mitgliedern, Gremien und Funktionsträgern?",
        w: 25,
      },
      {
        n: "Mitwirkung und Mitsprache stärken",
        q: "Unterstützt die Massnahme die Beteiligung der Mitglieder an Vereinsentwicklungen und Entscheidungen?",
        w: 25,
      },
      {
        n: "Kommunikationskultur stärken",
        q: "Fördert die Massnahme eine respektvolle, wertschätzende und konstruktive Kommunikation?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-FIN-01",
    pillar: "finanzen",
    title: "Langfristige finanzielle Stabilität sichern",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik Winterthur stellt ihre finanzielle Handlungsfähigkeit langfristig sicher und schafft die Voraussetzungen für eine nachhaltige Vereinsentwicklung.",
    criteria: [
      {
        n: "Finanzielle Tragbarkeit",
        q: "Ist die Massnahme unter den aktuellen finanziellen Rahmenbedingungen tragbar?",
        w: 30,
      },
      {
        n: "Langfristiger Nutzen",
        q: "Schafft die Massnahme einen nachhaltigen Nutzen für den Verein über mehrere Jahre?",
        w: null,
      },
      {
        n: "Schonung von Reserven und Liquidität",
        q: "Wie gut schont die Massnahme die Reserven und die Liquidität des Vereins?",
        w: null,
        note: "Gegenüber der Review-Fassung positiv formuliert. Original: «Auswirkungen auf Reserven und Liquidität» – eine hohe Belastung wäre dort als hoher Beitrag gewertet worden.",
      },
      {
        n: "Tragbare Folgekosten",
        q: "Bleiben die finanziellen Verpflichtungen nach der Umsetzung für den Verein tragbar?",
        w: null,
        note: "Gegenüber der Review-Fassung positiv formuliert. Original: «Folgekosten» – die Bewertungsfrage war nicht eindeutig gerichtet.",
      },
    ],
  },
  {
    id: "ST-Z-FIN-02",
    pillar: "finanzen",
    title: "Einnahmequellen diversifizieren",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik stützt ihre Finanzierung auf mehrere unabhängige Einnahmequellen und reduziert finanzielle Abhängigkeiten.",
    criteria: [
      {
        n: "Zusätzliche Einnahmen erschliessen",
        q: "Bewertet den Beitrag einer Massnahme zur Generierung zusätzlicher finanzieller Mittel – neue und gesteigerte bestehende Einnahmequellen.",
        w: null,
      },
      {
        n: "Abhängigkeiten reduzieren",
        q: "Bewertet, ob die finanzielle Basis breiter abgestützt und das Risiko einseitiger Finanzierungsquellen vermindert wird.",
        w: null,
      },
      {
        n: "Langfristige Planbarkeit verbessern",
        q: "Bewertet, ob wiederkehrende, stabile oder langfristig gesicherte Einnahmen entstehen und die Planungssicherheit steigt.",
        w: null,
      },
      {
        n: "Aufwand-Nutzen-Verhältnis",
        q: "Bewertet die Wirtschaftlichkeit unter Berücksichtigung von Zeitaufwand, Personalressourcen, Investitionen und erwartetem Ertrag.",
        w: null,
      },
    ],
  },
  {
    id: "ST-Z-FIN-03",
    pillar: "finanzen",
    title: "Ressourcen verantwortungsvoll einsetzen",
    priority: "Hoch",
    owner: "Vorstand",
    desc: "Die Stadtmusik setzt finanzielle Mittel sowie ihr Inventar wirtschaftlich, nachhaltig und zweckmässig ein.",
    criteria: [
      {
        n: "Wirtschaftlichkeit",
        q: "Steht der erwartete Nutzen der Massnahme in einem angemessenen Verhältnis zu den eingesetzten finanziellen Mitteln?",
        w: null,
      },
      {
        n: "Nachhaltiger Ressourceneinsatz",
        q: "Fördert die Massnahme einen langfristigen und nachhaltigen Nutzen der eingesetzten Ressourcen?",
        w: null,
      },
      {
        n: "Werterhalt und Schonung von Vereinsvermögen",
        q: "Trägt die Massnahme zum Werterhalt, zur Pflege oder zur zweckmässigen Nutzung von Vereinsvermögen, Inventar oder Infrastruktur bei?",
        w: null,
      },
      {
        n: "Effiziente Nutzung von Personal- und Vereinsressourcen",
        q: "Werden die verfügbaren personellen und organisatorischen Ressourcen sinnvoll und effizient eingesetzt?",
        w: null,
      },
    ],
  },
  {
    id: "ST-Z-FIN-04",
    pillar: "finanzen",
    title: "Transparenz und Vertrauen stärken",
    priority: "Mittel",
    owner: "Vorstand",
    desc: "Die Stadtmusik schafft durch nachvollziehbare Finanzentscheide und offene Kommunikation Vertrauen bei Mitgliedern, Sponsoren, Gönnern und Partnern.",
    criteria: [
      {
        n: "Nachvollziehbarkeit von Entscheidungen",
        q: "Ist die finanzielle Entscheidung für Mitglieder und Verantwortliche nachvollziehbar dokumentiert und begründet?",
        w: null,
      },
      {
        n: "Transparente Kommunikation",
        q: "Werden finanzielle Auswirkungen, Risiken und Nutzen der Massnahme offen und verständlich kommuniziert?",
        w: null,
      },
      {
        n: "Vertrauensförderung",
        q: "Stärkt die Massnahme das Vertrauen der Mitglieder, Sponsoren, Gönner oder Partner in die Vereinsführung?",
        w: null,
      },
      {
        n: "Einhaltung von Regeln und Zuständigkeiten",
        q: "Erfolgt die Planung und Umsetzung im Einklang mit den definierten Zuständigkeiten, Reglementen und Beschlusswegen?",
        w: null,
      },
    ],
  },
  {
    id: "ST-Z-MUS-01",
    pillar: "musik",
    title: "Musikalische Qualität kontinuierlich weiterentwickeln",
    priority: "Hoch",
    owner: "MuKo",
    desc: "Die Stadtmusik Winterthur strebt ein hohes musikalisches und künstlerisches Niveau an und entwickelt ihre Leistungsfähigkeit kontinuierlich weiter.",
    criteria: [
      {
        n: "Beitrag zur musikalischen Qualität",
        q: "Verbessert die Massnahme die musikalische und künstlerische Qualität des Vereins?",
        w: 35,
      },
      {
        n: "Nachhaltiger musikalischer Nutzen",
        q: "Erzeugt die Massnahme einen langfristigen musikalischen Nutzen für den Verein?",
        w: 25,
      },
      {
        n: "Beitrag zur Leistungsfähigkeit",
        q: "Unterstützt die Massnahme die Vorbereitung auf Konzerte, Wettbewerbe oder andere musikalische Herausforderungen?",
        w: 20,
      },
      {
        n: "Künstlerischer Mehrwert",
        q: "Fördert die Massnahme die musikalische Vielfalt, Ausdruckskraft oder künstlerische Weiterentwicklung?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-MUS-02",
    pillar: "musik",
    title: "Mitglieder gezielt fördern und fordern",
    priority: "Hoch",
    owner: "MuKo",
    desc: "Die Stadtmusik schafft Rahmenbedingungen, in denen sich ihre Mitglieder musikalisch weiterentwickeln können und gleichzeitig Verantwortung für ihren eigenen Fortschritt übernehmen.",
    criteria: [
      {
        n: "Individuelle Förderung",
        q: "Unterstützt die Massnahme die musikalische Entwicklung einzelner Mitglieder?",
        w: 30,
      },
      {
        n: "Motivation und Engagement",
        q: "Fördert die Massnahme Motivation, Eigenverantwortung und Engagement der Mitglieder?",
        w: 25,
      },
      {
        n: "Wissenstransfer und Lernen",
        q: "Fördert die Massnahme den Austausch von Wissen und Erfahrungen innerhalb des Vereins?",
        w: 20,
      },
      {
        n: "Anspruch und Herausforderung",
        q: "Fordert die Massnahme die Mitglieder musikalisch heraus und unterstützt deren Weiterentwicklung?",
        w: 25,
      },
    ],
  },
  {
    id: "ST-Z-MUS-03",
    pillar: "musik",
    title: "Nachwuchs gewinnen und entwickeln",
    priority: "Mittel",
    owner: "MuKo",
    desc: "Die Stadtmusik engagiert sich aktiv für die Nachwuchsförderung und unterstützt die musikalische Ausbildung zukünftiger Generationen.",
    criteria: [
      {
        n: "Nachwuchsgewinnung",
        q: "Unterstützt die Massnahme die Gewinnung neuer Musikerinnen und Musiker?",
        w: 30,
      },
      {
        n: "Nachwuchsförderung",
        q: "Unterstützt die Massnahme die musikalische Entwicklung des Nachwuchses?",
        w: 30,
      },
      {
        n: "Zusammenarbeit mit Partnern",
        q: "Fördert die Massnahme die Zusammenarbeit mit Jugendformationen und Musikschulen?",
        w: 20,
      },
      {
        n: "Langfristige Vereinsentwicklung",
        q: "Trägt die Massnahme zur langfristigen Sicherung der musikalischen Zukunft des Vereins bei?",
        w: 20,
      },
    ],
  },
  {
    id: "ST-Z-MUS-04",
    pillar: "musik",
    title: "Attraktive und anspruchsvolle Konzerterlebnisse schaffen",
    priority: "Mittel",
    owner: "MuKo",
    desc: "Die Stadtmusik gestaltet abwechslungsreiche und qualitativ hochwertige Konzertprogramme, die Publikum und Mitglieder gleichermassen begeistern.",
    criteria: [
      {
        n: "Publikumsattraktivität",
        q: "Steigert die Massnahme die Attraktivität des Konzert- oder Veranstaltungsangebots?",
        w: 30,
      },
      {
        n: "Künstlerische Qualität des Konzertangebots",
        q: "Verbessert die Massnahme die Qualität und den Anspruch der Konzertprogramme?",
        w: 30,
      },
      {
        n: "Innovation und Vielfalt",
        q: "Fördert die Massnahme neue Konzertformate, kreative Ideen oder musikalische Vielfalt?",
        w: 20,
      },
      {
        n: "Wirkung auf Publikum und Öffentlichkeit",
        q: "Verbessert die Massnahme die Wahrnehmung und das Erlebnis für Publikum und Öffentlichkeit?",
        w: 20,
      },
    ],
  },
];

const PROJECTS = [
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
    desc: "Beschaffung neuer Sommeruniformen inkl. Zubehör für alle Aktivmitglieder. Die bestehenden Uniformen sind rund zwanzig Jahre alt und entsprechen nicht mehr dem einheitlichen Auftritt.",
    hero: true,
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
    desc: "Viertägige Konzertreise nach Wien mit Auftritt im Rahmen eines internationalen Blasmusikfestivals. Die Reise soll Gemeinschaft und Aussenwirkung zugleich stärken.",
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
    desc: "Gemeinsames Konzertprojekt mit der Musikschule Winterthur im Frühjahr 2027: anspruchsvolles Programm, breite Publikumswirkung und gezielte Nachwuchsförderung.",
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
    desc: "Systematisches Sponsoringkonzept mit Leistungskatalog, Zielgruppen und einem Plan für die Pflege bestehender Gönnerbeziehungen.",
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
    desc: "Einführung einer gemeinsamen Datenbasis für Projekte, Termine und Aufgaben. Ersetzt verstreute Tabellen und erleichtert die Nachvollziehbarkeit von Entscheiden.",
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
    desc: "Das Jahreskonzert im Stadthaus Winterthur mit sinfonischer Blasmusik und einem Gastensemble. Die Planung der Proben und der Saaltechnik läuft.",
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
    desc: "Sommerliches Open-Air im Stadtgarten Winterthur mit kurzem, zugänglichem Programm und einem Angebot für Familien.",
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
    desc: "Inventarisierung und fotografische Dokumentation aller historischen Uniformteile und Abzeichen der Stadtmusik.",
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
    desc: "Geprüft wird eine schlanke App für Anwesenheiten, Noten und Mitteilungen. Der Nutzen soll vor einer Investition sorgfältig abgewogen werden.",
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
    desc: "Öffentlicher Sponsorenlauf mit Musikstationen in der Altstadt. Der Anlass soll neue Einnahmen erschliessen und die Sichtbarkeit erhöhen.",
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
    desc: "Aufbau eines zweckgebundenen Fonds für Reparaturen und Ersatzbeschaffungen von Instrumenten. Der Fonds soll die Abhängigkeit von einzelnen Gönnern reduzieren.",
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
    desc: "Erfahrene Mitglieder begleiten neue Musikerinnen und Musiker während des ersten Jahres. Das Programm stärkt Integration und Wissenstransfer.",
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
    desc: "Kampagne an Winterthurer Schulen mit Schnuppertagen und einem Instrumentenparcours, um den Nachwuchs langfristig zu sichern.",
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
    desc: "Eintägiger Workshop mit einer Gastdozentin zu Marschmusik, Schwenktechnik und Bühnenpräsenz.",
  },
];

const NEXT_STEPS = [
  "PR-2026-01",
  "PR-2026-03",
  "PR-2026-04",
  "PR-2026-05",
];

// Demo-Kontakte: Adressen ausschliesslich @example.org (siehe check-privacy.py).
const CONTACTS = [
  {
    role: "Präsidium",
    unit: "Vorstand",
    email: "praesidium@example.org",
    tasks: ["Gesamtstrategie und Leitbild", "Vertretung nach aussen", "Kontakt zu Behörden"],
    goals: ["ST-Z-KUL-02", "ST-Z-KUL-04"],
  },
  {
    role: "Finanzen",
    unit: "Vorstand",
    email: "finanzen@example.org",
    tasks: ["Budget und Jahresrechnung", "Reserven und Liquidität", "Finanzielle Beurteilung"],
    goals: ["ST-Z-FIN-01", "ST-Z-FIN-03"],
  },
  {
    role: "Aktuariat",
    unit: "Vorstand",
    email: "aktuariat@example.org",
    tasks: ["Protokolle und Dokumentation", "Entscheidarchiv", "Sitzungsorganisation"],
    goals: ["ST-Z-SOZ-03", "ST-Z-FIN-04"],
  },
  {
    role: "Musikkommission",
    unit: "MuKo",
    email: "muko@example.org",
    tasks: ["Repertoire und Programme", "Musikalische Qualität", "Förderung der Mitglieder"],
    goals: ["ST-Z-MUS-01", "ST-Z-MUS-02"],
  },
  {
    role: "Material und Uniformen",
    unit: "Ressort",
    email: "material@example.org",
    tasks: ["Instrumente und Inventar", "Uniformen und Tenue", "Werterhalt"],
    goals: ["ST-Z-FIN-03", "ST-Z-KUL-01"],
  },
  {
    role: "Kommunikation",
    unit: "Ressort",
    email: "kommunikation@example.org",
    tasks: ["Website und Social Media", "Medienarbeit", "Einheitlicher Aussenauftritt"],
    goals: ["ST-Z-KUL-04", "ST-Z-SOZ-04"],
  },
];

const ORG_UNITS = [
  {
    name: "Vorstand",
    lead: "Präsidium",
    members: 6,
    mandate:
      "Führt den Verein strategisch und operativ, verantwortet Budget und Jahresrechnung und bereitet die Geschäfte der Mitgliederversammlung vor.",
  },
  {
    name: "Musikkommission",
    lead: "Musikdirektion",
    members: 4,
    mandate:
      "Verantwortet Repertoire, Probenarbeit und die musikalische Entwicklung. Sie beurteilt Projekte mit musikalischem Schwerpunkt.",
  },
  {
    name: "Ressorts",
    lead: "Ressortleitung",
    members: 4,
    mandate:
      "Material, Veranstaltungen, Kommunikation und Sponsoring setzen die Beschlüsse um und liefern die Grundlagen für die Bewertung.",
  },
];

const DOCUMENTS = [
  {
    title: "Leitbild, strategische Ziele und Bewertungskriterien",
    category: "Leitbild & Strategie",
    type: "PDF",
    date: "2026-11-30",
    status: "In Review",
    owner: "Vorstand",
    note: "Arbeits- und Review-Fassung: 4 Säulen, 16 Ziele, 64 Kriterien. Grundlage dieses Instruments.",
    source: true,
  },
  {
    title: "Bewertungskriterien und Gewichtung",
    category: "Leitbild & Strategie",
    type: "Arbeitspapier",
    date: "2026-11-30",
    status: "Aktuell",
    owner: "Vorstand",
    note: "Gewichtete Kriterien je Ziel, Bewertungsskala 0–5 und Berechnungslogik.",
  },
  {
    title: "Projektportfolio 2026/2027",
    category: "Projekte",
    type: "Übersicht",
    date: "2026-11-28",
    status: "Aktuell",
    owner: "Vorstand",
    note: "14 Projekte in fünf Statusphasen, inkl. Budget und nächstem Meilenstein.",
  },
  {
    title: "Entscheidungsgrundlage Neue Sommeruniform",
    category: "Projekte",
    type: "Bewertung",
    date: "2026-11-26",
    status: "In Review",
    owner: "Vorstand",
    note: "Bewertung von vier strategischen Zielen; Entscheid noch offen.",
  },
  {
    title: "Statuten Stadtmusik Winterthur",
    category: "Reglemente",
    type: "Reglement",
    date: "2024-03-14",
    status: "Aktuell",
    owner: "Mitgliederversammlung",
    note: "Zweck, Organisation und Zuständigkeiten des Vereins.",
  },
  {
    title: "Finanzreglement",
    category: "Reglemente",
    type: "Reglement",
    date: "2025-06-05",
    status: "Aktuell",
    owner: "Vorstand",
    note: "Kompetenzen, Reservehaltung und Beschlusswege für finanzielle Entscheide.",
  },
  {
    title: "Protokoll Vorstandssitzung November",
    category: "Protokolle",
    type: "Protokoll",
    date: "2026-11-12",
    status: "Aktuell",
    owner: "Aktuariat",
    note: "Beschlüsse zu Grist, Jahreskonzert und Instrumentenfonds.",
  },
];

const REVIEW_FINDINGS = [
  {
    title: "15 von 64 Gewichten waren offen",
    text: "Die Review-Fassung liess alle vier Finanzziele ganz oder teilweise ungewichtet. Bis zur Festlegung rechnet das Instrument provisorisch und kennzeichnet das Ergebnis.",
  },
  {
    title: "Zwei Kriterien waren invers formuliert",
    text: "«Auswirkungen auf Reserven und Liquidität» und «Folgekosten» hätten eine hohe Belastung als hohen Zielbeitrag gewertet. Hier sind sie positiv formuliert.",
  },
  {
    title: "Redundanzen prüfen",
    text: "Einzelne Kriterien überschneiden sich: KUL-01 «Vereinskultur stärken» mit SOZ-01 «Zusammenhalt fördern».",
  },
  {
    title: "Wirkung braucht Kennzahlen",
    text: "Das Instrument bewertet den erwarteten Beitrag, nicht die tatsächliche Wirkung. Für die Jahressteuerung fehlen Indikatoren und Zielwerte.",
  },
];

const SEED_ASSESSMENTS = [
  [
    "PR-2026-01",
    [
      ["ST-Z-KUL-01", [5, 4, 4, 4]],
      ["ST-Z-KUL-04", [5, 4, 4, 3]],
      ["ST-Z-SOZ-01", [4, 4, 3, 3]],
      ["ST-Z-FIN-03", [2, 4, 4, 3]],
    ],
    "Entwurf",
    "2026-11-26T16:10:00+01:00",
  ],
  [
    "PR-2026-05",
    [
      ["ST-Z-SOZ-03", [4, 4, 5, 4]],
      ["ST-Z-SOZ-04", [4, 4, 4, 4]],
      ["ST-Z-FIN-03", [3, 3, 4, 4]],
    ],
    "Entschieden",
    "2026-11-12T19:20:00+01:00",
  ],
  [
    "PR-2026-06",
    [
      ["ST-Z-MUS-01", [5, 4, 4, 4]],
      ["ST-Z-MUS-04", [4, 4, 4, 5]],
      ["ST-Z-KUL-02", [3, 4, 3, 4]],
    ],
    "Entschieden",
    "2026-11-05T20:00:00+01:00",
  ],
  [
    "PR-2026-07",
    [
      ["ST-Z-KUL-02", [5, 4, 5, 4]],
      ["ST-Z-KUL-04", [4, 3, 4, 4]],
      ["ST-Z-SOZ-01", [4, 4, 4, 4]],
    ],
    "Entwurf",
    "2026-11-24T11:45:00+01:00",
  ],
  [
    "PR-2026-09",
    [
      ["ST-Z-SOZ-03", [3, 2, 3, 3]],
      ["ST-Z-FIN-03", [2, 3, 2, 3]],
      ["ST-Z-KUL-04", [3, 2, 3, 2]],
    ],
    "Entschieden",
    "2026-09-17T18:30:00+02:00",
  ],
  [
    "PR-2026-11",
    [
      ["ST-Z-FIN-01", [4, 5, 4, 4]],
      ["ST-Z-FIN-02", [4, 4, 5, 3]],
      ["ST-Z-MUS-02", [4, 4, 3, 4]],
    ],
    "Entschieden",
    "2026-05-06T18:40:00+02:00",
  ],
  [
    "PR-2026-12",
    [
      ["ST-Z-MUS-02", [4, 4, 4, 3]],
      ["ST-Z-SOZ-02", [4, 3, 4, 3]],
    ],
    "Entwurf",
    "2026-11-19T07:55:00+01:00",
  ],
];

const SEED_DECISIONS = [
  [
    "PR-2026-05",
    "2026-11-12",
    "Durchführen",
    "Die Einführung schafft Transparenz bei Aufgaben und Sitzungen. Die Kosten von rund CHF 2'400 sind tragbar; der Nutzen für die Vereinsführung überwiegt.",
  ],
  [
    "PR-2026-06",
    "2026-11-05",
    "Durchführen",
    "Das Jahreskonzert 2027 ist musikalisch und kulturell stark abgestützt: hoher Beitrag zur musikalischen Exzellenz und zur Aussenwirkung. Die Finanzziele wurden nicht bewertet; Budget und Reserven sind separat zu prüfen.",
  ],
  [
    "PR-2026-09",
    "2026-09-17",
    "Überarbeiten",
    "Der Nutzen der Vereinsapp ist noch nicht belegt. Der Antrag wird überarbeitet; vor einem Entscheid braucht es eine schlankere Variante und eine Kostenprüfung.",
  ],
  [
    "PR-2026-11",
    "2026-05-06",
    "Durchführen",
    "Der Instrumentenfonds stärkt die langfristige Handlungsfähigkeit und reduziert die Abhängigkeit von einzelnen Gönnern. Die Auflagen zur Reservehaltung sind eingehalten.",
  ],
];
