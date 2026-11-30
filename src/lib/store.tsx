import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { goals as baseGoals } from "../data/instrument";
import { projects, seedAssessments, seedDecisions } from "../data/seed";
import type { Assessment, Decision, Goal, Tendency } from "../types";
import { evaluate } from "./scoring";

const STORAGE_KEY = "smw-fuehrungsinstrument-v1";

interface PersistedState {
  v: 1;
  weights: Record<string, number | null>;
  assessments: Record<string, Assessment>;
  decisions: Decision[];
}

function createWeights(): Record<string, number | null> {
  const weights: Record<string, number | null> = {};
  for (const goal of baseGoals) {
    for (const criterion of goal.criteria) {
      weights[criterion.id] = criterion.weight;
    }
  }
  return weights;
}

function loadState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (
      parsed.v !== 1 ||
      !parsed.weights ||
      typeof parsed.weights !== "object" ||
      !parsed.assessments ||
      typeof parsed.assessments !== "object" ||
      !Array.isArray(parsed.decisions)
    ) {
      return null;
    }
    return {
      v: 1,
      weights: { ...createWeights(), ...parsed.weights },
      assessments: parsed.assessments,
      decisions: parsed.decisions,
    };
  } catch {
    return null;
  }
}

function blankAssessment(projectId: string): Assessment {
  return {
    projectId,
    goalIds: [],
    scores: {},
    notes: {},
    status: "Entwurf",
    updatedAt: new Date().toISOString(),
  };
}

function withWeights(
  weights: Record<string, number | null>,
): Goal[] {
  return baseGoals.map((goal) => ({
    ...goal,
    criteria: goal.criteria.map((criterion) => ({
      ...criterion,
      weight:
        criterion.id in weights ? weights[criterion.id] : criterion.weight,
    })),
  }));
}

interface StoreValue {
  goals: Goal[];
  weights: Record<string, number | null>;
  assessments: Record<string, Assessment>;
  decisions: Decision[];
  lastSaved: string | null;
  getAssessment: (projectId: string) => Assessment;
  toggleGoal: (projectId: string, goalId: string) => void;
  setScore: (projectId: string, criterionId: string, score: number) => void;
  setNote: (projectId: string, criterionId: string, note: string) => void;
  setWeight: (criterionId: string, weight: number | null) => void;
  resetGoalWeights: (goalId: string) => void;
  documentDecision: (
    projectId: string,
    tendency: Tendency,
    rationale: string,
  ) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => {
    return (
      loadState() ?? {
        v: 1,
        weights: createWeights(),
        assessments: seedAssessments,
        decisions: seedDecisions,
      }
    );
  });
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setLastSaved(new Date().toISOString());
    } catch {
      // Speicher nicht verfügbar (z. B. privater Modus): App bleibt nutzbar.
    }
  }, [state]);

  const weightedGoals = useMemo(
    () => withWeights(state.weights),
    [state.weights],
  );

  const getAssessment = useCallback(
    (projectId: string) =>
      state.assessments[projectId] ?? blankAssessment(projectId),
    [state.assessments],
  );

  const updateAssessment = useCallback(
    (
      projectId: string,
      update: (assessment: Assessment) => Assessment,
    ) => {
      setState((previous) => {
        const current =
          previous.assessments[projectId] ?? blankAssessment(projectId);
        const next = update({
          ...current,
          goalIds: [...current.goalIds],
          scores: { ...current.scores },
          notes: { ...current.notes },
        });
        return {
          ...previous,
          assessments: {
            ...previous.assessments,
            [projectId]: {
              ...next,
              updatedAt: new Date().toISOString(),
              status: "Entwurf",
            },
          },
        };
      });
    },
    [],
  );

  const toggleGoal = useCallback(
    (projectId: string, goalId: string) => {
      updateAssessment(projectId, (assessment) => {
        const selected = assessment.goalIds.includes(goalId);
        return {
          ...assessment,
          goalIds: selected
            ? assessment.goalIds.filter((id) => id !== goalId)
            : [...assessment.goalIds, goalId],
        };
      });
    },
    [updateAssessment],
  );

  const setScore = useCallback(
    (projectId: string, criterionId: string, score: number) => {
      if (score < 0 || score > 5) return;
      updateAssessment(projectId, (assessment) => ({
        ...assessment,
        scores: { ...assessment.scores, [criterionId]: score },
      }));
    },
    [updateAssessment],
  );

  const setNote = useCallback(
    (projectId: string, criterionId: string, note: string) => {
      updateAssessment(projectId, (assessment) => {
        const notes = { ...assessment.notes };
        if (note.trim()) {
          notes[criterionId] = note;
        } else {
          delete notes[criterionId];
        }
        return { ...assessment, notes };
      });
    },
    [updateAssessment],
  );

  const setWeight = useCallback(
    (criterionId: string, weight: number | null) => {
      setState((previous) => {
        const normalized =
          weight === null || Number.isNaN(weight)
            ? null
            : Math.max(0, Math.min(100, Math.round(weight)));
        if (previous.weights[criterionId] === normalized) return previous;
        return {
          ...previous,
          weights: { ...previous.weights, [criterionId]: normalized },
        };
      });
    },
    [],
  );

  const resetGoalWeights = useCallback((goalId: string) => {
    const goal = baseGoals.find((item) => item.id === goalId);
    if (!goal) return;
    setState((previous) => {
      const weights = { ...previous.weights };
      for (const criterion of goal.criteria) {
        weights[criterion.id] = criterion.weight;
      }
      return { ...previous, weights };
    });
  }, []);

  const documentDecision = useCallback(
    (projectId: string, tendency: Tendency, rationale: string) => {
      setState((previous) => {
        const assessment = previous.assessments[projectId];
        const project = projects.find((item) => item.id === projectId);
        if (!assessment || !project) return previous;

        const currentGoals = withWeights(previous.weights);
        const selected = currentGoals.filter((goal) =>
          assessment.goalIds.includes(goal.id),
        );
        const evaluation = evaluate(selected, assessment.scores);
        if (evaluation.total === null || !evaluation.complete) return previous;

        const year = new Date().getFullYear();
        let counter = previous.decisions.length + 1;
        let id = `ENT-${year}-${String(counter).padStart(3, "0")}`;
        while (previous.decisions.some((decision) => decision.id === id)) {
          counter += 1;
          id = `ENT-${year}-${String(counter).padStart(3, "0")}`;
        }

        const pillarScores = Object.fromEntries(
          Object.entries(evaluation.pillars).filter(
            (entry): entry is [string, number] => entry[1] !== null,
          ),
        );

        const decision: Decision = {
          id,
          projectId,
          projectTitle: project.title,
          date: new Date().toISOString(),
          score: evaluation.total,
          pillarScores,
          tendency,
          rationale: rationale.trim() || "Kein Kommentar hinterlegt.",
          decidedBy: "Vorstand",
        };

        return {
          ...previous,
          assessments: {
            ...previous.assessments,
            [projectId]: {
              ...assessment,
              status: "Entschieden",
              updatedAt: new Date().toISOString(),
            },
          },
          decisions: [decision, ...previous.decisions],
        };
      });
    },
    [],
  );

  const value = useMemo<StoreValue>(
    () => ({
      goals: weightedGoals,
      weights: state.weights,
      assessments: state.assessments,
      decisions: state.decisions,
      lastSaved,
      getAssessment,
      toggleGoal,
      setScore,
      setNote,
      setWeight,
      resetGoalWeights,
      documentDecision,
    }),
    [
      weightedGoals,
      state.weights,
      state.assessments,
      state.decisions,
      lastSaved,
      getAssessment,
      toggleGoal,
      setScore,
      setNote,
      setWeight,
      resetGoalWeights,
      documentDecision,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore muss innerhalb des StoreProvider laufen.");
  return value;
}
