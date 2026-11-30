/* Bewertung, Entscheide, weitere Seiten, Routing und Ereignisse. */

const collapsedCriterionBlocks = new Set();

function renderBewertung(projectId) {
  const project = isKnownProject(projectId) ? PROJECT_BY_ID[projectId] : null;
  if (!project) return renderBewertungPicker(Boolean(projectId));
  return renderEvaluator(project);
}

function renderBewertungPicker(notFound) {
  const processSteps = [
    "Projekt",
    "Strategische Ziele wählen",
    "Kriterien automatisch anzeigen",
    "Bewertung 0–5",
    "Gewichtung anwenden",
    "Gesamtscore berechnen",
    "Entscheid dokumentieren",
  ];

  return `
  ${pageHead(
    "Projektbewertung",
    "Wähle ein Projekt und prüfe seinen Beitrag zu den strategischen Zielen.",
  )}
  ${
    notFound
      ? `<div class="callout">${icon("info", 18)}<div><strong>Projekt nicht gefunden</strong><p>Das gewählte Projekt existiert nicht. Wähle unten ein Projekt.</p></div></div>`
      : ""
  }

  <section class="card process-card">
    <div class="card-head"><div><h2 class="card-title">Der Weg zur Bewertung</h2><p class="card-sub">Sieben Schritte – vom Projekt bis zum dokumentierten Entscheid.</p></div></div>
    <ol class="process-strip">${processSteps
      .map(
        (step, index) => `<li><span class="process-num">${index + 1}</span>${step}</li>`,
      )
      .join("")}</ol>
  </section>

  <section class="card">
    <div class="card-head"><div><h2 class="card-title">Projekt auswählen</h2><p class="card-sub">Bewertungen lassen sich jederzeit wieder öffnen; Entwürfe werden automatisch gespeichert.</p></div></div>
    <div class="picker-list">${PROJECTS.map((project) => {
      const exists = Boolean(state.assessments[project.id]);
      const evaluation = exists ? assessmentFor(project.id).evaluation : null;
      return `<a class="picker-row" href="#/bewertung/${project.id}">
        <i class="picker-dot" style="background:${STATUS_META[project.status].color}"></i>
        <span class="picker-main"><strong>${project.title}</strong><small>${project.id} · ${project.category} · ${chf(project.budget)}</small></span>
        <span class="picker-status">${statusBadge(project.status)}</span>
        <span class="picker-eval">${
          !evaluation
            ? '<span class="hint">Noch nicht bewertet</span>'
            : evaluation.invalidWeights
              ? badge("Gewichtung prüfen", "red")
              : evaluation.total !== null
                ? `<strong>${n1(evaluation.total)}</strong><span>/ 5.0</span>${badge(esc(state.assessments[project.id].status), state.assessments[project.id].status === "Entschieden" ? "green" : "neutral")}`
                : '<span class="hint">Noch nicht bewertet</span>'
        }</span>
        <span class="picker-arrow">${icon("chevronRight", 15)}</span>
      </a>`;
    }).join("")}</div>
  </section>
  `;
}

function stepperHTML(project, assessment, goals, evaluation) {
  const steps = [
    { label: "Projekt", done: true, hint: project.id },
    { label: "Ziele", done: goals.length > 0, hint: `${goals.length} gewählt` },
    { label: "Kriterien", done: goals.length > 0, hint: `${evaluation.criteriaCount} automatisch` },
    { label: "Bewertung", done: evaluation.complete, hint: `${evaluation.rated} / ${evaluation.criteriaCount}` },
    {
      label: "Gewichtung",
      done: goals.length > 0 && !evaluation.provisional && !evaluation.invalidWeights,
      caution: goals.length > 0 && (evaluation.provisional || evaluation.invalidWeights),
      hint:
        goals.length === 0
          ? "–"
          : evaluation.invalidWeights
            ? "Summe ≠ 100 %"
            : evaluation.provisional
              ? "offen"
              : "definiert",
    },
    { label: "Gesamtscore", done: evaluation.total !== null, hint: evaluation.total === null ? "–" : n1(evaluation.total) },
    { label: "Entscheid", done: assessment.status === "Entschieden", hint: assessment.status },
  ];
  const current = steps.findIndex((step) => !step.done);

  return `<section class="card stepper-card" id="stepper"><ol class="stepper">${steps
    .map(
      (step, index) => `<li class="stepper-step${step.done ? " is-done" : ""}${step.caution ? " is-caution" : ""}${index === current ? " is-current" : ""}"${index === current ? ' aria-current="step"' : ""}>
        <span class="stepper-marker">${step.done ? icon("check", 12) : index + 1}</span>
        <span class="stepper-text"><span class="stepper-label">${step.label}</span><span class="stepper-hint">${step.hint}</span></span>
      </li>`,
    )
    .join("")}</ol></section>`;
}

function renderEvaluator(project) {
  const { assessment, goals, evaluation } = assessmentFor(project.id);

  return `
  <div class="detail-head">
    <a class="back-link" href="#/bewertung">${icon("arrowLeft", 14)} Projekt wählen</a>
    <div class="page-head">
      <div><h1 class="page-title">Projektbewertung</h1><p class="page-subtitle">${project.title} · ${project.id}</p></div>
      <div class="page-head-actions">
        <select class="select" data-project-select aria-label="Projekt wechseln">${PROJECTS.map(
          (item) => `<option value="${item.id}"${item.id === project.id ? " selected" : ""}>${item.title}</option>`,
        ).join("")}</select>
      </div>
    </div>
  </div>

  ${
    ui.flash === project.id
      ? `<div class="success-banner">${icon("check", 15)}<span>Entscheid dokumentiert. <a href="#/entscheide">Im Archiv ansehen</a></span></div>`
      : ""
  }

  ${stepperHTML(project, assessment, goals, evaluation)}

  <div class="evaluator-layout">
    <div class="evaluator-main">
      ${renderGoalsCard(project, assessment)}
      ${renderCriteriaCard(project, assessment, goals, evaluation)}
    </div>
    <aside class="evaluator-aside">
      ${renderProjectCard(project)}
      <div class="card" id="eval-summary">${summaryInner(project.id, assessment, goals, evaluation)}</div>
    </aside>
  </div>
  `;
}

function renderGoalsCard(project, assessment) {
  return `<section class="card">
    <div class="card-head">
      <div><h2 class="card-title">Strategische Ziele</h2><p class="card-sub">Wähle die Ziele, zu denen das Projekt beiträgt. Die Kriterien erscheinen automatisch.</p></div>
      ${badge(assessment.goals.length + " Ziele gewählt", assessment.goals.length > 0 ? "navy" : "amber")}
    </div>
    <div class="goal-picker">${PILLAR_ORDER.map((pillarId) => {
      const pillarGoals = BASE_GOALS.filter((goal) => goal.pillar === pillarId);
      const selected = pillarGoals.filter((goal) => assessment.goals.includes(goal.id));
      const allSelected = selected.length === pillarGoals.length;
      return `<div class="goal-group tone-${pillarId}">
        <div class="goal-group-head">
          ${pillarTag(pillarId)}
          <span class="goal-group-count">${selected.length}/${pillarGoals.length}</span>
          <button type="button" class="text-btn" data-action="select-pillar" data-project="${project.id}" data-pillar="${pillarId}" data-select="${allSelected ? "0" : "1"}">${allSelected ? "Keine" : "Alle"}</button>
        </div>
        ${pillarGoals
          .map((goal) => {
            const isSelected = assessment.goals.includes(goal.id);
            return `<label class="goal-option${isSelected ? " is-selected" : ""}">
              <input type="checkbox" data-goal-toggle data-project="${project.id}" data-goal="${goal.id}"${isSelected ? " checked" : ""}>
              <span class="goal-box">${icon("check", 10)}</span>
              <span class="goal-text"><span class="goal-code">${goal.id}</span><span>${goal.title}</span></span>
              <span class="goal-count">${isSelected ? goal.criteria.length : ""}</span>
            </label>`;
          })
          .join("")}
      </div>`;
    }).join("")}</div>
  </section>`;
}

function renderCriteriaCard(project, assessment, goals, evaluation) {
  return `<section class="card">
    <div class="card-head">
      <div><h2 class="card-title">Kriterien und Bewertung</h2><p class="card-sub">0 = kein Beitrag, 5 = sehr hoch. Die Gewichtung wird automatisch angewendet.</p></div>
      <span class="criteria-progress" id="criteria-progress" aria-live="polite"><strong>${evaluation.rated}/${evaluation.criteriaCount}</strong> bewertet</span>
    </div>
    <div class="criteria-toolbar">
      ${scaleLegend()}
      ${evaluation.invalidWeights ? `<span class="inline-warning inline-warning-compact">Gewichtung fehlerhaft – <a href="#/kriterien">Summe 100 % prüfen</a></span>` : evaluation.provisional ? `<span class="inline-warning inline-warning-compact">Gewichtung offen – <a href="#/kriterien">provisorisch gewichtet</a></span>` : ""}
    </div>
    ${
      goals.length === 0
        ? `<div class="empty-state"><div class="empty-icon">${icon("sliders", 24)}</div><h3>Noch keine Ziele gewählt</h3><p>Sobald du ein strategisches Ziel auswählst, erscheinen hier seine Kriterien.</p></div>`
        : `<div class="criterion-blocks">${goals
            .map((goal) => {
              const info = goalWeightInfo(goal);
              const score = info.invalid ? null : goalScore(goal, assessment.scores);
              const collapsed = collapsedCriterionBlocks.has(`${project.id}:${goal.id}`);
              return `<details class="criterion-block tone-${goal.pillar}" data-project="${project.id}" data-goal="${goal.id}"${collapsed ? "" : " open"}>
                <summary class="criterion-head">
                  <span class="criterion-heading"><span class="criterion-id">${goal.id}</span><span class="criterion-title-text" role="heading" aria-level="3">${goal.title}</span></span>
                  <span class="criterion-head-meta">
                    ${info.invalid ? badge("Gewichtung ungültig", "red") : info.provisional ? badge("Gewichtung offen", "amber") : ""}
                    <span class="criterion-score" data-goal-score="${goal.id}">${score === null ? "–" : `${n1(score)}<small>/ 5.0</small>`}</span>
                  </span>
                  <span class="criterion-chevron" aria-hidden="true">${icon("chevronDown", 18)}</span>
                </summary>
                <div class="criterion-list">${goal.criteria
                  .map(
                    (criterion) => `<div class="criterion-row">
                      <div class="criterion-info">
                        <div class="criterion-title"><span>${criterion.name}</span><span class="weight-tag${criterion.weight === null ? " is-open" : ""}">${criterion.weight === null ? "Gewicht offen" : pct(criterion.weight)}</span></div>
                        <p>${criterion.question}</p>
                        ${criterion.note ? `<p class="criterion-note">${criterion.note}</p>` : ""}
                      </div>
                      <div class="rating" role="radiogroup" aria-label="${esc(criterion.name)}">
                        ${SCALE.map(
                          (step) => `<label class="rating-opt" title="${step.value} – ${step.label}">
                            <input type="radio" name="rating-${criterion.id}" value="${step.value}"${assessment.scores[criterion.id] === step.value ? " checked" : ""} data-score data-project="${project.id}" data-criterion="${criterion.id}" aria-label="${step.value} – ${step.label}">
                            <span>${step.value}</span>
                          </label>`,
                        ).join("")}
                      </div>
                    </div>`,
                  )
                  .join("")}</div>
              </details>`;
            })
            .join("")}</div>`
    }
  </section>`;
}

function renderProjectCard(project) {
  return `<section class="card project-card">
    <div class="project-card-head">${badge(project.id, "neutral")}${statusBadge(project.status)}</div>
    <h2>${project.title}</h2>
    <p>${project.desc}</p>
    <dl class="meta-list stacked">
      <div><dt>Kategorie</dt><dd>${project.category}</dd></div>
      <div><dt>Verantwortlich</dt><dd>${project.owner}</dd></div>
      <div><dt>Budget</dt><dd>${chf(project.budget)}</dd></div>
      <div><dt>Frist</dt><dd>${project.deadline ? dateShort(project.deadline) : "–"}</dd></div>
    </dl>
    <a class="text-link" href="#/projekte">Projektübersicht ${icon("arrowRight", 13)}</a>
  </section>`;
}

function summaryInner(projectId, assessment, goals, evaluation) {
  const blockedByWeights = evaluation.invalidWeights;
  const invalidGoal = goals.find((goal) => goalWeightInfo(goal).invalid);
  const invalidReason =
    invalidGoal && invalidGoal.criteria.some((criterion) => criterion.weight === null)
      ? "Bei mindestens einem Ziel sind Gewichte offen, obwohl bereits 100 % oder mehr vergeben sind."
      : "Mindestens ein gewähltes Ziel ist vollständig, aber nicht mit 100 % gewichtet.";
  const archivedDecision = state.decisions
    .filter((decision) => decision.projectId === projectId)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const drift = decisionSnapshotState(
    archivedDecision,
    assessment,
    goals,
    evaluation,
  );
  const driftReasons = [
    drift.weightsChanged ? "Gewichte" : "",
    drift.goalsChanged ? "Ziele" : "",
    drift.scoresChanged ? "Bewertungen" : "",
    drift.scoreChanged ? "Score" : "",
  ]
    .filter(Boolean)
    .join(", ");
  return `
    <div class="card-head">
      <div><h2 class="card-title">Auswertung</h2></div>
      ${badge(esc(assessment.status), assessment.status === "Entschieden" ? "green" : "neutral")}
    </div>
    ${pillarScores(evaluation)}
    <div class="eval-total"><span>Gesamtbewertung</span><div><strong>${evaluation.total === null ? "–" : n1(evaluation.total)}</strong><span>/ 5.0</span></div></div>
    ${drift.stale ? `<div class="inline-warning">Die Bewertungsgrundlage hat sich seit dem Entscheid geändert (${driftReasons}). Der archivierte Entscheid bleibt unverändert (${n1(archivedDecision.score)} / 5.0).</div>` : ""}
    <div class="eval-tendency">${evaluation.tendency ? tendencyBadge(evaluation.tendency) : '<span class="hint">Noch keine Tendenz</span>'}</div>
    <p class="eval-note">${evaluationNote(evaluation)}</p>
    <div class="completion">
      <div class="completion-label"><span>Kriterien bewertet</span><strong>${evaluation.rated} / ${evaluation.criteriaCount}</strong></div>
      ${progress(evaluation.criteriaCount > 0 ? (evaluation.rated / evaluation.criteriaCount) * 100 : 0)}
    </div>
    ${blockedByWeights ? `<div class="inline-warning">${invalidReason} <a href="#/kriterien">Gewichte korrigieren</a></div>` : evaluation.provisional ? `<div class="inline-warning">Die Gewichtung ist teilweise offen. <a href="#/kriterien">Gewichte festlegen</a></div>` : ""}
    <button type="button" class="btn btn-primary btn-block" data-action="open-decision" data-project="${projectId}"${evaluation.complete && !blockedByWeights ? "" : " disabled"}>${assessment.status === "Entschieden" ? "Entscheid erneut dokumentieren" : "Entscheid dokumentieren"}</button>
    ${blockedByWeights ? `<p class="hint">Ein Entscheid ist erst möglich, wenn die Gewichte jedes gewählten Ziels zusammen 100 % ergeben.</p>` : !evaluation.complete ? `<p class="hint">${evaluation.criteriaCount === 0 ? "Wähle mindestens ein strategisches Ziel, um die Bewertung zu starten." : `Bewerte alle ${evaluation.criteriaCount} Kriterien, um den Entscheid dokumentieren zu können.`}</p>` : ""}
    ${assessment.status === "Entschieden" ? `<p class="saved-hint">${icon("check", 12)} Entschieden. Änderungen an Zielen oder Bewertungen öffnen die Bewertung wieder als Entwurf; globale Gewichtsänderungen markieren den Entscheid als abweichend.</p>` : ""}
    <details class="method"><summary>Wie wird gerechnet?</summary><p>Zielscore = Summe (Gewicht × Bewertung) / Summe der Gewichte. Säulenscore = Mittel der bewerteten Ziele. Gesamtscore = Mittel der vier Säulen; nicht bewertete Säulen werden ausgelassen. Ab 3.5 gilt «Durchführen», ab 2.5 «Überarbeiten».</p></details>
    <span class="last-saved">${storageAvailable ? `Automatisch gespeichert · ${dateStamp(assessment.updated)}` : "Speicher nicht verfügbar – Änderungen bleiben nur in dieser Sitzung."}</span>
  `;
}

function openDecisionDialog(projectId) {
  if (!isKnownProject(projectId)) return;
  const { assessment, evaluation } = assessmentFor(projectId);
  const dialog = document.getElementById("decision-dialog");
  const form = document.getElementById("decision-form");
  if (
    !dialog ||
    !form ||
    !evaluation.complete ||
    evaluation.total === null ||
    evaluation.invalidWeights
  ) {
    return;
  }

  form.dataset.project = projectId;
  document.getElementById("dialog-subtitle").textContent = `${PROJECT_BY_ID[projectId].title} · ${n1(evaluation.total)} / 5.0`;
  document.getElementById("dialog-rationale").value = evaluationNote(evaluation);
  document.getElementById("dialog-summary").innerHTML =
    pillarScores(evaluation, true) +
    (evaluation.provisional
      ? '<p class="hint">Die Gewichtung ist teilweise offen. Der Entscheid wird als provisorisch archiviert.</p>'
      : "");

  const suggested = evaluation.tendency || "Überarbeiten";
  form.querySelectorAll('input[name="tendency"]').forEach((radio) => {
    radio.checked = radio.value === suggested;
  });

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
  setTimeout(() => document.getElementById("dialog-rationale").focus(), 40);
}

function closeDecisionDialog() {
  const dialog = document.getElementById("decision-dialog");
  if (!dialog) return;
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

function setDataStatus(message, isError) {
  const status = document.getElementById("data-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", Boolean(isError));
  status.classList.toggle("is-ok", Boolean(message) && !isError);
}

function openDataDialog() {
  const dialog = document.getElementById("data-dialog");
  if (!dialog) return;
  setDataStatus("");
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDataDialog() {
  const dialog = document.getElementById("data-dialog");
  if (!dialog) return;
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

function downloadBackup() {
  const filename = `fuehrungsinstrument-${new Date().toISOString().slice(0, 10)}.json`;
  const json = backupJson();
  const link = document.createElement("a");
  link.download = filename;
  link.rel = "noopener";
  if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === "function") {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } else {
    link.href = `data:application/json;charset=utf-8,${encodeURIComponent(json)}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
  setDataStatus(`Sicherung erstellt: ${filename}`, false);
}

function importBackup(text) {
  const result = parseBackup(text);
  if (!result.ok) return result;
  if (typeof window.confirm === "function") {
    const confirmed = window.confirm(
      "Der Import ersetzt alle aktuellen Bewertungen, Gewichte und Entscheide. Fortfahren?",
    );
    if (!confirmed) return { ok: false, error: "Import abgebrochen." };
  }

  const previous = state;
  const previousRecovery = storageRecovery;
  storageRecovery = false;
  state = result.state;
  const message = `Daten importiert: ${Object.keys(state.assessments).length} Bewertungen, ${state.decisions.length} Entscheide.`;
  ui.notice = message;
  try {
    render();
  } catch (error) {
    state = previous;
    storageRecovery = previousRecovery;
    ui.notice = null;
    save();
    try {
      render();
    } catch (restoreError) {
      /* Der vorherige Stand ist bereits wiederhergestellt. */
    }
    return {
      ok: false,
      error: "Der importierte Stand konnte nicht dargestellt werden. Der bisherige Stand bleibt erhalten.",
    };
  }
  save();
  closeDataDialog();
  return { ok: true, message };
}

function readBackupFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const result = importBackup(String(reader.result || ""));
    if (!result.ok) setDataStatus(result.error, true);
  };
  reader.onerror = () => setDataStatus("Die Datei konnte nicht gelesen werden.", true);
  reader.readAsText(file);
}

/* Entscheide --------------------------------------------------------------- */
function renderEntscheide() {
  const decisions = [...state.decisions].sort((a, b) => b.date.localeCompare(a.date));
  const average = decisions.length
    ? decisions.reduce((sum, decision) => sum + decision.score, 0) / decisions.length
    : null;
  const approved = decisions.filter((decision) => decision.tendency === "Durchführen").length;

  return `
  ${pageHead(
    "Entscheide",
    "Jede Bewertung endet mit einem nachvollziehbar dokumentierten Beschluss.",
    `<a class="btn btn-primary" href="#/bewertung">Neue Bewertung ${icon("arrowRight", 14)}</a>`,
  )}
  ${statStrip([
    { label: "Dokumentierte Entscheide", value: decisions.length },
    { label: "Ø Gesamtscore", value: average === null ? "–" : n1(average), small: "/ 5.0" },
    { label: "Durchführen", value: approved },
    { label: "Überarbeiten", value: decisions.filter((decision) => decision.tendency === "Überarbeiten").length },
  ])}

  ${
    decisions.length === 0
      ? `<section class="card">${emptyState("Noch keine Entscheide", "Sobald eine Bewertung abgeschlossen und dokumentiert ist, erscheint der Entscheid hier.", '<a class="btn btn-primary" href="#/bewertung">Projekt bewerten</a>')}</section>`
      : `<div class="decision-grid">${decisions
          .map((decision) => {
            const live = assessmentFor(decision.projectId);
            const drift = decisionSnapshotState(
              decision,
              live.assessment,
              live.goals,
              live.evaluation,
            );
            const archivedGoals = snapshotGoalScores(decision);
            return `<article class="card decision-card">
              <div class="decision-head"><span class="decision-date">${dateLong(decision.date)} · archiviert</span>${badge(esc(decision.id), "neutral")}</div>
              <div class="decision-title"><h2>${esc(decision.projectTitle)}</h2><span class="decision-score">${n1(decision.score)}<small>/ 5.0</small></span></div>
              <div class="decision-badges">${tendencyBadge(decision.tendency)}${decision.provisional ? badge("Gewichtung provisorisch", "amber") : ""}${drift.stale ? badge("Bewertung abweichend", "amber") : ""}</div>
              <p class="decision-rationale">${esc(decision.rationale)}</p>
              <div class="decision-pillars">${PILLAR_ORDER.filter((pillar) => decision.pillars[pillar] !== undefined && decision.pillars[pillar] !== null)
                .map(
                  (pillar) => `<span class="pillar-chip tone-${pillar}">${PILLAR_BY_ID[pillar].name} <strong>${n2(decision.pillars[pillar])}</strong></span>`,
                )
                .join("")}</div>
              ${archivedGoals.length > 0 ? `<details class="decision-archive"><summary>Archivierte Zielwerte (${archivedGoals.length})</summary><ul>${archivedGoals
                .map(
                  (goal) => `<li><span class="mono">${goal.id}</span><span>${goal.title}</span><strong>${goal.score === null ? "–" : n2(goal.score)}</strong></li>`,
                )
                .join("")}</ul><p class="hint">Berechnet aus den beim Entscheid gespeicherten Bewertungen und Gewichten; Werte auf zwei Dezimalstellen gerundet.</p></details>` : ""}
              <div class="decision-foot"><span>${decision.goals ? `${decision.goals.length} Ziele · ` : ""}Dokumentiert durch ${esc(decision.by)}</span><a href="#/bewertung/${esc(decision.projectId)}" title="Öffnet die aktuelle Bewertung, nicht den archivierten Stand">Aktuelle Bewertung ${icon("arrowRight", 12)}</a></div>
            </article>`;
          })
          .join("")}</div>`
  }
  `;
}

/* Kontakte ----------------------------------------------------------------- */
function renderKontakte() {
  return `
  ${pageHead("Kontakte", "Demo-Funktionsadressen und Zuständigkeiten für die Umsetzung der Strategie.")}
  <div class="contact-grid">${CONTACTS.map(
    (contact) => `<section class="card contact-card">
      <div class="contact-head"><span class="contact-avatar">${contact.role.slice(0, 1)}</span><div><h2>${contact.role}</h2>${badge(contact.unit, "neutral")}</div></div>
      <ul class="contact-list">${contact.tasks.map((task) => `<li>${task}</li>`).join("")}</ul>
      <a class="contact-mail" href="mailto:${contact.email}">${icon("mail", 13)} ${contact.email}</a>
      <div class="contact-goals">${contact.goals
        .map(
          (goalId) => `<a class="goal-ref tone-${GOAL_BY_ID[goalId].pillar}" href="#/ziel/${goalId}" title="${esc(GOAL_BY_ID[goalId].title)}">${goalId}</a>`,
        )
        .join("")}</div>
    </section>`,
  ).join("")}</div>
  <p class="page-note">Die Zuständigkeiten folgen der Organisationsstruktur. Für Projektanträge ist jeweils das federführende Ressort zuständig; strategische Entscheide liegen beim Vorstand. Alle Funktionsadressen sind Demo-Werte auf example.org und keine echten Kontaktangaben.</p>
  `;
}

/* Organisation ------------------------------------------------------------- */
function renderOrganisation() {
  return `
  ${pageHead("Organisation", "Wer entscheidet, wer setzt um – und welche Ziele wo verantwortet werden.")}
  <section class="card assembly-card">
    <span class="assembly-icon">${icon("users", 22)}</span>
    <div><span class="eyebrow">Oberstes Organ</span><h2>Mitgliederversammlung</h2><p>Beschliesst Statuten, Jahresrechnung und die strategische Ausrichtung. Der Vorstand legt ihr die bewerteten Projekte und Entscheide vor.</p></div>
    ${badge("1× jährlich", "navy")}
  </section>
  <div class="org-connector"></div>
  <div class="org-grid">${ORG_UNITS.map(
    (unit) => {
      const owner = unit.name === "Vorstand" ? "Vorstand" : unit.name === "Musikkommission" ? "MuKo" : null;
      const ownedGoals = owner ? BASE_GOALS.filter((goal) => goal.owner === owner) : [];
      return `<section class="card org-card">
        <div class="org-head"><span class="org-icon">${icon(unit.name === "Musikkommission" ? "music" : unit.name === "Ressorts" ? "network" : "landmark", 20)}</span><div><h2>${unit.name}</h2><span>${unit.members} Mitglieder · Leitung ${unit.lead}</span></div></div>
        <p>${unit.mandate}</p>
        ${ownedGoals.length > 0 ? `<div class="org-goals"><span class="eyebrow">Zuständig für</span><div>${ownedGoals.map((goal) => `<a href="#/ziel/${goal.id}">${goal.id}</a>`).join("")}</div></div>` : `<div class="org-goals"><span class="eyebrow">Umsetzung</span><p class="hint">Setzt die Beschlüsse um und liefert die Bewertungsgrundlagen.</p></div>`}
      </section>`;
    },
  ).join("")}</div>
  <section class="card governance-card">
    <div class="card-head"><div><h2 class="card-title">Beschlusswege</h2><p class="card-sub">So kommt ein Projekt vom Antrag zum dokumentierten Entscheid.</p></div></div>
    <ol class="governance-steps">
      <li><span>1</span><div><h3>Antrag</h3><p>Das federführende Ressort reicht das Projekt mit Budget und Zielsetzung ein.</p></div></li>
      <li><span>2</span><div><h3>Bewertung</h3><p>Vorstand oder Musikkommission wählen die relevanten Ziele und bewerten die Kriterien.</p></div></li>
      <li><span>3</span><div><h3>Beschluss</h3><p>Der Entscheid wird mit Score, Tendenz und Begründung im Archiv festgehalten.</p></div></li>
    </ol>
  </section>
  `;
}

/* Dokumente ---------------------------------------------------------------- */
function renderDokumente() {
  const categories = ["Leitbild & Strategie", "Reglemente", "Projekte", "Protokolle"];
  const statusTone = { Aktuell: "green", "In Review": "amber", Entwurf: "neutral" };

  return `
  ${pageHead("Dokumente", "Grundlagen, Reglemente und Arbeitspapiere des Führungsinstruments.")}
  <section class="card review-panel">
    <div class="review-head">
      <div>
        ${badge("Review-Fassung", "amber")}
        <h2>Analyse der Anhänge</h2>
        <p>Die Review-Fassung «Leitbild, strategische Ziele und Bewertungskriterien» ist die Grundlage des Instruments. Vier Befunde aus dieser Fassung prägen den Aufbau – und den Arbeitsvorrat des Vorstands.</p>
      </div>
      <div class="review-facts">
        <span><strong>4</strong> Säulen</span>
        <span><strong>16</strong> Ziele</span>
        <span><strong>64</strong> Kriterien</span>
        <span><strong>${openWeightTotal()}</strong> offene Gewichte</span>
      </div>
    </div>
    <div class="review-findings">${REVIEW_FINDINGS.map(
      (finding) => `<article><h3>${finding.title}</h3><p>${finding.text}</p></article>`,
    ).join("")}</div>
    <div class="review-foot">
      <span class="hint">${icon("info", 13)} Die Originalfassung liegt dem Vorstand als PDF vor. Das Instrument übernimmt die Inhalte und markiert Anpassungen.</span>
      <a class="text-link" href="#/kriterien">Gewichtung bearbeiten ${icon("arrowRight", 13)}</a>
    </div>
  </section>

  ${categories
    .map((category) => {
      const entries = DOCUMENTS.filter((document) => document.category === category);
      if (entries.length === 0) return "";
      return `<section class="card doc-group">
        <div class="card-head"><h2 class="card-title">${category}</h2>${badge(String(entries.length), "neutral")}</div>
        <ul class="doc-list">${entries
          .map(
            (document) => `<li>
              <span class="doc-icon">${icon("file", 18)}</span>
              <div class="doc-main">
                <div class="doc-title"><span>${document.title}</span>${document.source ? badge("Original-Anhang", "navy") : ""}</div>
                <div class="doc-meta">${document.type} · ${dateLong(document.date)} · ${document.owner}</div>
                <p>${document.note}</p>
              </div>
              ${badge(document.status, statusTone[document.status])}
            </li>`,
          )
          .join("")}</ul>
      </section>`;
    })
    .join("")}
  <p class="page-note">Die Dokumenteinträge sind Beispieldaten; die Review-Fassung ist die inhaltliche Grundlage. Die Original-PDF liegt nicht in dieser HTML-Datei.</p>
  `;
}

/* Rahmen, Navigation und Ereignisse ---------------------------------------- */
function renderNotFound() {
  return `<section class="card">${emptyState(
    "Seite nicht gefunden",
    "Diese Ansicht existiert nicht. Nutze die Navigation links.",
    '<a class="btn btn-primary" href="#/dashboard">Zum Dashboard</a>',
  )}</section>`;
}

function renderFooter() {
  return `<footer class="page-foot">
    <span id="last-updated">Letzte Aktualisierung: ${dateStamp(lastUpdated())}</span>
    <span>Version ${APP_VERSION} · Stadtmusik Winterthur · Demodaten · <button type="button" class="linkbtn" data-action="open-data">Daten sichern</button> · <button type="button" class="linkbtn" data-action="reset-demo">Demo zurücksetzen</button></span>
  </footer>`;
}

function renderPage(route) {
  switch (route.page) {
    case "dashboard":
      return renderDashboard();
    case "leitbild":
      return renderLeitbild();
    case "ziele":
      return renderZiele();
    case "ziel":
      return renderZiel(route.parts[1]);
    case "kriterien":
      return renderKriterien(route.parts[1]);
    case "projekte":
      return renderProjekte();
    case "bewertung":
      return renderBewertung(route.parts[1]);
    case "entscheide":
      return renderEntscheide();
    case "kontakte":
      return renderKontakte();
    case "organisation":
      return renderOrganisation();
    case "dokumente":
      return renderDokumente();
    default:
      return renderNotFound();
  }
}

function updateChrome(route) {
  const meta = PAGE_META[route.page] || PAGE_META.dashboard;
  const title = document.getElementById("topbar-title");
  const subtitle = document.getElementById("topbar-subtitle");
  if (title) title.textContent = meta.title;
  if (subtitle) subtitle.textContent = meta.subtitle;
  document.title =
    meta.title === "Führungsinstrument"
      ? "Führungsinstrument Stadtmusik Winterthur"
      : `${meta.title} · Führungsinstrument Stadtmusik Winterthur`;

  document.querySelectorAll("[data-section]").forEach((link) => {
    const active = link.dataset.section === meta.section;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function focusDescriptor(element) {
  if (!element || element === document.body) return null;
  let selector = "";
  if ("weight" in element.dataset) {
    selector = `input[data-weight="${element.dataset.weight}"]`;
  } else if ("score" in element.dataset) {
    selector = `input[data-criterion="${element.dataset.criterion}"][value="${element.value}"]`;
  } else if ("goalToggle" in element.dataset) {
    selector = `input[data-goal-toggle][data-goal="${element.dataset.goal}"]`;
  } else if ("filter" in element.dataset) {
    selector = `button[data-filter="${element.dataset.filter}"][data-value="${element.dataset.value}"]`;
  } else if (element.id) {
    selector = `#${element.id}`;
  } else {
    return null;
  }
  return {
    selector,
    start: typeof element.selectionStart === "number" ? element.selectionStart : null,
    end: typeof element.selectionEnd === "number" ? element.selectionEnd : null,
  };
}

function restoreFocus(descriptor) {
  if (!descriptor) return;
  const element = document.querySelector(descriptor.selector);
  if (!element) return;
  element.focus({ preventScroll: true });
  if (descriptor.start !== null && typeof element.setSelectionRange === "function") {
    try {
      element.setSelectionRange(descriptor.start, descriptor.end);
    } catch (error) {
      /* Zahlenfelder unterstützen keine Textauswahl. */
    }
  }
}

function render() {
  const route = parseRoute();
  const view = document.getElementById("view");
  if (!view) return;
  const routeKey = `${route.page}/${route.parts[1] || ""}`;
  const sameRoute = ui.renderedRoute === routeKey;
  const active = document.activeElement;
  const focus =
    sameRoute && active && view.contains(active) ? focusDescriptor(active) : null;
  updateChrome(route);
  const recoveryWarning = storageRecovery
    ? `<div class="callout storage-warning">${icon("info", 18)}<div><strong>Gespeicherter Stand nicht geladen</strong><p>Der lokale Stand war ungültig oder beschädigt. Die App zeigt den Ausgangszustand. Importiere eine Sicherung, um deine Daten wiederherzustellen.</p></div></div>`
    : "";
  const storageWarning = storageAvailable
    ? ""
    : `<div class="callout storage-warning">${icon("info", 18)}<div><strong>Lokales Speichern ist blockiert</strong><p>Der Browser erlaubt keinen Zugriff auf den lokalen Speicher. Änderungen bleiben nur in dieser Sitzung erhalten und gehen beim Schliessen verloren.</p></div></div>`;
  const notice = ui.notice
    ? `<div class="success-banner">${icon("check", 15)}<span>${esc(ui.notice)}</span></div>`
    : "";
  view.innerHTML = recoveryWarning + storageWarning + notice + renderPage(route) + renderFooter();
  ui.renderedRoute = routeKey;
  ui.notice = null;
  restoreFocus(focus);
  if (ui.focusMain) {
    ui.focusMain = false;
    view.focus({ preventScroll: true });
  }
  closeMenu();
}

function updateEvaluationUI(projectId) {
  if (!isKnownProject(projectId)) return;
  const { assessment, goals, evaluation } = assessmentFor(projectId);

  document.querySelectorAll("[data-goal-score]").forEach((element) => {
    const goal = goals.find((item) => item.id === element.dataset.goalScore);
    const score =
      goal && !goalWeightInfo(goal).invalid
        ? goalScore(goal, assessment.scores)
        : null;
    element.innerHTML =
      score === null ? "–" : `${n1(score)}<small>/ 5.0</small>`;
  });

  const summary = document.getElementById("eval-summary");
  if (summary) {
    summary.innerHTML = summaryInner(projectId, assessment, goals, evaluation);
  }

  const progressLabel = document.getElementById("criteria-progress");
  if (progressLabel) {
    progressLabel.innerHTML = `<strong>${evaluation.rated}/${evaluation.criteriaCount}</strong> bewertet`;
  }

  const stepper = document.getElementById("stepper");
  if (stepper && isKnownProject(projectId)) {
    stepper.outerHTML = stepperHTML(
      PROJECT_BY_ID[projectId],
      assessment,
      goals,
      evaluation,
    );
  }

  const lastUpdatedElement = document.getElementById("last-updated");
  if (lastUpdatedElement) {
    lastUpdatedElement.textContent = `Letzte Aktualisierung: ${dateStamp(lastUpdated())}`;
  }
}

function toggleMenu(force) {
  ui.menuOpen = typeof force === "boolean" ? force : !ui.menuOpen;
  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("scrim");
  if (sidebar) sidebar.classList.toggle("is-open", ui.menuOpen);
  if (scrim) scrim.classList.toggle("is-visible", ui.menuOpen);
  document.body.classList.toggle("menu-open", ui.menuOpen);
  const trigger = document.querySelector('[data-action="toggle-menu"]');
  if (trigger) trigger.setAttribute("aria-expanded", String(ui.menuOpen));
  if (ui.menuOpen) {
    const closeButton = document.querySelector(".sidebar-close");
    if (closeButton) closeButton.focus({ preventScroll: true });
  }
}

function closeMenu(focusTrigger = false) {
  const wasOpen = ui.menuOpen;
  toggleMenu(false);
  if (focusTrigger && wasOpen) {
    const trigger = document.querySelector('[data-action="toggle-menu"]');
    if (trigger) trigger.focus({ preventScroll: true });
  }
}

function onClick(event) {
  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    const action = actionElement.dataset.action;
    if (action === "toggle-menu") {
      toggleMenu();
      return;
    }
    if (action === "skip-to-content") {
      event.preventDefault();
      const view = document.getElementById("view");
      if (view) {
        view.focus();
        view.scrollIntoView();
      }
      return;
    }
    if (action === "close-menu") {
      closeMenu(true);
      return;
    }
    if (action === "select-pillar") {
      closeMenu();
      setAllPillarGoals(
        actionElement.dataset.project,
        actionElement.dataset.pillar,
        actionElement.dataset.select === "1",
      );
      return;
    }
    if (action === "reset-weights") {
      resetGoalWeights(actionElement.dataset.goal);
      return;
    }
    if (action === "open-decision") {
      openDecisionDialog(actionElement.dataset.project);
      return;
    }
    if (action === "close-decision") {
      closeDecisionDialog();
      return;
    }
    if (action === "open-data") {
      openDataDialog();
      return;
    }
    if (action === "close-data") {
      closeDataDialog();
      return;
    }
    if (action === "export-data") {
      downloadBackup();
      return;
    }
    if (action === "choose-import") {
      const input = document.getElementById("data-import");
      if (input) input.click();
      return;
    }
    if (action === "reset-demo") {
      if (
        confirm(
          "Alle Bewertungen, Gewichte und Entscheide auf den Ausgangszustand zurücksetzen?",
        )
      ) {
        state = seedState();
        save();
        ui = { pillar: "alle", status: "alle", flash: null, notice: null, menuOpen: false };
        collapsedCriterionBlocks.clear();
        render();
      }
      return;
    }
  }

  const filterElement = event.target.closest("[data-filter]");
  if (filterElement) {
    if (filterElement.dataset.filter === "pillar") {
      ui.pillar = filterElement.dataset.value;
    }
    if (filterElement.dataset.filter === "status") {
      ui.status = filterElement.dataset.value;
    }
    render();
    return;
  }

  if (!event.target.closest(".search")) {
    hideSearchResults();
  }

  const sidebarLink = event.target.closest(".sidebar a");
  if (sidebarLink) {
    closeMenu();
    if (sidebarLink.getAttribute("href") !== location.hash) ui.focusMain = true;
  }
}

function onChange(event) {
  if (event.target.id === "data-import") {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (file) readBackupFile(file);
    return;
  }

  const goalToggle = event.target.closest("[data-goal-toggle]");
  if (goalToggle) {
    toggleGoal(goalToggle.dataset.project, goalToggle.dataset.goal);
    return;
  }

  const score = event.target.closest("[data-score]");
  if (score) {
    setScore(score.dataset.project, score.dataset.criterion, score.value);
    return;
  }

  const weight = event.target.closest("[data-weight]");
  if (weight) {
    setWeight(weight.dataset.weight, weight.value);
    return;
  }

  const projectSelect = event.target.closest("[data-project-select]");
  if (projectSelect) {
    location.hash = `#/bewertung/${projectSelect.value}`;
  }
}

function onSubmit(event) {
  const form = event.target;
  if (form.id !== "decision-form") return;
  event.preventDefault();

  const projectId = form.dataset.project;
  const tendencyInput = form.querySelector('input[name="tendency"]:checked');
  const rationaleInput = form.querySelector('textarea[name="rationale"]');
  const tendency = tendencyInput ? tendencyInput.value : "Überarbeiten";
  const rationale = rationaleInput ? rationaleInput.value : "";

  if (saveDecision(projectId, tendency, rationale)) {
    ui.flash = projectId;
    closeDecisionDialog();
    render();
  }
}

function onCriterionToggle(event) {
  const block = event.target;
  if (!block || !block.matches || !block.matches(".criterion-block")) return;
  const key = `${block.dataset.project}:${block.dataset.goal}`;
  if (block.open) collapsedCriterionBlocks.delete(key);
  else collapsedCriterionBlocks.add(key);
}

function hideSearchResults() {
  const box = document.getElementById("search-results");
  if (box) {
    box.hidden = true;
    box.innerHTML = "";
  }
}

function initSearch() {
  const input = document.getElementById("search-input");
  const box = document.getElementById("search-results");
  if (!input || !box) return;
  const searchKbd = document.querySelector(".search-kbd");
  if (searchKbd) {
    const isApple = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
    searchKbd.textContent = isApple ? "⌘K" : "Ctrl K";
  }

  function renderSearchResults() {
    const query = input.value.trim();
    if (query.length < 2) {
      hideSearchResults();
      return;
    }
    const matches = searchResults(query);
    const parts = [];
    if (matches.goals.length > 0) {
      parts.push(
        `<div class="search-group"><span>Strategische Ziele</span>${matches.goals
          .map(
            (goal) => `<a href="#/ziel/${goal.id}"><span>${goal.title}</span><small>${goal.id}</small></a>`,
          )
          .join("")}</div>`,
      );
    }
    if (matches.projects.length > 0) {
      parts.push(
        `<div class="search-group"><span>Projekte</span>${matches.projects
          .map(
            (project) => `<a href="#/bewertung/${project.id}"><span>${project.title}</span><small>${project.id}</small></a>`,
          )
          .join("")}</div>`,
      );
    }
    box.innerHTML =
      parts.join("") ||
      `<div class="search-empty">Keine Treffer für «${esc(query)}».</div>`;
    box.hidden = false;
  }

  input.addEventListener("input", renderSearchResults);
  input.addEventListener("focus", renderSearchResults);
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      input.focus();
      input.select();
    }
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideSearchResults();
      input.blur();
    }
    if (event.key === "Enter") {
      const first = box.querySelector("a");
      if (first) {
        location.hash = first.getAttribute("href");
        hideSearchResults();
      }
    }
  });
}

function onHashChange() {
  ui.flash = null;
  closeMenu();
  hideSearchResults();
  render();
  window.scrollTo(0, 0);
}

function init() {
  initSearch();
  document.addEventListener("click", onClick);
  document.addEventListener("change", onChange);
  document.addEventListener("submit", onSubmit);
  document.addEventListener("toggle", onCriterionToggle, true);
  window.addEventListener("hashchange", onHashChange);
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1020 && ui.menuOpen) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && ui.menuOpen) closeMenu(true);
  });

  const dialog = document.getElementById("decision-dialog");
  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDecisionDialog();
    });
  }

  const dataDialog = document.getElementById("data-dialog");
  if (dataDialog) {
    dataDialog.addEventListener("click", (event) => {
      if (event.target === dataDialog) closeDataDialog();
    });
  }

  if (!location.hash) {
    try {
      history.replaceState(null, "", "#/dashboard");
    } catch (error) {
      /* Bei file:// kann replaceState eingeschränkt sein; die App startet trotzdem. */
    }
  }
  render();
}

init();
