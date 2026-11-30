import { PILLAR_ORDER, getPillar } from "../data/instrument";
import type {
  Assessment,
  Criterion,
  Goal,
  PillarId,
  Tendency,
} from "../types";

export interface Evaluation {
  pillars: Record<PillarId, number | null>;
  total: number | null;
  rated: number;
  criteriaCount: number;
  complete: boolean;
  tendency: Tendency | null;
  provisional: boolean;
}

/**
 * Gewichte eines Ziels, normalisiert auf 1. Offene Gewichte teilen sich
 * den noch nicht vergebenen Anteil. So bleibt die Bewertung auch während
 * der Review-Phase rechnerisch sauber.
 */
export function effectiveWeights(
  criteria: Criterion[],
): Record<string, number> {
  if (criteria.length === 0) return {};

  const open = criteria.filter((criterion) => criterion.weight === null);
  const raw: Record<string, number> = {};

  if (open.length === 0) {
    for (const criterion of criteria) {
      raw[criterion.id] = criterion.weight ?? 0;
    }
  } else {
    const defined = criteria.reduce(
      (sum, criterion) => sum + (criterion.weight ?? 0),
      0,
    );
    const share = Math.max(0, 100 - defined) / open.length;
    for (const criterion of criteria) {
      raw[criterion.id] = criterion.weight ?? share;
    }
  }

  const sum = Object.values(raw).reduce((total, weight) => total + weight, 0);
  if (sum <= 0) {
    const equal = 1 / criteria.length;
    return Object.fromEntries(criteria.map((c) => [c.id, equal]));
  }
  return Object.fromEntries(
    Object.entries(raw).map(([id, weight]) => [id, weight / sum]),
  );
}

export function isProvisional(goal: Goal): boolean {
  return goal.criteria.some((criterion) => criterion.weight === null);
}

export function goalScore(
  goal: Goal,
  scores: Record<string, number>,
): number | null {
  const weights = effectiveWeights(goal.criteria);
  let weighted = 0;
  let weightSum = 0;

  for (const criterion of goal.criteria) {
    const score = scores[criterion.id];
    if (typeof score !== "number") continue;
    const weight = weights[criterion.id] ?? 0;
    weighted += score * weight;
    weightSum += weight;
  }

  return weightSum > 0 ? weighted / weightSum : null;
}

export function tendencyFor(score: number): Tendency {
  if (score >= 3.5) return "Durchführen";
  if (score >= 2.5) return "Überarbeiten";
  return "Nicht weiterverfolgen";
}

export function evaluate(
  selectedGoals: Goal[],
  scores: Record<string, number>,
): Evaluation {
  const pillars = Object.fromEntries(
    PILLAR_ORDER.map((pillar) => [pillar, null]),
  ) as Record<PillarId, number | null>;

  for (const pillar of PILLAR_ORDER) {
    const values = selectedGoals
      .filter((goal) => goal.pillar === pillar)
      .map((goal) => goalScore(goal, scores))
      .filter((value): value is number => value !== null);

    pillars[pillar] =
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : null;
  }

  const values = Object.values(pillars).filter(
    (value): value is number => value !== null,
  );
  const total =
    values.length > 0
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;

  const criteria = selectedGoals.flatMap((goal) => goal.criteria);
  const rated = criteria.filter(
    (criterion) => typeof scores[criterion.id] === "number",
  ).length;

  return {
    pillars,
    total,
    rated,
    criteriaCount: criteria.length,
    complete: criteria.length > 0 && rated === criteria.length,
    tendency: total === null ? null : tendencyFor(total),
    provisional: selectedGoals.some(isProvisional),
  };
}

export function evaluationNote(evaluation: Evaluation): string {
  const available = PILLAR_ORDER.map((pillar) => ({
    pillar,
    value: evaluation.pillars[pillar],
  })).filter((entry): entry is { pillar: PillarId; value: number } => entry.value !== null);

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

  const reference = `${getPillar(strongest.pillar).name} (${strongest.value.toFixed(1)})`;
  const detail =
    available.length === 1
      ? `Bewertete Säule: ${reference}.`
      : `Stärkste Säule: ${reference}. Schwächste bewertete Säule: ${
          getPillar(weakest.pillar).name
        } (${weakest.value.toFixed(1)}).`;

  return `${lead} ${detail}`;
}

export function achievementByPillar(
  assessments: Record<string, Assessment>,
  goals: Goal[],
): Record<PillarId, number | null> {
  const collected: Record<PillarId, number[]> = {
    kultur: [],
    soziales: [],
    finanzen: [],
    musik: [],
  };

  for (const assessment of Object.values(assessments)) {
    const selected = goals.filter((goal) =>
      assessment.goalIds.includes(goal.id),
    );
    if (selected.length === 0) continue;
    const evaluation = evaluate(selected, assessment.scores);
    for (const pillar of PILLAR_ORDER) {
      const value = evaluation.pillars[pillar];
      if (value !== null) collected[pillar].push(value);
    }
  }

  return Object.fromEntries(
    PILLAR_ORDER.map((pillar) => {
      const values = collected[pillar];
      return [
        pillar,
        values.length > 0
          ? (values.reduce((sum, value) => sum + value, 0) / values.length) * 20
          : null,
      ];
    }),
  ) as Record<PillarId, number | null>;
}

export function goalStats(
  goal: Goal,
  assessments: Record<string, Assessment>,
): { average: number | null; ratings: number; projects: number } {
  const values: number[] = [];
  let projects = 0;

  for (const assessment of Object.values(assessments)) {
    if (!assessment.goalIds.includes(goal.id)) continue;
    projects += 1;
    const score = goalScore(goal, assessment.scores);
    if (score !== null) values.push(score);
  }

  return {
    average:
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : null,
    ratings: values.length,
    projects,
  };
}

export function decisionCounts(assessments: Record<string, Assessment>): {
  total: number;
  decided: number;
  drafts: number;
  open: number;
} {
  const all = Object.values(assessments);
  const decided = all.filter((item) => item.status === "Entschieden").length;
  return {
    total: all.length,
    decided,
    drafts: all.length - decided,
    open: Math.max(0, 0),
  };
}
