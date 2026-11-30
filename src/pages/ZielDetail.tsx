import { ArrowRight, FolderKanban } from "lucide-react";
import {
  BackLink,
  Badge,
  CardHead,
  EmptyState,
  PageHead,
  PillarTag,
  PriorityBadge,
  Progress,
  StatusBadge,
} from "../components/ui";
import { projects } from "../data/seed";
import { n1, pct } from "../lib/format";
import {
  effectiveWeights,
  goalScore,
  goalStats,
} from "../lib/scoring";
import { useStore } from "../lib/store";

export function ZielDetail({ goalId }: { goalId: string }) {
  const { goals, assessments } = useStore();
  const goal = goals.find((item) => item.id === goalId);

  if (!goal) {
    return (
      <EmptyState
        title="Ziel nicht gefunden"
        text="Das gewählte strategische Ziel existiert nicht."
        action={
          <a className="btn btn--primary" href="#/ziele">
            Zur Übersicht
          </a>
        }
      />
    );
  }

  const stats = goalStats(goal, assessments);
  const weights = effectiveWeights(goal.criteria);
  const openWeights = goal.criteria.filter(
    (criterion) => criterion.weight === null,
  ).length;
  const defined = goal.criteria.reduce(
    (sum, criterion) => sum + (criterion.weight ?? 0),
    0,
  );
  const related = projects.filter((project) =>
    assessments[project.id]?.goalIds.includes(goal.id),
  );

  return (
    <>
      <div className="detail-head">
        <BackLink href="/ziele">Alle strategischen Ziele</BackLink>
        <PageHead
          title={goal.title}
          subtitle={goal.description}
          actions={
            <a
              className="btn btn--primary"
              href={`#/kriterien/${goal.id}`}
            >
              Gewichtung bearbeiten <ArrowRight size={15} />
            </a>
          }
        />
        <div className="detail-head__meta">
          <span className="mono">{goal.id}</span>
          <PillarTag pillar={goal.pillar} />
          <PriorityBadge priority={goal.priority} />
          <Badge tone="neutral">Verantwortlich: {goal.owner}</Badge>
        </div>
      </div>

      <div className="detail-grid">
        <section className="card">
          <CardHead
            title="Kriterien und Bewertungsfragen"
            subtitle="Der Zielscore ist der gewichtete Mittelwert der bewerteten Kriterien."
            actions={
              <Badge tone={openWeights > 0 ? "amber" : "green"}>
                {openWeights > 0
                  ? `${openWeights} offen · Σ ${pct(defined)}`
                  : "Gewichtung definiert"}
              </Badge>
            }
          />
          <div className="table-wrap">
            <table className="table table--criteria">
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
                      <span className="criterion-name">{criterion.name}</span>
                      {criterion.note ? (
                        <span className="criterion-note">{criterion.note}</span>
                      ) : null}
                    </td>
                    <td className="table__question">{criterion.question}</td>
                    <td className="table__num">
                      {criterion.weight === null ? (
                        <>
                          <Badge tone="amber">offen</Badge>
                          <span className="hint">
                            provisorisch {pct((weights[criterion.id] ?? 0) * 100)}
                          </span>
                        </>
                      ) : (
                        <span className="weight-value">
                          {pct(criterion.weight)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="detail-aside">
          <section className="card">
            <CardHead title="Bewertung dieses Ziels" />
            <div className="score-panel">
              <div>
                <span className="stat__label">Durchschnitt</span>
                <span className="score-panel__value">
                  {stats.average === null ? "–" : n1(stats.average)}
                  <span>/ 5.0</span>
                </span>
              </div>
              <div>
                <span className="stat__label">Bewertungen</span>
                <span className="score-panel__value">{stats.ratings}</span>
              </div>
            </div>
            <Progress value={stats.average ?? 0} max={5} tone={goal.pillar} />
            <p className="hint">
              Grundlage: {stats.projects}{" "}
              {stats.projects === 1 ? "Projektbewertung" : "Projektbewertungen"}.
            </p>
          </section>

          <section className="card">
            <CardHead
              title="Projekte mit diesem Ziel"
              actions={
                <Badge tone="neutral">{related.length}</Badge>
              }
            />
            {related.length === 0 ? (
              <div className="empty-inline">
                <FolderKanban size={18} aria-hidden="true" />
                Noch kein Projekt ausgewählt.
              </div>
            ) : (
              <ul className="related-list">
                {related.map((project) => {
                  const assessment = assessments[project.id];
                  const score = goalScore(goal, assessment.scores);
                  return (
                    <li key={project.id}>
                      <a href={`#/bewertung/${project.id}`}>
                        <span className="related-list__main">
                          <strong>{project.title}</strong>
                          <StatusBadge status={project.status} />
                        </span>
                        <span className="related-list__side">
                          {score === null ? "–" : n1(score)}
                          <ArrowRight size={13} />
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card">
            <CardHead title="Gewichtung" />
            <p className="hint">
              {openWeights > 0
                ? `Für dieses Ziel sind ${openWeights} von ${goal.criteria.length} Gewichten noch offen. Das Instrument rechnet bis zur Festlegung provisorisch.`
                : "Alle Gewichte dieses Ziels sind definiert und ergeben zusammen 100 %."}
            </p>
            <a className="text-link" href={`#/kriterien/${goal.id}`}>
              Gewichte im Detail ansehen <ArrowRight size={14} />
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}
