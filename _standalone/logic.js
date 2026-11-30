/* Logik, Berechnung, Zustand und UI-Bausteine. */

const STORAGE_KEY = "smw-fi-html-v1";
const APP_VERSION = "1.1";
const BACKUP_FORMAT = "smw-fi-backup";
const BACKUP_VERSION = 1;
let storageAvailable = true;
let storageRecovery = false;

const BASE_GOALS = GOALS.map((goal) => ({
  ...goal,
  criteria: goal.criteria.map((criterion, index) => ({
    id: `${goal.id}-${index + 1}`,
    name: criterion.n,
    question: criterion.q,
    weight: criterion.w === undefined ? null : criterion.w,
    note: criterion.note || "",
  })),
}));

const GOAL_BY_ID = Object.fromEntries(BASE_GOALS.map((goal) => [goal.id, goal]));
const PROJECT_BY_ID = Object.fromEntries(PROJECTS.map((project) => [project.id, project]));
const PILLAR_BY_ID = Object.fromEntries(PILLARS.map((pillar) => [pillar.id, pillar]));

const SCALE = [
  { value: 0, label: "kein Beitrag / nicht erfüllt", short: "kein Beitrag" },
  { value: 1, label: "sehr gering", short: "sehr gering" },
  { value: 2, label: "gering", short: "gering" },
  { value: 3, label: "mittel", short: "mittel" },
  { value: 4, label: "hoch", short: "hoch" },
  { value: 5, label: "sehr hoch / vollständig erfüllt", short: "sehr hoch" },
];

const STATUS_ORDER = ["Idee", "In Prüfung", "Bewilligt", "In Umsetzung", "Abgeschlossen"];

const STATUS_META = {
  Idee: { tone: "violet", color: "#8272b5" },
  "In Prüfung": { tone: "amber", color: "#c28c2d" },
  Bewilligt: { tone: "green", color: "#3f8060" },
  "In Umsetzung": { tone: "blue", color: "#3a6ea8" },
  Abgeschlossen: { tone: "neutral", color: "#8494a8" },
};

const TENDENCY_TONE = {
  Durchführen: "green",
  Überarbeiten: "amber",
  "Nicht weiterverfolgen": "red",
};

/* Formatierung ------------------------------------------------------------- */
const NF1 = new Intl.NumberFormat("de-CH", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const NF2 = new Intl.NumberFormat("de-CH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const NF0 = new Intl.NumberFormat("de-CH", { maximumFractionDigits: 0 });
const CHF = new Intl.NumberFormat("de-CH", {
  style: "currency",
  currency: "CHF",
  maximumFractionDigits: 0,
});
const DATE_SHORT = new Intl.DateTimeFormat("de-CH", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const DATE_LONG = new Intl.DateTimeFormat("de-CH", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const DATE_STAMP = new Intl.DateTimeFormat("de-CH", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function asDate(value) {
  return new Date(value.length === 10 ? `${value}T12:00:00` : value);
}
function n1(value) {
  return NF1.format(value);
}
function n2(value) {
  return NF2.format(value);
}
function pct(value) {
  return `${NF0.format(value)} %`;
}
function chf(value) {
  return CHF.format(value);
}
function dateShort(value) {
  return DATE_SHORT.format(asDate(value));
}
function dateLong(value) {
  return DATE_LONG.format(asDate(value));
}
function dateStamp(value) {
  return DATE_STAMP.format(asDate(value));
}
function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
function nowISO() {
  return new Date().toISOString();
}

/* Bewertung ---------------------------------------------------------------- */
function effectiveWeights(criteria) {
  if (criteria.length === 0) return {};
  const open = criteria.filter((criterion) => criterion.weight === null);
  const raw = {};
  if (open.length === 0) {
    criteria.forEach((criterion) => {
      raw[criterion.id] = criterion.weight ?? 0;
    });
  } else {
    const defined = criteria.reduce(
      (sum, criterion) => sum + (criterion.weight ?? 0),
      0,
    );
    const share = Math.max(0, 100 - defined) / open.length;
    criteria.forEach((criterion) => {
      raw[criterion.id] = criterion.weight ?? share;
    });
  }
  const sum = Object.values(raw).reduce((total, value) => total + value, 0);
  if (sum <= 0) {
    const equal = 1 / criteria.length;
    return Object.fromEntries(criteria.map((criterion) => [criterion.id, equal]));
  }
  return Object.fromEntries(
    Object.entries(raw).map(([id, weight]) => [id, weight / sum]),
  );
}

function weightInfo(criteria) {
  const open = criteria.filter(
    (criterion) => criterion.weight === null,
  ).length;
  const sum = criteria.reduce(
    (total, criterion) => total + (criterion.weight ?? 0),
    0,
  );
  const invalid = (open === 0 && sum !== 100) || (open > 0 && sum >= 100);
  return {
    open,
    sum,
    invalid,
    valid: !invalid,
    provisional: open > 0 && !invalid,
  };
}

function goalWeightInfo(goal) {
  return weightInfo(goal.criteria);
}

function goalScore(goal, scores) {
  const weights = effectiveWeights(goal.criteria);
  let weighted = 0;
  let sum = 0;
  goal.criteria.forEach((criterion) => {
    const score = scores[criterion.id];
    if (typeof score !== "number") return;
    const weight = weights[criterion.id] || 0;
    weighted += score * weight;
    sum += weight;
  });
  return sum > 0 ? weighted / sum : null;
}

function tendencyFor(score) {
  if (score >= 3.5) return "Durchführen";
  if (score >= 2.5) return "Überarbeiten";
  return "Nicht weiterverfolgen";
}

function evaluate(selectedGoals, scores) {
  const criteria = selectedGoals.flatMap((goal) => goal.criteria);
  const rated = criteria.filter(
    (criterion) => typeof scores[criterion.id] === "number",
  ).length;
  const weightInfos = selectedGoals.map((goal) => goalWeightInfo(goal));
  const invalidWeights = weightInfos.some((info) => info.invalid);
  const pillars = { kultur: null, soziales: null, finanzen: null, musik: null };
  // Eine ungültige Gewichtung setzt die ganze Auswertung aus – dieselbe Regel
  // gilt in Projektliste, Auswahl, Zielseiten und Entscheid-Archiv.
  if (!invalidWeights) {
    PILLAR_ORDER.forEach((pillar) => {
      const values = selectedGoals
        .filter((goal) => goal.pillar === pillar)
        .map((goal) => goalScore(goal, scores))
        .filter((value) => value !== null);
      if (values.length > 0) {
        pillars[pillar] =
          values.reduce((sum, value) => sum + value, 0) / values.length;
      }
    });
  }
  const present = Object.values(pillars).filter((value) => value !== null);
  const total =
    !invalidWeights && present.length > 0
      ? present.reduce((sum, value) => sum + value, 0) / present.length
      : null;
  return {
    pillars,
    total,
    rated,
    criteriaCount: criteria.length,
    complete: criteria.length > 0 && rated === criteria.length,
    tendency: total === null ? null : tendencyFor(total),
    provisional: weightInfos.some((info) => info.provisional),
    invalidWeights,
  };
}

function evaluationNote(evaluation) {
  if (evaluation.invalidWeights) {
    return "Auswertung ausgesetzt: Mindestens ein gewähltes Ziel hat eine Gewichtungssumme ungleich 100 %. Korrigiere die Gewichte, um den Zielbeitrag zu berechnen.";
  }
  const available = PILLAR_ORDER.map((pillar) => ({
    pillar,
    value: evaluation.pillars[pillar],
  })).filter((entry) => entry.value !== null);
  if (evaluation.total === null || available.length === 0) {
    return "Noch keine Bewertung. Wähle strategische Ziele und bewerte die Kriterien.";
  }
  const sorted = [...available].sort((a, b) => b.value - a.value);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  const lead =
    evaluation.total >= 3.5
      ? "Die Massnahme unterstützt die strategischen Ziele insgesamt gut."
      : evaluation.total >= 2.5
        ? "Die Massnahme braucht eine Überarbeitung, bevor sie weiterverfolgt wird."
        : "Die Massnahme ist strategisch zu wenig abgestützt.";
  const detail =
    available.length === 1
      ? `Bewertete Säule: ${PILLAR_BY_ID[strongest.pillar].name} (${n1(strongest.value)}).`
      : `Stärkste Säule: ${PILLAR_BY_ID[strongest.pillar].name} (${n1(
          strongest.value,
        )}). Schwächste bewertete Säule: ${PILLAR_BY_ID[weakest.pillar].name} (${n1(
          weakest.value,
        )}).`;
  return `${lead} ${detail}`;
}

function decisionSnapshotState(decision, assessment, goals, evaluation) {
  if (!decision) {
    return {
      stale: false,
      weightsChanged: false,
      scoresChanged: false,
      goalsChanged: false,
      scoreChanged: false,
    };
  }

  const currentWeights = Object.fromEntries(
    goals.flatMap((goal) =>
      goal.criteria.map((criterion) => [criterion.id, criterion.weight]),
    ),
  );
  const currentScores = {};
  goals.forEach((goal) => {
    goal.criteria.forEach((criterion) => {
      if (typeof assessment.scores[criterion.id] === "number") {
        currentScores[criterion.id] = assessment.scores[criterion.id];
      }
    });
  });

  const mapChanged = (current, archived) => {
    if (!archived) return false;
    const currentKeys = Object.keys(current);
    if (currentKeys.length !== Object.keys(archived).length) return true;
    return currentKeys.some((key) => current[key] !== archived[key]);
  };

  const weightsChanged = mapChanged(currentWeights, decision.weights);
  const scoresChanged = mapChanged(currentScores, decision.scores);
  const goalsChanged = Array.isArray(decision.goals)
    ? [...assessment.goals].sort().join("|") !==
      [...decision.goals].sort().join("|")
    : false;
  const scoreChanged =
    typeof decision.score === "number" &&
    evaluation.total !== null &&
    Math.abs(decision.score - evaluation.total) > 0.05;

  return {
    stale: weightsChanged || scoresChanged || goalsChanged || scoreChanged,
    weightsChanged,
    scoresChanged,
    goalsChanged,
    scoreChanged,
  };
}

function snapshotGoalScores(decision) {
  if (!decision || !Array.isArray(decision.goals) || !decision.scores) return [];
  return decision.goals
    .map((goalId) => {
      if (!isKnownGoal(goalId)) return null;
      const goal = GOAL_BY_ID[goalId];
      // Dieselbe Normalisierung wie bei der Live-Bewertung: offene Gewichte
      // teilen sich den verbleibenden Anteil, damit Archivdetails und
      // archivierte Säulenwerte übereinstimmen.
      const criteria = goal.criteria.map((criterion) => ({
        ...criterion,
        weight:
          decision.weights && hasOwn(decision.weights, criterion.id)
            ? decision.weights[criterion.id]
            : criterion.weight,
      }));
      return {
        id: goal.id,
        title: goal.title,
        score: goalScore({ ...goal, criteria }, decision.scores),
      };
    })
    .filter(Boolean);
}

/* Zustand ------------------------------------------------------------------ */
function initialWeights() {
  const weights = {};
  BASE_GOALS.forEach((goal) => {
    goal.criteria.forEach((criterion) => {
      weights[criterion.id] = criterion.weight;
    });
  });
  return weights;
}

function buildSeedAssessments() {
  const assessments = {};
  SEED_ASSESSMENTS.forEach(([projectId, entries, status, updated]) => {
    const scores = {};
    entries.forEach(([goalId, values]) => {
      const goal = GOAL_BY_ID[goalId];
      goal.criteria.forEach((criterion, index) => {
        if (typeof values[index] === "number") scores[criterion.id] = values[index];
      });
    });
    assessments[projectId] = {
      projectId,
      goals: entries.map((entry) => entry[0]),
      scores,
      status,
      updated,
    };
  });
  return assessments;
}

function buildSeedDecisions(assessments) {
  const decisions = SEED_DECISIONS.map(
    ([projectId, date, tendency, rationale], index) => {
      const assessment = assessments[projectId];
      const selected = BASE_GOALS.filter((goal) =>
        assessment.goals.includes(goal.id),
      );
      const evaluation = evaluate(selected, assessment.scores);
      return {
        id: `ENT-2026-${String(index + 1).padStart(3, "0")}`,
        projectId,
        projectTitle: PROJECT_BY_ID[projectId].title,
        date,
        score: evaluation.total ?? 0,
        provisional: evaluation.provisional,
        pillars: evaluation.pillars,
        goals: [...assessment.goals],
        scores: Object.fromEntries(
          selected.flatMap((goal) =>
            goal.criteria
              .filter((criterion) => typeof assessment.scores[criterion.id] === "number")
              .map((criterion) => [criterion.id, assessment.scores[criterion.id]]),
          ),
        ),
        weights: Object.fromEntries(
          selected.flatMap((goal) =>
            goal.criteria.map((criterion) => [criterion.id, criterion.weight]),
          ),
        ),
        tendency,
        rationale,
        by: "Vorstand",
      };
    },
  );
  return decisions.sort((a, b) => b.date.localeCompare(a.date));
}

function seedState() {
  const assessments = buildSeedAssessments();
  return {
    v: 1,
    weights: initialWeights(),
    weightsUpdated: "2026-11-30T00:00:00+01:00",
    assessments,
    decisions: buildSeedDecisions(assessments),
  };
}

function normalizeState(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || parsed.v !== 1) {
    return null;
  }
  if (!parsed.weights || typeof parsed.weights !== "object" || Array.isArray(parsed.weights)) {
    return null;
  }
  if (!parsed.assessments || typeof parsed.assessments !== "object" || Array.isArray(parsed.assessments)) {
    return null;
  }
  return {
    v: 1,
    weights: Object.assign(initialWeights(), parsed.weights),
    weightsUpdated: typeof parsed.weightsUpdated === "string" ? parsed.weightsUpdated : null,
    assessments: parsed.assessments,
    decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
  };
}

function loadState() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    storageAvailable = false;
    return null;
  }
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!isValidBackupState(parsed)) {
      storageRecovery = true;
      return null;
    }
    return normalizeState(parsed);
  } catch (error) {
    storageRecovery = true;
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageAvailable = true;
  } catch (error) {
    storageAvailable = false;
  }
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isKnownGoal(goalId) {
  return typeof goalId === "string" && hasOwn(GOAL_BY_ID, goalId);
}

function isKnownProject(projectId) {
  return typeof projectId === "string" && hasOwn(PROJECT_BY_ID, projectId);
}

const SAFE_ID = /^[A-Za-z0-9-]+$/;
const ASSESSMENT_STATUSES = new Set(["Entwurf", "Entschieden"]);
const DECISION_TENDENCIES = new Set(["Durchführen", "Überarbeiten", "Nicht weiterverfolgen"]);

function isDateString(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isScore(value) {
  return Number.isFinite(value) && value >= 0 && value <= 5;
}

function isWeight(value) {
  return value === null || (Number.isFinite(value) && value >= 0 && value <= 100);
}

function isValidBackupState(raw) {
  if (!isPlainObject(raw) || raw.v !== 1) return false;
  if (raw.weightsUpdated !== null && !isDateString(raw.weightsUpdated)) return false;
  if (!isPlainObject(raw.weights) || !Object.values(raw.weights).every(isWeight)) {
    return false;
  }
  if (!isPlainObject(raw.assessments)) return false;
  const assessmentsValid = Object.entries(raw.assessments).every(
    ([projectId, assessment]) =>
      isPlainObject(assessment) &&
      isKnownProject(projectId) &&
      assessment.projectId === projectId &&
      typeof assessment.projectId === "string" &&
      SAFE_ID.test(assessment.projectId) &&
      isKnownProject(assessment.projectId) &&
      Array.isArray(assessment.goals) &&
      assessment.goals.every(isKnownGoal) &&
      isPlainObject(assessment.scores) &&
      Object.values(assessment.scores).every(isScore) &&
      ASSESSMENT_STATUSES.has(assessment.status) &&
      isDateString(assessment.updated),
  );
  if (!assessmentsValid) return false;
  if (!Array.isArray(raw.decisions)) return false;
  return raw.decisions.every(
    (decision) =>
      isPlainObject(decision) &&
      typeof decision.id === "string" &&
      SAFE_ID.test(decision.id) &&
      typeof decision.projectId === "string" &&
      SAFE_ID.test(decision.projectId) &&
      isKnownProject(decision.projectId) &&
      typeof decision.projectTitle === "string" &&
      isDateString(decision.date) &&
      isScore(decision.score) &&
      isPlainObject(decision.pillars) &&
      Object.values(decision.pillars).every((value) => value === null || isScore(value)) &&
      Array.isArray(decision.goals) &&
      decision.goals.every(isKnownGoal) &&
      isPlainObject(decision.scores) &&
      Object.values(decision.scores).every(isScore) &&
      isPlainObject(decision.weights) &&
      Object.values(decision.weights).every(isWeight) &&
      DECISION_TENDENCIES.has(decision.tendency) &&
      typeof decision.rationale === "string" &&
      typeof decision.by === "string",
  );
}

let state = loadState() || seedState();
let ui = { pillar: "alle", status: "alle", flash: null, notice: null, menuOpen: false };

function createBackup() {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    state: JSON.parse(JSON.stringify(state)),
  };
}

function backupJson() {
  return JSON.stringify(createBackup(), null, 2);
}

function parseBackup(text) {
  let payload;
  try {
    payload = JSON.parse(text);
  } catch (error) {
    return { ok: false, error: "Die Datei ist kein gültiges JSON." };
  }
  if (!isPlainObject(payload) || payload.format !== BACKUP_FORMAT) {
    return { ok: false, error: "Das ist keine Sicherungsdatei des Führungsinstruments." };
  }
  if (payload.version !== BACKUP_VERSION) {
    const version = typeof payload.version === "number" ? payload.version : "unbekannt";
    return {
      ok: false,
      error: `Nicht unterstützte Sicherungsversion ${version}. Unterstützt wird Version ${BACKUP_VERSION}.`,
    };
  }
  if (!isValidBackupState(payload.state)) {
    return { ok: false, error: "Der Datenstand ist unvollständig oder beschädigt." };
  }
  return {
    ok: true,
    state: normalizeState(payload.state),
    appVersion: payload.appVersion,
    exportedAt: payload.exportedAt,
  };
}

function weightedGoal(goalId) {
  if (!isKnownGoal(goalId)) return null;
  const goal = GOAL_BY_ID[goalId];
  return {
    ...goal,
    criteria: goal.criteria.map((criterion) => ({
      ...criterion,
      weight: hasOwn(state.weights, criterion.id)
        ? state.weights[criterion.id]
        : criterion.weight,
    })),
  };
}

function weightedGoals() {
  return BASE_GOALS.map((goal) => weightedGoal(goal.id));
}

function getAssessment(projectId) {
  if (hasOwn(state.assessments, projectId)) return state.assessments[projectId];
  return {
    projectId,
    goals: [],
    scores: {},
    status: "Entwurf",
    updated: nowISO(),
  };
}

function ensureAssessment(projectId) {
  if (!isKnownProject(projectId)) return getAssessment(projectId);
  if (!hasOwn(state.assessments, projectId)) {
    state.assessments[projectId] = {
      projectId,
      goals: [],
      scores: {},
      status: "Entwurf",
      updated: nowISO(),
    };
  }
  return state.assessments[projectId];
}

function toggleGoal(projectId, goalId) {
  const assessment = ensureAssessment(projectId);
  const selected = assessment.goals.includes(goalId);
  assessment.goals = selected
    ? assessment.goals.filter((id) => id !== goalId)
    : [...assessment.goals, goalId];
  assessment.status = "Entwurf";
  assessment.updated = nowISO();
  save();
  render();
}

function setAllPillarGoals(projectId, pillarId, select) {
  const assessment = ensureAssessment(projectId);
  const ids = BASE_GOALS.filter((goal) => goal.pillar === pillarId).map(
    (goal) => goal.id,
  );
  const rest = assessment.goals.filter((id) => !ids.includes(id));
  assessment.goals = select ? [...rest, ...ids] : rest;
  assessment.status = "Entwurf";
  assessment.updated = nowISO();
  save();
  render();
}

function setScore(projectId, criterionId, value) {
  const assessment = ensureAssessment(projectId);
  assessment.scores[criterionId] = Number(value);
  assessment.status = "Entwurf";
  assessment.updated = nowISO();
  save();
  updateEvaluationUI(projectId);
}

function setWeight(criterionId, raw) {
  const parsed = raw === "" ? null : Number(raw);
  state.weights[criterionId] =
    parsed === null || Number.isNaN(parsed)
      ? null
      : Math.max(0, Math.min(100, Math.round(parsed)));
  state.weightsUpdated = nowISO();
  save();
  render();
}

function resetGoalWeights(goalId) {
  if (!isKnownGoal(goalId)) return;
  const goal = GOAL_BY_ID[goalId];
  goal.criteria.forEach((criterion) => {
    state.weights[criterion.id] = criterion.weight;
  });
  state.weightsUpdated = nowISO();
  save();
  render();
}

function openWeightTotal() {
  return weightedGoals().reduce(
    (count, goal) =>
      count + goal.criteria.filter((criterion) => criterion.weight === null).length,
    0,
  );
}

function assessmentSuspended(assessment) {
  return assessment.goals.some((goalId) => {
    if (!isKnownGoal(goalId)) return false;
    return goalWeightInfo(weightedGoal(goalId)).invalid;
  });
}

function portfolioAssessments() {
  return Object.values(state.assessments).filter(
    (assessment) =>
      assessment.goals.length > 0 && !assessmentSuspended(assessment),
  );
}

function goalStats(goalId) {
  const goal = weightedGoal(goalId);
  const info = goalWeightInfo(goal);
  const values = [];
  let projects = 0;
  Object.values(state.assessments).forEach((assessment) => {
    if (!assessment.goals.includes(goalId)) return;
    projects += 1;
    if (info.invalid || assessmentSuspended(assessment)) return;
    const score = goalScore(goal, assessment.scores);
    if (score !== null) values.push(score);
  });
  return {
    average:
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : null,
    ratings: values.length,
    projects,
    invalid: info.invalid,
    provisional: info.provisional,
  };
}

function achievementByPillar() {
  const buckets = { kultur: [], soziales: [], finanzen: [], musik: [] };
  const goals = weightedGoals();
  portfolioAssessments().forEach((assessment) => {
    const selected = goals.filter((goal) => assessment.goals.includes(goal.id));
    if (selected.length === 0) return;
    const evaluation = evaluate(selected, assessment.scores);
    PILLAR_ORDER.forEach((pillar) => {
      if (evaluation.pillars[pillar] !== null) {
        buckets[pillar].push(evaluation.pillars[pillar]);
      }
    });
  });
  const result = {};
  PILLAR_ORDER.forEach((pillar) => {
    const values = buckets[pillar];
    result[pillar] =
      values.length > 0
        ? (values.reduce((sum, value) => sum + value, 0) / values.length) * 20
        : null;
  });
  return result;
}

function assessmentFor(projectId) {
  const assessment = getAssessment(projectId);
  const goals = weightedGoals().filter((goal) =>
    assessment.goals.includes(goal.id),
  );
  return { assessment, goals, evaluation: evaluate(goals, assessment.scores) };
}

function saveDecision(projectId, tendency, rationale) {
  if (!isKnownProject(projectId)) return false;
  const { assessment, goals, evaluation } = assessmentFor(projectId);
  if (!evaluation.complete || evaluation.total === null || evaluation.invalidWeights) {
    return false;
  }
  const project = PROJECT_BY_ID[projectId];
  if (!project) return false;

  const year = new Date().getFullYear();
  let counter = state.decisions.length + 1;
  let id = `ENT-${year}-${String(counter).padStart(3, "0")}`;
  while (state.decisions.some((decision) => decision.id === id)) {
    counter += 1;
    id = `ENT-${year}-${String(counter).padStart(3, "0")}`;
  }

  const pillars = {};
  PILLAR_ORDER.forEach((pillar) => {
    if (evaluation.pillars[pillar] !== null) {
      pillars[pillar] = evaluation.pillars[pillar];
    }
  });

  state.decisions.unshift({
    id,
    projectId,
    projectTitle: project.title,
    date: nowISO(),
    score: evaluation.total,
    provisional: evaluation.provisional,
    pillars,
    goals: [...assessment.goals],
    scores: Object.fromEntries(
      goals.flatMap((goal) =>
        goal.criteria
          .filter((criterion) => typeof assessment.scores[criterion.id] === "number")
          .map((criterion) => [criterion.id, assessment.scores[criterion.id]]),
      ),
    ),
    weights: Object.fromEntries(
      goals.flatMap((goal) =>
        goal.criteria.map((criterion) => [criterion.id, criterion.weight]),
      ),
    ),
    tendency,
    rationale: rationale.trim() || "Kein Kommentar hinterlegt.",
    by: "Vorstand",
  });
  assessment.status = "Entschieden";
  assessment.updated = nowISO();
  state.assessments[projectId] = assessment;
  save();
  return true;
}

function lastUpdated() {
  let latest = "2026-11-30T00:00:00+01:00";
  Object.values(state.assessments).forEach((assessment) => {
    if (assessment.updated > latest) latest = assessment.updated;
  });
  state.decisions.forEach((decision) => {
    if (decision.date > latest) latest = decision.date;
  });
  if (state.weightsUpdated && state.weightsUpdated > latest) {
    latest = state.weightsUpdated;
  }
  return latest;
}

/* Route und Metadaten ------------------------------------------------------ */
const PAGE_META = {
  dashboard: {
    title: "Führungsinstrument",
    subtitle: "Leitbild · Strategie · Projekte · Entscheide",
    section: "dashboard",
  },
  leitbild: {
    title: "Leitbild",
    subtitle: "Vier Säulen, ein gemeinsamer Auftrag",
    section: "leitbild",
  },
  ziele: {
    title: "Strategische Ziele",
    subtitle: "16 Ziele in vier Säulen",
    section: "ziele",
  },
  ziel: {
    title: "Strategische Ziele",
    subtitle: "16 Ziele in vier Säulen",
    section: "ziele",
  },
  kriterien: {
    title: "Kriterien",
    subtitle: "Bewertungsfragen und Gewichtung",
    section: "kriterien",
  },
  projekte: {
    title: "Projekte",
    subtitle: "Portfolio 2026/2027",
    section: "projekte",
  },
  bewertung: {
    title: "Projektbewertung",
    subtitle: "Ziele, Kriterien, Gewichtung, Entscheid",
    section: "bewertung",
  },
  entscheide: {
    title: "Entscheide",
    subtitle: "Dokumentierte Beschlüsse",
    section: "entscheide",
  },
  kontakte: {
    title: "Kontakte",
    subtitle: "Zuständigkeiten und Ansprechstellen",
    section: "kontakte",
  },
  organisation: {
    title: "Organisation",
    subtitle: "Gremien und Verantwortlichkeiten",
    section: "organisation",
  },
  dokumente: {
    title: "Dokumente",
    subtitle: "Grundlagen und Arbeitspapiere",
    section: "dokumente",
  },
};

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  const page = parts[0] || "dashboard";
  return { page, parts };
}

/* Icons und UI-Bausteine --------------------------------------------------- */
const ICONS = {
  dashboard:
    '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/>',
  target:
    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  sliders:
    '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  folder:
    '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  gauge:
    '<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-4"/><circle cx="12" cy="16" r="1"/>',
  gavel:
    '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  network:
    '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v4M5 17v-2a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  landmark:
    '<path d="m3 9 9-6 9 6"/><path d="M4 21h16M6 21v-8M10 21v-8M14 21v-8M18 21v-8M3 9h18"/>',
  coins:
    '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v5c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 11v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
};

const PILLAR_ICON = {
  kultur: "landmark",
  soziales: "users",
  finanzen: "coins",
  musik: "music",
};

function icon(name, size = 18, className = "") {
  return `<svg${className ? ` class="${className}"` : ""} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

function pillarIcon(pillarId, size = 18) {
  return icon(PILLAR_ICON[pillarId], size);
}

function badge(text, tone = "neutral") {
  return `<span class="badge badge--${tone}">${text}</span>`;
}

function statusBadge(status) {
  const meta = STATUS_META[status];
  return `<span class="badge badge--${meta.tone}"><i class="badge-dot" style="background:${meta.color}"></i>${status}</span>`;
}

function tendencyBadge(tendency) {
  const mark =
    tendency === "Durchführen"
      ? icon("check", 11)
      : tendency === "Überarbeiten"
        ? "!"
        : "×";
  return `<span class="badge badge--${TENDENCY_TONE[tendency]}">${mark} ${esc(tendency)}</span>`;
}

function pillarTag(pillarId) {
  return `<span class="pillar-tag tone-${pillarId}"><i></i>${PILLAR_BY_ID[pillarId].name}</span>`;
}

function progress(value, percentTone) {
  const width = Math.max(0, Math.min(100, value));
  return `<div class="progress${percentTone ? ` tone-${percentTone}` : ""}"><span style="width:${width}%"></span></div>`;
}

function pillarScores(evaluation, compact = false) {
  return `<div class="pillar-scores${compact ? " is-compact" : ""}">${PILLAR_ORDER.map(
    (pillar) => {
      const value = evaluation.pillars[pillar];
      return `<div class="pillar-score tone-${pillar}">
        <span class="pillar-score-label">${PILLAR_BY_ID[pillar].name}</span>
        ${progress(value === null ? 0 : value * 20, pillar)}
        <span class="pillar-score-value">${value === null ? "–" : n1(value)}</span>
      </div>`;
    },
  ).join("")}</div>`;
}

function achievementBadge(value) {
  if (value === null) return badge("Offen", "neutral");
  if (value >= 70) return badge("Hoher Beitrag", "green");
  if (value >= 50) return badge("Mittlerer Beitrag", "amber");
  return badge("Tiefer Beitrag", "red");
}

function scaleLegend() {
  return `<div class="scale-legend">${SCALE.map(
    (step) =>
      `<span><strong>${step.value}</strong>${step.short}</span>`,
  ).join("")}</div>`;
}

function emptyState(title, text, action = "") {
  return `<div class="empty-state"><div class="empty-icon">${icon("target", 26)}</div><h3>${title}</h3>${
    text ? `<p>${text}</p>` : ""
  }${action}</div>`;
}

/* Suche -------------------------------------------------------------------- */
function searchResults(query) {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return { goals: [], projects: [] };
  return {
    goals: BASE_GOALS.filter((goal) =>
      `${goal.id} ${goal.title} ${goal.desc}`.toLowerCase().includes(needle),
    ).slice(0, 4),
    projects: PROJECTS.filter((project) =>
      `${project.id} ${project.title} ${project.category}`.toLowerCase().includes(needle),
    ).slice(0, 4),
  };
}
