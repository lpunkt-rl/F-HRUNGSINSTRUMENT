/* Kernseiten: Dashboard, Leitbild, Ziele, Kriterien, Projekte. */

function pageHead(title, subtitle, actions = "") {
  return `<div class="page-head">
    <div><h1 class="page-title">${title}</h1><p class="page-subtitle">${subtitle}</p></div>
    ${actions ? `<div class="page-head-actions">${actions}</div>` : ""}
  </div>`;
}

function statStrip(items) {
  return `<section class="card stat-strip">${items
    .map(
      (item) => `<div class="stat">
        <span class="stat-label">${item.label}</span>
        <span class="stat-value">${item.value}${item.small ? `<small>${item.small}</small>` : ""}</span>
        ${item.note ? `<span class="stat-note">${item.note}</span>` : ""}
      </div>`,
    )
    .join("")}</section>`;
}

function filterTabs(items, active, filterName) {
  const label = filterName === "status" ? "Nach Status filtern" : "Nach Säule filtern";
  return `<div class="tabs" role="group" aria-label="${label}">${items
    .map(
      (item) => `<button type="button" aria-pressed="${item.value === active}" class="tab${item.value === active ? " is-active" : ""}${item.tone ? ` tone-${item.tone}` : ""}" data-filter="${filterName}" data-value="${item.value}">${item.label}${item.count !== undefined ? `<span>${item.count}</span>` : ""}</button>`,
    )
    .join("")}</div>`;
}

function notFoundInline(title, text, href, label) {
  return `<section class="card">${emptyState(
    title,
    text,
    `<a class="btn btn-primary" href="${href}">${label}</a>`,
  )}</section>`;
}

function invalidWeightsCallout(goals) {
  const invalid = goals.filter((goal) => goalWeightInfo(goal).invalid);
  if (invalid.length === 0) return "";
  return `<div class="callout">${icon("info", 18)}<div>
    <strong>${invalid.length} ${invalid.length === 1 ? "Ziel hat" : "Ziele haben"} eine Gewichtungssumme ungleich 100 %</strong>
    <p>Die Auswertung ist ausgesetzt und Entscheide sind blockiert, bis die Gewichte korrigiert sind. <a href="#/kriterien">Gewichte prüfen</a></p>
  </div></div>`;
}

function skyline() {
  return `<svg class="skyline" viewBox="0 0 320 88" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2 82h316"/>
    <path d="M18 82V62h22v20M18 62l11-8 11 8M24 68h4M32 68h4M24 75h4M32 75h4"/>
    <path d="M47 82V52h26v30M47 52l13-9 13 9M54 60h4M63 60h4M54 69h4M63 69h4"/>
    <path d="M84 82V46h11v36M95 82V56h19v26M95 56l9-7 20 7M101 62h3M108 62h3M101 70h3M108 70h3"/>
    <path d="M122 82V34h20v48M122 34l10-16 10 16M132 10v6M128 13h8M132 42v6M128 66v8"/>
    <path d="M150 82V58h24v24M150 58l12-7 12 7M157 65h4M164 65h4M157 73h4M164 73h4"/>
    <path d="M181 82V64h14v18M209 82V48h30v34M209 48l15-9 15 9M216 56h4M225 56h4M216 64h4M225 64h4M216 72h4M225 72h4"/>
    <path d="M248 82V58h24v24M248 58l12-8 12 8M255 66h4M263 66h4"/>
    <path d="M280 82V66h20v16M280 66l10-6 10 6"/>
  </svg>`;
}

/* Dashboard ---------------------------------------------------------------- */
function donutWithLegend() {
  const size = 132;
  const stroke = 15;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = PROJECTS.length;
  let offset = 0;

  const segments = STATUS_ORDER.map((status) => {
    const value = PROJECTS.filter((project) => project.status === status).length;
    const length = (value / total) * circumference;
    const dash = value > 0 ? Math.max(length - 3, 0) : 0;
    const circle =
      value > 0
        ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${STATUS_META[status].color}" stroke-width="${stroke}" stroke-dasharray="${dash} ${circumference - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`
        : "";
    offset += length;
    return { status, value, circle };
  });

  return `<div class="donut-figure">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Projekte nach Status">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="#EDF1F6" stroke-width="${stroke}"/>
        ${segments.map((segment) => segment.circle).join("")}
      </svg>
      <div class="donut-center"><strong>${total}</strong><span>Projekte</span></div>
    </div>
    <ul class="legend">${segments
      .map(
        (segment) => `<li><i class="legend-dot" style="background:${STATUS_META[segment.status].color}"></i><span class="legend-label">${segment.status}</span><strong>${segment.value}</strong></li>`,
      )
      .join("")}</ul>`;
}

function renderDashboard() {
  const achievement = achievementByPillar();
  const featured = getAssessment("PR-2026-01");
  const featuredProject = PROJECT_BY_ID["PR-2026-01"];
  const featuredGoals = weightedGoals().filter((goal) =>
    featured.goals.includes(goal.id),
  );
  const featuredEvaluation = evaluate(featuredGoals, featured.scores);
  const unratedPillars = PILLAR_ORDER.filter(
    (pillarId) => !featuredGoals.some((goal) => goal.pillar === pillarId),
  );
  const missingNote =
    unratedPillars.length === 0
      ? "Alle vier Säulen sind in dieser Bewertung vertreten."
      : `Nicht Teil dieser Bewertung: ${unratedPillars
          .map((pillarId) => PILLAR_BY_ID[pillarId].name)
          .join(", ")} – ${unratedPillars.length === 1 ? "diese Säule bleibt" : "diese Säulen bleiben"} ohne Wert.`;
  const nextSteps = NEXT_STEPS.map((id) => PROJECT_BY_ID[id]);
  const goalsAverage = (() => {
    const values = Object.values(achievement).filter((value) => value !== null);
    return values.length
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;
  })();

  return `
  <div class="dash-hero">
    <div>
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Herzlich willkommen im Führungsinstrument der Stadtmusik Winterthur.</p>
    </div>
    <div class="dash-quote">
      <blockquote>«Musik verbindet Menschen – heute, morgen und über Grenzen hinweg.»</blockquote>
      ${skyline()}
    </div>
  </div>

  ${invalidWeightsCallout(weightedGoals())}

  <div class="dash-top">
    <section class="card pillars-panel">
      <div class="card-head"><h2 class="card-title">Unsere vier Säulen</h2></div>
      <div class="pillar-grid">${PILLARS.map((pillar) => {
        const value = achievement[pillar.id];
        return `<div class="pillar-card tone-${pillar.id}" title="${value === null ? "Noch keine bewerteten Projekte" : pct(value) + " durchschnittlicher Zielbeitrag"}">
          <span class="pillar-card-icon">${pillarIcon(pillar.id, 21)}</span>
          <span class="pillar-card-name">${pillar.name}</span>
          <span class="pillar-card-claim">${pillar.claim}</span>
          <div class="pillar-card-bottom">
            ${progress(value === null ? 0 : value, pillar.id)}
            <span class="pillar-card-value">${value === null ? "–" : `${NF0.format(value)}<small>%</small>`}</span>
          </div>
        </div>`;
      }).join("")}</div>
    </section>

    <section class="card">
      <div class="card-head"><h2 class="card-title">Projekte – Status</h2></div>
      <div class="status-body">${donutWithLegend()}</div>
    </section>

    <section class="card">
      <div class="card-head"><h2 class="card-title">Nächste Schritte</h2></div>
      <ul class="steps">${nextSteps
        .map(
          (project) => `<li><a class="step-row" href="#/bewertung/${project.id}">
            <i class="step-dot" style="background:${STATUS_META[project.status].color}"></i>
            <span class="step-text"><strong>${project.title}</strong><span>${project.milestone}</span></span>
            <time>${project.deadline ? dateShort(project.deadline) : "–"}</time>
          </a></li>`,
        )
        .join("")}</ul>
    </section>
  </div>

  <div class="dash-middle">
    <section class="card">
      <div class="card-head"><h2 class="card-title">Aktuelle Projekte</h2></div>
      <div class="table-wrap">
        <table class="table table-dash-projects">
          <thead><tr><th>Projekt-ID</th><th>Titel</th><th>Kategorie</th><th>Status</th><th>Nächster Meilenstein</th></tr></thead>
          <tbody>${PROJECTS.slice(0, 5)
            .map(
              (project) => `<tr>
                <td class="table-mono">${project.id}</td>
                <td><a class="table-link" href="#/bewertung/${project.id}">${project.title}</a></td>
                <td class="table-muted">${project.category}</td>
                <td>${statusBadge(project.status)}</td>
                <td class="table-muted">${project.milestone}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table>
      </div>
      <div class="card-foot"><a class="text-link" href="#/projekte">Alle Projekte ansehen ${icon("arrowRight", 13)}</a></div>
    </section>

    <section class="card">
      <div class="card-head"><h2 class="card-title">Strategische Ziele – Übersicht</h2></div>
      <div class="overview">
        <div class="overview-head"><span>Leitbild</span><span>Anzahl Ziele</span><span>Zielbeitrag</span><span>Status</span></div>
        ${PILLAR_ORDER.map((pillarId) => {
          const value = achievement[pillarId];
          return `<div class="overview-row">
            <span class="overview-name"><i class="overview-icon tone-${pillarId}">${pillarIcon(pillarId, 16)}</i>${PILLAR_BY_ID[pillarId].name}</span>
            <span class="overview-count">${BASE_GOALS.filter((goal) => goal.pillar === pillarId).length}</span>
            <span class="overview-meter">${progress(value === null ? 0 : value, pillarId)}<span>${value === null ? "–" : pct(value)}</span></span>
            <span>${achievementBadge(value)}</span>
          </div>`;
        }).join("")}
      </div>
      <div class="card-foot card-foot-right"><a class="text-link" href="#/ziele">Zu den strategischen Zielen ${icon("arrowRight", 13)}</a></div>
    </section>
  </div>

  <section class="card example-card">
    <div class="card-head">
      <div><h2 class="card-title">Beispiel: Projektbewertung</h2><p class="card-sub">So wird ein Vorhaben gegen die Strategie geprüft – die Werte sind aus den Demo-Bewertungen berechnet.</p></div>
      <div class="card-head-actions">${statusBadge(featuredProject.status)}<a class="text-link" href="#/bewertung/${featuredProject.id}">Bewertung öffnen ${icon("arrowRight", 13)}</a></div>
    </div>
    <div class="example-grid">
      <div class="example-project">
        <img class="example-image" src="${HERO_IMG}" alt="Gefaltete rote Sommeruniformen mit weissen Handschuhen">
        <div>
          <h3>${featuredProject.title}</h3>
          <dl class="meta-list">
            <div><dt>Projekt-ID</dt><dd>${featuredProject.id}</dd></div>
            <div><dt>Kategorie</dt><dd>${featuredProject.category}</dd></div>
            <div><dt>Verantwortlich</dt><dd>${featuredProject.owner}</dd></div>
            <div><dt>Budget</dt><dd>${chf(featuredProject.budget)}</dd></div>
            <div><dt>Umsetzung</dt><dd>${featuredProject.year}</dd></div>
          </dl>
          <p class="example-desc">${featuredProject.desc}</p>
        </div>
      </div>

      <div class="example-goals">
        <div class="mini-head"><h4>Relevante strategische Ziele</h4></div>
        <ul class="goal-checks">${featuredGoals
          .map(
            (goal) => `<li><span class="check-box tone-${goal.pillar}">${icon("check", 10)}</span><span><strong>${goal.id}</strong>${goal.title}</span></li>`,
          )
          .join("")}</ul>
        <p class="hint">${missingNote}</p>
        <a class="btn btn-quiet btn-sm" href="#/bewertung/${featuredProject.id}">Ziele bearbeiten</a>
      </div>

      <div class="example-criteria">
        <div class="mini-head"><h4>Kriterien und Bewertung</h4><span>${featuredEvaluation.rated} / ${featuredEvaluation.criteriaCount}</span></div>
        <div class="mini-table-wrap">
          <table class="table table-mini">
            <thead><tr><th>Kriterium</th><th>Gew.</th><th>Bew.</th></tr></thead>
            <tbody>${featuredGoals
              .flatMap((goal) =>
                goal.criteria.map(
                  (criterion) => `<tr>
                    <td><span class="criterion-label"><i class="inline-dot tone-${goal.pillar}"></i><span>${criterion.name}</span></span></td>
                    <td>${criterion.weight === null ? '<span class="open-flag">offen</span>' : pct(criterion.weight)}</td>
                    <td><strong>${featured.scores[criterion.id] ?? "–"}</strong></td>
                  </tr>`,
                ),
              )
              .join("")}</tbody>
          </table>
        </div>
      </div>

      <div class="example-eval">
        <div class="mini-head"><h4>Auswertung</h4></div>
        ${pillarScores(featuredEvaluation, true)}
        ${featuredEvaluation.invalidWeights ? '<div class="inline-warning">Gewichtung unvollständig – Summe ≠ 100 %.</div>' : ""}
        <div class="eval-total"><span>Gesamtbewertung</span><div><strong>${featuredEvaluation.total === null ? "–" : n1(featuredEvaluation.total)}</strong><span>/ 5.0</span></div></div>
        ${featuredEvaluation.provisional && !featuredEvaluation.invalidWeights ? '<p class="inline-warning inline-warning-compact">Gewichtung teilweise offen – die Werte sind provisorisch.</p>' : ""}
        <div class="eval-tendency">${featuredEvaluation.tendency ? tendencyBadge(featuredEvaluation.tendency) : '<span class="hint">Noch keine Tendenz</span>'}</div>
        <p class="eval-note">${evaluationNote(featuredEvaluation)}</p>
        <a class="text-link" href="#/bewertung/${featuredProject.id}">Zur vollständigen Bewertung ${icon("arrowRight", 13)}</a>
      </div>
    </div>
  </section>

  <p class="dashboard-note">Ø Zielbeitrag über alle bewerteten Projekte: <strong>${goalsAverage === null ? "–" : pct(goalsAverage)}</strong>. Die Werte entstehen aus ${portfolioAssessments().length} ${portfolioAssessments().length === 1 ? "Projektbewertung" : "Projektbewertungen"}.</p>
  `;
}

/* Leitbild ----------------------------------------------------------------- */
function renderLeitbild() {
  const steps = [
    ["Leitbild", "Vier Säulen geben die Richtung vor und machen den Auftrag sichtbar."],
    ["Strategische Ziele", "16 Ziele übersetzen das Leitbild in konkrete, überprüfbare Aufträge."],
    ["Kriterien", "64 Bewertungsfragen machen den erwarteten Zielbeitrag vergleichbar."],
    ["Projekte", "Jedes Vorhaben wird den relevanten Zielen zugeordnet."],
    ["Entscheide", "Gewichtete Scores und eine Begründung werden nachvollziehbar dokumentiert."],
  ];

  return `
  ${pageHead(
    "Leitbild",
    "Wofür die Stadtmusik Winterthur steht – und woran Projekte gemessen werden.",
    `<a class="btn btn-primary" href="#/ziele">Strategische Ziele ansehen ${icon("arrowRight", 14)}</a>`,
  )}
  <section class="card leitbild-intro">
    <p class="lead">Die Stadtmusik Winterthur verbindet musikalische Exzellenz mit kultureller Verantwortung. Das Leitbild bündelt diesen Anspruch in vier Säulen. Sie sind der gemeinsame Kompass für Vorstand, Musikkommission und alle, die Projekte vorantreiben.</p>
    <div class="intro-facts">
      <span><strong>4</strong> Säulen</span>
      <span><strong>16</strong> strategische Ziele</span>
      <span><strong>64</strong> Bewertungskriterien</span>
      <span><strong>0–5</strong> Bewertungsskala</span>
    </div>
  </section>

  <div class="pillar-sections">${PILLARS.map(
    (pillar, index) => `<section class="pillar-section tone-${pillar.id}">
      <div class="pillar-side">
        <span class="pillar-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="pillar-side-icon">${pillarIcon(pillar.id, 24)}</span>
      </div>
      <div>
        <span class="eyebrow">${pillar.name}</span>
        <h2>${pillar.claim}</h2>
        <p class="pillar-text">${pillar.text}</p>
        <div class="purpose"><span>Zweck</span><p>${pillar.purpose}</p></div>
        <ul class="pillar-goals">${BASE_GOALS.filter((goal) => goal.pillar === pillar.id)
          .map(
            (goal) => `<li><a href="#/ziel/${goal.id}"><span>${goal.id}</span>${goal.title}</a></li>`,
          )
          .join("")}</ul>
      </div>
    </section>`,
  ).join("")}</div>

  <section class="card">
    <div class="card-head"><div><h2 class="card-title">So wirkt das Instrument</h2><p class="card-sub">Vom Leitbild zum dokumentierten Entscheid – in fünf Schritten.</p></div></div>
    <ol class="effect-flow">${steps
      .map(
        (step, index) => `<li><span class="effect-num">${index + 1}</span><h3>${step[0]}</h3><p>${step[1]}</p></li>`,
      )
      .join("")}</ol>
    <div class="scale-block">
      <div><h3>Einheitliche Bewertungsskala</h3><p>Jedes Kriterium wird mit derselben Skala beurteilt. Die Gewichtung bestimmt, wie stark es in den Zielscore einfliesst.</p></div>
      ${scaleLegend()}
    </div>
  </section>
  `;
}

/* Ziele -------------------------------------------------------------------- */
function renderZiele() {
  const achievement = achievementByPillar();
  const values = Object.values(achievement).filter((value) => value !== null);
  const average = values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : null;
  const goals = weightedGoals();
  const visible = ui.pillar === "alle" ? goals : goals.filter((goal) => goal.pillar === ui.pillar);

  return `
  ${pageHead(
    "Strategische Ziele",
    "16 Ziele in vier Säulen – die Grundlage jeder Projektbewertung.",
    `<a class="btn btn-primary" href="#/bewertung">Projekt bewerten ${icon("arrowRight", 14)}</a>`,
  )}
  ${statStrip([
    { label: "Strategische Ziele", value: goals.length },
    { label: "Kriterien", value: goals.reduce((sum, goal) => sum + goal.criteria.length, 0) },
    { label: "Offene Gewichte", value: openWeightTotal(), note: "provisorisch gewichtet" },
    { label: "Ø Zielbeitrag", value: average === null ? "–" : pct(average), note: "über alle Bewertungen" },
  ])}

  ${invalidWeightsCallout(goals)}

  <div class="toolbar">
    ${filterTabs(
      [
        { value: "alle", label: "Alle", count: goals.length },
        ...PILLAR_ORDER.map((pillarId) => ({
          value: pillarId,
          label: PILLAR_BY_ID[pillarId].name,
          tone: pillarId,
          count: goals.filter((goal) => goal.pillar === pillarId).length,
        })),
      ],
      ui.pillar,
      "pillar",
    )}
  </div>

  <div class="goal-grid">${visible
    .map((goal) => {
      const stats = goalStats(goal.id);
      const info = goalWeightInfo(goal);
      return `<a class="goal-card tone-${goal.pillar}" href="#/ziel/${goal.id}">
        <div class="goal-top">${pillarTag(goal.pillar)}${badge("Priorität " + goal.priority, goal.priority === "Hoch" ? "navy" : "neutral")}</div>
        <span class="goal-id">${goal.id}</span>
        <h2>${goal.title}</h2>
        <p class="goal-desc">${goal.desc}</p>
        <div class="goal-meta">
          <span>${goal.owner}</span>
          <span>${goal.criteria.length} Kriterien</span>
          <span>${stats.projects} ${stats.projects === 1 ? "Projekt" : "Projekte"}</span>
          ${info.invalid ? badge("Gewichtung prüfen", "red") : info.provisional ? badge("Gewichtung offen", "amber") : ""}
        </div>
        <div class="goal-foot">
          <span class="goal-score">${stats.invalid ? "Gewichtung prüfen" : stats.average === null ? "Noch nicht bewertet" : `Ø ${n1(stats.average)} / 5.0`}</span>
          <span class="goal-link">Ziel ansehen ${icon("arrowRight", 13)}</span>
        </div>
      </a>`;
    })
    .join("")}</div>

  <div class="legend-note">${progress(average === null ? 0 : average, "navy")}<span>Zielbeitrag = durchschnittlicher Zielscore (0–5) der Projekte, die dieses Ziel gewählt haben.</span></div>
  `;
}

/* Ziel-Detail -------------------------------------------------------------- */
function renderZiel(goalId) {
  const goal = weightedGoal(goalId);
  if (!goal) {
    return notFoundInline(
      "Ziel nicht gefunden",
      "Das gewählte strategische Ziel existiert nicht.",
      "#/ziele",
      "Zur Übersicht",
    );
  }
  const stats = goalStats(goalId);
  const info = goalWeightInfo(goal);
  const stateInfo = weightState(goal.criteria);
  const weights = effectiveWeights(goal.criteria);
  const related = PROJECTS.filter((project) =>
    getAssessment(project.id).goals.includes(goalId),
  );

  return `
  <div class="detail-head">
    <a class="back-link" href="#/ziele">${icon("arrowLeft", 14)} Alle strategischen Ziele</a>
    ${pageHead(
      goal.title,
      goal.desc,
      `<a class="btn btn-primary" href="#/kriterien/${goal.id}">Gewichtung bearbeiten ${icon("arrowRight", 14)}</a>`,
    )}
    <div class="detail-meta">
      <span class="mono">${goal.id}</span>
      ${pillarTag(goal.pillar)}
      ${badge("Priorität " + goal.priority, goal.priority === "Hoch" ? "navy" : "neutral")}
      ${badge("Verantwortlich: " + goal.owner, "neutral")}
      ${info.invalid ? badge("Gewichtung prüfen", "red") : ""}
    </div>
  </div>

  <div class="detail-grid">
    <section class="card">
      <div class="card-head">
        <div><h2 class="card-title">Kriterien und Bewertungsfragen</h2><p class="card-sub">Der Zielscore ist der gewichtete Mittelwert der bewerteten Kriterien.</p></div>
        ${badge(stateInfo.text, stateInfo.tone)}
      </div>
      <div class="table-wrap">
                  <table class="table table-goal-criteria">
            <thead><tr><th>Kriterium</th><th>Bewertungsfrage</th><th class="num">Gewicht</th></tr></thead>
          <tbody>${goal.criteria
            .map(
              (criterion) => `<tr>
                <td><span class="criterion-name">${criterion.name}</span>${criterion.note ? `<span class="criterion-note">${criterion.note}</span>` : ""}</td>
                <td class="table-question">${criterion.question}</td>
                <td class="num">${criterion.weight === null ? `${badge("offen", "amber")}<span class="hint block">provisorisch ${n1((weights[criterion.id] || 0) * 100)} %</span>` : `<span class="weight-value">${pct(criterion.weight)}</span>`}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table>
      </div>
    </section>

    <aside class="detail-aside">
      <section class="card">
        <div class="card-head"><h2 class="card-title">Bewertung dieses Ziels</h2></div>
        <div class="score-panel">
          <div><span class="stat-label">Durchschnitt</span><span class="score-big">${stats.average === null ? "–" : n1(stats.average)}<small>/ 5.0</small></span></div>
          <div><span class="stat-label">Bewertungen</span><span class="score-big">${stats.invalid ? "–" : stats.ratings}</span></div>
        </div>
        ${progress(stats.average === null ? 0 : (stats.average / 5) * 100, goal.pillar)}
        ${stats.invalid ? `<div class="inline-warning">Die Gewichte ergeben ${pct(info.sum)} statt 100 %. Bewertungen dieses Ziels zählen nicht in die Auswertung.</div>` : ""}
        <p class="hint">${stats.invalid ? "Bewertungen werden erst nach der Korrektur der Gewichte gezählt." : `Grundlage: ${stats.projects} ${stats.projects === 1 ? "Projektbewertung" : "Projektbewertungen"}.`}</p>
      </section>

      <section class="card">
        <div class="card-head"><h2 class="card-title">Projekte mit diesem Ziel</h2>${badge(String(related.length), "neutral")}</div>
        ${
          related.length === 0
            ? `<div class="empty-inline">${icon("folder", 17)} Noch kein Projekt ausgewählt.</div>`
            : `<ul class="related-list">${related
                .map((project) => {
                  const score = info.invalid
                    ? null
                    : goalScore(goal, getAssessment(project.id).scores);
                  return `<li><a href="#/bewertung/${project.id}">
                    <span class="related-main"><strong>${project.title}</strong>${statusBadge(project.status)}</span>
                    <span class="related-side">${info.invalid ? badge("Gewichtung prüfen", "red") : score === null ? "–" : n1(score)}${icon("chevronRight", 12)}</span>
                  </a></li>`;
                })
                .join("")}</ul>`
        }
      </section>

      <section class="card">
        <div class="card-head"><h2 class="card-title">Gewichtung</h2></div>
        <p class="hint">${info.invalid ? `Die Gewichte ergeben ${pct(info.sum)} statt 100 %. Korrigiere sie, damit die Bewertung dieses Ziels zählt.` : info.open > 0 ? `Für dieses Ziel sind ${info.open} von ${goal.criteria.length} Gewichten noch offen. Das Instrument rechnet bis zur Festlegung provisorisch.` : "Alle Gewichte dieses Ziels sind definiert und ergeben zusammen 100 %."}</p>
        <a class="text-link" href="#/kriterien/${goal.id}">Gewichte im Detail ansehen ${icon("arrowRight", 13)}</a>
      </section>
    </aside>
  </div>
  `;
}

/* Kriterien ---------------------------------------------------------------- */
function weightState(criteria) {
  const info = weightInfo(criteria);
  if (info.invalid) {
    return {
      tone: "red",
      text: `${info.open > 0 ? `${info.open} offen · ` : ""}Summe ${pct(info.sum)}`,
    };
  }
  if (info.open > 0) {
    return { tone: "amber", text: `${info.open} offen · Summe ${pct(info.sum)}` };
  }
  return { tone: "green", text: "Summe 100 %" };
}

function renderKriterien(goalId) {
  const goals = weightedGoals();
  const focus = goalId ? goals.find((goal) => goal.id === goalId) : null;
  if (goalId && !focus) {
    return notFoundInline(
      "Ziel nicht gefunden",
      "Das gewählte strategische Ziel existiert nicht.",
      "#/kriterien",
      "Alle Kriterien ansehen",
    );
  }

  let visible = focus ? [focus] : goals;
  if (!focus && ui.pillar !== "alle") {
    visible = visible.filter((goal) => goal.pillar === ui.pillar);
  }
  const totalCriteria = goals.reduce((sum, goal) => sum + goal.criteria.length, 0);
  const open = openWeightTotal();

  return `
  ${pageHead(
    "Kriterien und Gewichtung",
    "64 Fragen machen den Zielbeitrag vergleichbar. Die Gewichte bestimmen, was zählt.",
    `<span class="saved-hint">${icon("check", 13)} Änderungen werden automatisch gespeichert</span>`,
  )}

  ${invalidWeightsCallout(goals)}

  <div class="callout" id="open-weights-callout">${icon("info", 18)}<div>
    <strong>${open > 0 ? `${open} von ${totalCriteria} Gewichten sind noch offen` : `Alle ${totalCriteria} Gewichte sind festgelegt`}</strong>
    <p>${open > 0 ? "Die Review-Fassung lässt alle vier Finanzziele ganz oder teilweise ungewichtet. Das Instrument rechnet bis zur Festlegung provisorisch: Offene Kriterien teilen sich den verbleibenden Anteil. Ein leeres Feld bedeutet «offen»." : "Jedes Kriterium hat nun ein Gewicht. Prüfe, ob die Gewichte jedes Ziels zusammen 100 % ergeben; bei einer abweichenden Summe setzt das Instrument die Auswertung aus."}</p>
  </div></div>

  ${
    focus
      ? `<div class="filter-chip">${pillarTag(focus.pillar)}<span class="mono">${focus.id}</span><strong>${focus.title}</strong><a href="#/kriterien">Filter aufheben</a></div>`
      : ""
  }

  ${
    focus
      ? ""
      : `<div class="toolbar">${filterTabs(
          [
            { value: "alle", label: "Alle" },
            ...PILLAR_ORDER.map((pillarId) => ({
              value: pillarId,
              label: PILLAR_BY_ID[pillarId].name,
              tone: pillarId,
            })),
          ],
          ui.pillar,
          "pillar",
        )}</div>`
  }

  <div class="weight-groups">${visible
    .map((goal) => {
      const stateInfo = weightState(goal.criteria);
      const effective = effectiveWeights(goal.criteria);
      const base = GOAL_BY_ID[goal.id];
      const changed = base.criteria.some(
        (criterion) => criterion.weight !== goal.criteria.find((item) => item.id === criterion.id).weight,
      );
      return `<section class="card weight-group tone-${goal.pillar}">
        <div class="card-head">
          <div class="weight-title"><span class="mono">${goal.id}</span><h2 class="card-title">${goal.title}</h2></div>
          <div class="weight-actions">${badge(stateInfo.text, stateInfo.tone)}${changed ? `<button type="button" class="text-btn" data-action="reset-weights" data-goal="${goal.id}">${icon("rotate", 12)} Zurücksetzen</button>` : ""}</div>
        </div>
        <div class="table-wrap">
          <table class="table weight-table">
            <thead><tr><th>Kriterium</th><th>Bewertungsfrage</th><th class="num">Gewicht</th></tr></thead>
            <tbody>${goal.criteria
              .map(
                (criterion) => `<tr>
                  <td><span class="criterion-name">${criterion.name}</span>${criterion.note ? `<span class="criterion-note">${criterion.note}</span>` : ""}</td>
                  <td class="table-question">${criterion.question}</td>
                  <td class="num"><div class="weight-cell">
                    <label class="weight-field"><input type="number" min="0" max="100" step="5" value="${criterion.weight === null ? "" : criterion.weight}" placeholder="offen" data-weight="${criterion.id}" aria-label="Gewicht für ${esc(criterion.name)}"><span>%</span></label>
                    ${criterion.weight === null ? `<span class="hint">provisorisch ${n1((effective[criterion.id] || 0) * 100)} %</span>` : ""}
                  </div></td>
                </tr>`,
              )
              .join("")}</tbody>
          </table>
        </div>
      </section>`;
    })
    .join("")}</div>

  <section class="card note-card">
    <div class="card-head"><h2 class="card-title">Hinweise zur Bewertung</h2></div>
    <ul class="note-list">
      <li><strong>Gewichtssumme:</strong> Ein Ziel zählt nur, wenn seine Gewichte zusammen 100 % ergeben. Eine rote Summe setzt die Auswertung und den Entscheid aus, bis die Summe stimmt.</li>
      <li><strong>Angepasste Formulierungen:</strong> «Schonung von Reserven und Liquidität» und «Tragbare Folgekosten» waren in der Review-Fassung invers formuliert. Eine hohe Belastung wäre dort als hoher Beitrag gewertet worden; das Instrument dreht die Polarität deshalb um.</li>
      <li><strong>Offene Gewichte:</strong> Bis zur Festlegung durch den Vorstand verteilt das Instrument den offenen Anteil gleichmässig auf die betroffenen Kriterien.</li>
    </ul>
  </section>
  `;
}

/* Projekte ----------------------------------------------------------------- */
function renderProjekte() {
  const evaluated = PROJECTS.filter((project) => state.assessments[project.id]).length;
  const decided = Object.values(state.assessments).filter(
    (assessment) => assessment.status === "Entschieden",
  ).length;
  const visible =
    ui.status === "alle"
      ? PROJECTS
      : PROJECTS.filter((project) => project.status === ui.status);

  return `
  ${pageHead(
    "Projekte",
    "14 Vorhaben im Portfolio – bewertet gegen die strategischen Ziele.",
    `<a class="btn btn-primary" href="#/bewertung">Bewertung starten ${icon("arrowRight", 14)}</a>`,
  )}
  ${statStrip([
    { label: "Projekte", value: PROJECTS.length },
    { label: "In Prüfung", value: PROJECTS.filter((p) => p.status === "In Prüfung").length },
    { label: "Bewertungen", value: evaluated },
    { label: "Entschieden", value: decided },
  ])}

  <div class="toolbar">
    ${filterTabs(
      [
        { value: "alle", label: "Alle", count: PROJECTS.length },
        ...STATUS_ORDER.map((status) => ({
          value: status,
          label: status,
          count: PROJECTS.filter((project) => project.status === status).length,
        })),
      ],
      ui.status,
      "status",
    )}
  </div>

  <section class="card">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Projekt</th><th>Kategorie</th><th>Status</th><th>Bewertung</th><th class="num">Budget</th><th>Nächster Meilenstein</th><th>Frist</th><th></th></tr></thead>
        <tbody>${visible
          .map((project) => {
            const exists = Boolean(state.assessments[project.id]);
            const evaluation = exists ? assessmentFor(project.id).evaluation : null;
            return `<tr>
              <td><a class="table-link" href="#/bewertung/${project.id}">${project.title}</a><span class="table-sub">${project.id}</span></td>
              <td class="table-muted">${project.category}</td>
              <td>${statusBadge(project.status)}</td>
              <td>${!evaluation ? '<span class="table-muted">Nicht bewertet</span>' : evaluation.invalidWeights ? `<span class="evaluation-cell">${badge("Gewichtung prüfen", "red")}</span>` : evaluation.total !== null ? `<span class="evaluation-cell"><strong>${n1(evaluation.total)}</strong>${badge(esc(state.assessments[project.id].status), state.assessments[project.id].status === "Entschieden" ? "green" : "neutral")}</span>` : '<span class="table-muted">Nicht bewertet</span>'}</td>
              <td class="num">${chf(project.budget)}</td>
              <td class="table-muted">${project.milestone}</td>
              <td class="table-muted">${project.deadline ? dateShort(project.deadline) : "–"}</td>
              <td><a class="row-arrow" href="#/bewertung/${project.id}" aria-label="${esc(project.title)} öffnen">${icon("chevronRight", 15)}</a></td>
            </tr>`;
          })
          .join("")}</tbody>
      </table>
    </div>
  </section>
  <p class="page-note">Budgets, Fristen und Meilensteine sind Demoangaben.</p>
  `;
}
