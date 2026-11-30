import { useMemo, useState } from "react";
import { ArrowRight, Gavel } from "lucide-react";
import {
  Badge,
  EmptyState,
  PageHead,
  TendencyBadge,
} from "../components/ui";
import { PILLAR_ORDER, getPillar } from "../data/instrument";
import { dateLong, n1 } from "../lib/format";
import { useStore } from "../lib/store";
import type { PillarId, Tendency } from "../types";

const tendencies: Tendency[] = [
  "Durchführen",
  "Überarbeiten",
  "Nicht weiterverfolgen",
];

export function Entscheide() {
  const { decisions } = useStore();
  const [filter, setFilter] = useState<Tendency | "alle">("alle");

  const filtered = useMemo(
    () =>
      filter === "alle"
        ? decisions
        : decisions.filter((decision) => decision.tendency === filter),
    [decisions, filter],
  );

  const average =
    decisions.length > 0
      ? decisions.reduce((sum, decision) => sum + decision.score, 0) /
        decisions.length
      : null;

  const approved = decisions.filter(
    (decision) => decision.tendency === "Durchführen",
  ).length;

  return (
    <>
      <PageHead
        title="Entscheide"
        subtitle="Jede Bewertung endet mit einem nachvollziehbar dokumentierten Beschluss."
        actions={
          <a className="btn btn--primary" href="#/bewertung">
            Neue Bewertung <ArrowRight size={15} />
          </a>
        }
      />

      <section className="card stat-strip">
        <div className="stat">
          <span className="stat__label">Dokumentierte Entscheide</span>
          <span className="stat__value">{decisions.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Ø Gesamtscore</span>
          <span className="stat__value">
            {average === null ? "–" : n1(average)}
            <small>/ 5.0</small>
          </span>
        </div>
        <div className="stat">
          <span className="stat__label">Durchführen</span>
          <span className="stat__value">{approved}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Überarbeiten</span>
          <span className="stat__value">
            {
              decisions.filter(
                (decision) => decision.tendency === "Überarbeiten",
              ).length
            }
          </span>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Entscheide filtern">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "alle"}
            className={`tab${filter === "alle" ? " is-active" : ""}`}
            onClick={() => setFilter("alle")}
          >
            Alle <span>{decisions.length}</span>
          </button>
          {tendencies.map((tendency) => (
            <button
              key={tendency}
              type="button"
              role="tab"
              aria-selected={filter === tendency}
              className={`tab${filter === tendency ? " is-active" : ""}`}
              onClick={() => setFilter(tendency)}
            >
              {tendency}{" "}
              <span>
                {
                  decisions.filter(
                    (decision) => decision.tendency === tendency,
                  ).length
                }
              </span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Gavel size={26} />}
            title="Keine Entscheide in dieser Auswahl"
            text="Sobald eine Bewertung abgeschlossen und dokumentiert ist, erscheint der Entscheid hier."
            action={
              <a className="btn btn--primary" href="#/bewertung">
                Projekt bewerten
              </a>
            }
          />
        </div>
      ) : (
        <div className="decision-grid">
          {filtered.map((decision) => (
            <article className="card decision-card" key={decision.id}>
              <div className="decision-card__head">
                <span className="decision-card__date">
                  {dateLong(decision.date)}
                </span>
                <Badge tone="neutral">{decision.id}</Badge>
              </div>
              <div className="decision-card__title">
                <h2>{decision.projectTitle}</h2>
                <span className="decision-card__score">
                  <strong>{n1(decision.score)}</strong>
                  <span>/ 5.0</span>
                </span>
              </div>
              <TendencyBadge tendency={decision.tendency} />
              <p className="decision-card__rationale">{decision.rationale}</p>
              <div className="decision-card__pillars">
                {PILLAR_ORDER.filter(
                  (pillar) => decision.pillarScores[pillar] !== undefined,
                ).map((pillar) => (
                  <span
                    key={pillar}
                    className={`pillar-chip tone-${pillar}`}
                  >
                    {getPillar(pillar as PillarId).name}{" "}
                    <strong>{n1(decision.pillarScores[pillar] ?? 0)}</strong>
                  </span>
                ))}
              </div>
              <div className="decision-card__foot">
                <span>Dokumentiert durch {decision.decidedBy}</span>
                <a href={`#/projekte/${decision.projectId}`}>
                  Projekt öffnen <ArrowRight size={13} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
