import { useMemo, useState } from "react";
import { Check, Info, RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  Badge,
  CardHead,
  EmptyState,
  PageHead,
  PillarTag,
  type Tone,
} from "../components/ui";
import { PILLAR_ORDER, getGoal, getPillar } from "../data/instrument";
import { n1, pct } from "../lib/format";
import { effectiveWeights } from "../lib/scoring";
import { useStore } from "../lib/store";
import type { Criterion, PillarId } from "../types";

function weightState(criteria: Criterion[]): { tone: Tone; text: string } {
  const open = criteria.filter((criterion) => criterion.weight === null).length;
  const defined = criteria.reduce(
    (sum, criterion) => sum + (criterion.weight ?? 0),
    0,
  );
  if (open > 0) {
    return {
      tone: "amber",
      text: `${open} offen · Σ ${pct(defined)}`,
    };
  }
  if (Math.round(defined) === 100) {
    return { tone: "green", text: "Σ 100 %" };
  }
  return { tone: "red", text: `Σ ${pct(defined)}` };
}

export function Kriterien({ goalFilter }: { goalFilter?: string }) {
  const { goals, setWeight, resetGoalWeights } = useStore();
  const [pillar, setPillar] = useState<PillarId | "alle">("alle");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [query, setQuery] = useState("");

  const focusGoal = goalFilter
    ? goals.find((goal) => goal.id === goalFilter)
    : undefined;
  const total = goals.reduce((sum, goal) => sum + goal.criteria.length, 0);
  const open = goals.reduce(
    (sum, goal) =>
      sum + goal.criteria.filter((criterion) => criterion.weight === null).length,
    0,
  );

  const visibleGoals = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return goals.filter((goal) => {
      if (focusGoal && goal.id !== focusGoal.id) return false;
      if (pillar !== "alle" && goal.pillar !== pillar) return false;
      if (
        onlyOpen &&
        !goal.criteria.some((criterion) => criterion.weight === null)
      ) {
        return false;
      }
      if (
        needle &&
        !`${goal.id} ${goal.title} ${goal.criteria
          .map((criterion) => `${criterion.name} ${criterion.question}`)
          .join(" ")}`
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [goals, focusGoal, pillar, onlyOpen, query]);

  if (goalFilter && !focusGoal) {
    return (
      <EmptyState
        title="Ziel nicht gefunden"
        text="Das gewählte strategische Ziel existiert nicht."
        action={
          <a className="btn btn--primary" href="#/kriterien">
            Alle Kriterien ansehen
          </a>
        }
      />
    );
  }

  return (
    <>
      <PageHead
        title="Kriterien und Gewichtung"
        subtitle="64 Fragen machen den Zielbeitrag vergleichbar. Die Gewichte bestimmen, was zählt."
        actions={
          <span className="saved-hint">
            <Check size={14} aria-hidden="true" /> Änderungen werden automatisch
            gespeichert
          </span>
        }
      />

      <div className="callout">
        <Info size={18} aria-hidden="true" />
        <div>
          <strong>
            {open} von {total} Gewichten sind noch offen
          </strong>
          <p>
            Die Review-Fassung lässt alle vier Finanzziele ganz oder teilweise
            ungewichtet. Das Instrument rechnet bis zur Festlegung provisorisch:
            Offene Kriterien teilen sich den verbleibenden Anteil. Ein leeres
            Feld bedeutet «offen».
          </p>
        </div>
      </div>

      {focusGoal ? (
        <div className="filter-chip">
          <PillarTag pillar={focusGoal.pillar} />
          <span>{focusGoal.id}</span>
          <strong>{focusGoal.title}</strong>
          <a href="#/kriterien">Filter aufheben</a>
        </div>
      ) : null}

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Säule filtern">
          <button
            type="button"
            role="tab"
            aria-selected={pillar === "alle"}
            className={`tab${pillar === "alle" ? " is-active" : ""}`}
            onClick={() => setPillar("alle")}
          >
            Alle
          </button>
          {PILLAR_ORDER.map((pillarId) => (
            <button
              key={pillarId}
              type="button"
              role="tab"
              aria-selected={pillar === pillarId}
              className={`tab tone-${pillarId}${
                pillar === pillarId ? " is-active" : ""
              }`}
              onClick={() => setPillar(pillarId)}
            >
              {getPillar(pillarId).name}
            </button>
          ))}
        </div>
        <div className="toolbar__controls">
          <input
            type="search"
            className="input input--search"
            placeholder="Kriterium suchen …"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Kriterien durchsuchen"
          />
          <label className="switch">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={(event) => setOnlyOpen(event.target.checked)}
            />
            <span>Nur offene Gewichte</span>
          </label>
        </div>
      </div>

      {visibleGoals.length === 0 ? (
        <div className="card empty-state">
          <SlidersHorizontal size={26} aria-hidden="true" />
          <h3>Keine Kriterien gefunden</h3>
          <p>Passe die Filter an oder suche nach einem anderen Begriff.</p>
        </div>
      ) : (
        <div className="criterion-groups">
          {visibleGoals.map((goal) => {
            const state = weightState(goal.criteria);
            const effective = effectiveWeights(goal.criteria);
            const base = getGoal(goal.id);
            const changed = base
              ? goal.criteria.some((criterion) => {
                  const original = base.criteria.find(
                    (item) => item.id === criterion.id,
                  );
                  return original ? original.weight !== criterion.weight : false;
                })
              : false;
            return (
              <section
                key={goal.id}
                className={`card criterion-group tone-${goal.pillar}`}
                id={goal.id}
              >
                <CardHead
                  title={
                    <span className="criterion-group__title">
                      <span className="mono">{goal.id}</span>
                      {goal.title}
                    </span>
                  }
                  actions={
                    <div className="weight-sum">
                      <Badge tone={state.tone}>{state.text}</Badge>
                      {changed ? (
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => resetGoalWeights(goal.id)}
                        >
                          <RotateCcw size={13} /> Zurücksetzen
                        </button>
                      ) : null}
                    </div>
                  }
                />
                <div className="table-wrap">
                  <table className="table weight-table">
                    <thead>
                      <tr>
                        <th scope="col">Kriterium</th>
                        <th scope="col">Bewertungsfrage</th>
                        <th scope="col" className="table__num">
                          Gewicht
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {goal.criteria.map((criterion) => (
                        <tr key={criterion.id}>
                          <td>
                            <span className="criterion-name">
                              {criterion.name}
                            </span>
                            {criterion.note ? (
                              <span className="criterion-note">
                                {criterion.note}
                              </span>
                            ) : null}
                          </td>
                          <td className="table__question">
                            {criterion.question}
                          </td>
                          <td className="table__num">
                            <div className="weight-cell">
                              <label className="weight-field">
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  step={5}
                                  value={criterion.weight ?? ""}
                                  placeholder="offen"
                                  onChange={(event) => {
                                    const raw = event.target.value;
                                    if (raw === "") {
                                      setWeight(criterion.id, null);
                                    } else {
                                      setWeight(criterion.id, Number(raw));
                                    }
                                  }}
                                  aria-label={`Gewicht für ${criterion.name}`}
                                />
                                <span>%</span>
                              </label>
                              {criterion.weight === null ? (
                                <span className="hint hint--tight">
                                  provisorisch{" "}
                                  {n1((effective[criterion.id] ?? 0) * 100)} %
                                </span>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      <div className="card note-card">
        <CardHead title="Hinweise zur Bewertung" />
        <ul className="note-list">
          <li>
            <strong>Normalisierung:</strong> Liegen die Gewichte eines Ziels nicht
            bei 100 %, werden sie für die Berechnung auf 100 % normalisiert. Ein
            rotes Σ zeigt eine unvollständige Gewichtung.
          </li>
          <li>
            <strong>Angepasste Formulierungen:</strong> «Schonung von Reserven und
            Liquidität» und «Tragbare Folgekosten» waren in der Review-Fassung
            invers formuliert. Eine hohe Belastung wäre dort als hoher Beitrag
            gewertet worden; das Instrument dreht die Polarität deshalb um.
          </li>
          <li>
            <strong>Offene Gewichte:</strong> Bis zur Festlegung durch den
            Vorstand verteilt das Instrument den offenen Anteil gleichmässig auf
            die betroffenen Kriterien.
          </li>
        </ul>
      </div>
    </>
  );
}
