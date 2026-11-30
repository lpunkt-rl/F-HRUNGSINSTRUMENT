import { useMemo, useState } from "react";
import { ArrowRight, Target } from "lucide-react";
import {
  Badge,
  PageHead,
  PillarTag,
  PriorityBadge,
  Progress,
} from "../components/ui";
import { PILLAR_ORDER, getPillar, totalCriteria } from "../data/instrument";
import { n1, pct } from "../lib/format";
import { achievementByPillar, goalStats } from "../lib/scoring";
import { useStore } from "../lib/store";
import type { Owner, PillarId, Priority } from "../types";

export function Ziele() {
  const { goals, assessments } = useStore();
  const [pillar, setPillar] = useState<PillarId | "alle">("alle");
  const [priority, setPriority] = useState<Priority | "alle">("alle");
  const [owner, setOwner] = useState<Owner | "alle">("alle");
  const [query, setQuery] = useState("");

  const achievement = achievementByPillar(assessments, goals);
  const openWeights = goals.reduce(
    (count, goal) =>
      count +
      goal.criteria.filter((criterion) => criterion.weight === null).length,
    0,
  );

  const averageAchievement = (() => {
    const values = Object.values(achievement).filter(
      (value): value is number => value !== null,
    );
    return values.length > 0
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;
  })();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return goals.filter((goal) => {
      if (pillar !== "alle" && goal.pillar !== pillar) return false;
      if (priority !== "alle" && goal.priority !== priority) return false;
      if (owner !== "alle" && goal.owner !== owner) return false;
      if (
        needle &&
        !`${goal.id} ${goal.title} ${goal.description}`
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [goals, pillar, priority, owner, query]);

  return (
    <>
      <PageHead
        title="Strategische Ziele"
        subtitle="16 Ziele in vier Säulen – die Grundlage jeder Projektbewertung."
        actions={
          <a className="btn btn--primary" href="#/bewertung">
            Projekt bewerten <ArrowRight size={15} />
          </a>
        }
      />

      <section className="card stat-strip">
        <div className="stat">
          <span className="stat__label">Strategische Ziele</span>
          <span className="stat__value">{goals.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Kriterien</span>
          <span className="stat__value">{totalCriteria}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Offene Gewichte</span>
          <span className="stat__value">{openWeights}</span>
          <span className="stat__note">provisorisch gewichtet</span>
        </div>
        <div className="stat">
          <span className="stat__label">Ø Zielerreichung</span>
          <span className="stat__value">
            {averageAchievement === null ? "–" : pct(averageAchievement)}
          </span>
          <span className="stat__note">über alle bewerteten Projekte</span>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Säule filtern">
          <button
            type="button"
            role="tab"
            aria-selected={pillar === "alle"}
            className={`tab${pillar === "alle" ? " is-active" : ""}`}
            onClick={() => setPillar("alle")}
          >
            Alle <span>{goals.length}</span>
          </button>
          {PILLAR_ORDER.map((pillarId) => {
            const count = goals.filter((goal) => goal.pillar === pillarId).length;
            return (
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
                {getPillar(pillarId).name} <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="toolbar__controls">
          <input
            type="search"
            className="input input--search"
            placeholder="Ziel suchen …"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Strategische Ziele durchsuchen"
          />
          <select
            className="select"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as Priority | "alle")
            }
            aria-label="Nach Priorität filtern"
          >
            <option value="alle">Alle Prioritäten</option>
            <option value="Hoch">Priorität Hoch</option>
            <option value="Mittel">Priorität Mittel</option>
          </select>
          <select
            className="select"
            value={owner}
            onChange={(event) => setOwner(event.target.value as Owner | "alle")}
            aria-label="Nach Verantwortlichkeit filtern"
          >
            <option value="alle">Alle Verantwortlichen</option>
            <option value="Vorstand">Vorstand</option>
            <option value="MuKo">MuKo</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <Target size={26} aria-hidden="true" />
          <h3>Keine Ziele gefunden</h3>
          <p>Passe die Filter an oder suche nach einem anderen Begriff.</p>
          <button
            type="button"
            className="btn btn--quiet btn--sm"
            onClick={() => {
              setPillar("alle");
              setPriority("alle");
              setOwner("alle");
              setQuery("");
            }}
          >
            Filter zurücksetzen
          </button>
        </div>
      ) : (
        <div className="goal-grid">
          {filtered.map((goal) => {
            const stats = goalStats(goal, assessments);
            const provisional = goal.criteria.some(
              (criterion) => criterion.weight === null,
            );
            return (
              <a
                key={goal.id}
                className={`goal-card tone-${goal.pillar}`}
                href={`#/ziele/${goal.id}`}
              >
                <div className="goal-card__top">
                  <PillarTag pillar={goal.pillar} />
                  <PriorityBadge priority={goal.priority} />
                </div>
                <span className="goal-card__id">{goal.id}</span>
                <h2>{goal.title}</h2>
                <p className="goal-card__description">{goal.description}</p>
                <div className="goal-card__meta">
                  <span>{goal.owner}</span>
                  <span>{goal.criteria.length} Kriterien</span>
                  <span>
                    {stats.projects} {stats.projects === 1 ? "Projekt" : "Projekte"}
                  </span>
                  {provisional ? (
                    <Badge tone="amber">Gewichtung offen</Badge>
                  ) : null}
                </div>
                <div className="goal-card__foot">
                  <span className="goal-card__score">
                    {stats.average === null
                      ? "Noch nicht bewertet"
                      : `Ø ${n1(stats.average)} / 5.0`}
                  </span>
                  <span className="goal-card__link">
                    Ziel ansehen <ArrowRight size={14} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}

      <div className="legend-note">
        <Progress value={averageAchievement ?? 0} tone="navy" />
        <span>
          Zielerreichung = durchschnittlicher Zielscore der Projekte, die dieses
          Ziel gewählt haben.
        </span>
      </div>
    </>
  );
}
