import { ArrowRight, Check } from "lucide-react";
import { Donut } from "../components/Donut";
import { Skyline } from "../components/Skyline";
import {
  AchievementBadge,
  CardHead,
  PillarIcon,
  PillarScores,
  Progress,
  StatusBadge,
  TendencyBadge,
  projectStatusMeta,
  projectStatusOrder,
} from "../components/ui";
import {
  PILLAR_ORDER,
  getPillar,
  goalsByPillar,
  pillars,
} from "../data/instrument";
import {
  featuredProjectId,
  nextStepProjectIds,
  projects,
} from "../data/seed";
import { chf, dateShort, dateStamp, n0, n1, pct } from "../lib/format";
import { achievementByPillar, evaluate, evaluationNote } from "../lib/scoring";
import { useStore } from "../lib/store";

export function Dashboard() {
  const { assessments, goals } = useStore();
  const achievement = achievementByPillar(assessments, goals);

  const featuredProject =
    projects.find((project) => project.id === featuredProjectId) ?? projects[0];
  const featuredAssessment = assessments[featuredProject.id];
  const selectedGoals = goals.filter((goal) =>
    featuredAssessment?.goalIds.includes(goal.id),
  );
  const evaluation = evaluate(selectedGoals, featuredAssessment?.scores ?? {});

  const statusSegments = projectStatusOrder.map((status) => ({
    label: status,
    value: projects.filter((project) => project.status === status).length,
    color: projectStatusMeta[status].color,
  }));

  const nextSteps = nextStepProjectIds
    .map((id) => projects.find((project) => project.id === id))
    .filter((project): project is (typeof projects)[number] =>
      Boolean(project),
    );

  const lastUpdated = Object.values(assessments).reduce(
    (latest, assessment) =>
      assessment.updatedAt > latest ? assessment.updatedAt : latest,
    "2026-11-30T00:00:00+01:00",
  );

  return (
    <>
      <div className="dash-hero">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Herzlich willkommen im Führungsinstrument der Stadtmusik
            Winterthur.
          </p>
        </div>
        <div className="dash-hero__quote">
          <blockquote>
            «Musik verbindet Menschen – heute, morgen und über Grenzen hinweg.»
          </blockquote>
          <Skyline />
        </div>
      </div>

      <div className="dash-grid dash-grid--top">
        <section className="card pillars-panel">
          <CardHead title="Unsere vier Säulen" />
          <div className="pillar-grid">
            {pillars.map((pillar) => {
              const value = achievement[pillar.id];
              return (
                <div
                  key={pillar.id}
                  className={`pillar-card tone-${pillar.id}`}
                  title={
                    value === null
                      ? "Noch keine bewerteten Projekte"
                      : `${pct(value)} durchschnittliche Zielerreichung`
                  }
                >
                  <span className="pillar-card__icon">
                    <PillarIcon pillar={pillar.id} size={21} />
                  </span>
                  <span className="pillar-card__label">{pillar.name}</span>
                  <span className="pillar-card__claim">{pillar.claim}</span>
                  <div className="pillar-card__bottom">
                    <Progress value={value ?? 0} tone={pillar.id} />
                    <span className="pillar-card__value">
                      {value === null ? (
                        "–"
                      ) : (
                        <>
                          {n0(value)}
                          <small>%</small>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card status-card">
          <CardHead title="Projekte – Status" />
          <div className="status-card__body">
            <Donut
              segments={statusSegments}
              total={projects.length}
              label="Projekte nach Status"
            />
            <ul className="legend">
              {projectStatusOrder.map((status) => (
                <li key={status}>
                  <span
                    className="legend__dot"
                    style={{ background: projectStatusMeta[status].color }}
                  />
                  <span className="legend__label">{status}</span>
                  <strong>
                    {
                      projects.filter((project) => project.status === status)
                        .length
                    }
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card next-card">
          <CardHead title="Nächste Schritte" />
          <ul className="steps">
            {nextSteps.map((project) => (
              <li key={project.id}>
                <a className="step-row" href={`#/projekte/${project.id}`}>
                  <span
                    className="step-row__dot"
                    style={{ background: projectStatusMeta[project.status].color }}
                  />
                  <span className="step-row__text">
                    <strong>{project.title}</strong>
                    <span>{project.milestone}</span>
                  </span>
                  <time>
                    {project.deadline ? dateShort(project.deadline) : "–"}
                  </time>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="dash-grid dash-grid--middle">
        <section className="card projects-card">
          <CardHead title="Aktuelle Projekte" />
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Projekt_ID</th>
                  <th scope="col">Titel</th>
                  <th scope="col">Kategorie</th>
                  <th scope="col">Status</th>
                  <th scope="col">Nächster Meilenstein</th>
                </tr>
              </thead>
              <tbody>
                {projects.slice(0, 5).map((project) => (
                  <tr key={project.id}>
                    <td className="table__id">{project.id}</td>
                    <td>
                      <a className="table__link" href={`#/projekte/${project.id}`}>
                        {project.title}
                      </a>
                    </td>
                    <td className="table__muted">{project.category}</td>
                    <td>
                      <StatusBadge status={project.status} />
                    </td>
                    <td className="table__muted">{project.milestone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card__foot card__foot--right">
            <a className="text-link" href="#/projekte">
              Alle Projekte ansehen <ArrowRight size={14} />
            </a>
          </div>
        </section>

        <section className="card overview-card">
          <CardHead title="Strategische Ziele – Übersicht" />
          <div className="overview">
            <div className="overview__head">
              <span>Leitbild</span>
              <span>Anzahl Ziele</span>
              <span>Erfüllungsgrad</span>
              <span>Status</span>
            </div>
            {PILLAR_ORDER.map((pillarId) => {
              const pillar = getPillar(pillarId);
              const value = achievement[pillarId];
              return (
                <div className="overview__row" key={pillarId}>
                  <span className="overview__name">
                    <span className={`overview__icon tone-${pillarId}`}>
                      <PillarIcon pillar={pillarId} size={17} />
                    </span>
                    {pillar.name}
                  </span>
                  <span className="overview__count">
                    {goalsByPillar(pillarId).length}
                  </span>
                  <span className="overview__meter">
                    <Progress value={value ?? 0} tone={pillarId} />
                    <span>{value === null ? "–" : pct(value)}</span>
                  </span>
                  <span>
                    <AchievementBadge value={value} />
                  </span>
                </div>
              );
            })}
          </div>
          <div className="card__foot card__foot--right">
            <a className="text-link" href="#/ziele">
              Zu den strategischen Zielen <ArrowRight size={14} />
            </a>
          </div>
        </section>
      </div>

      <section className="card example-card">
        <CardHead
          title="Beispiel: Projektbewertung"
          subtitle="So wird ein Vorhaben gegen die Strategie geprüft."
          actions={
            <>
              <StatusBadge status={featuredProject.status} />
              <a
                className="text-link"
                href={`#/bewertung/${featuredProject.id}`}
              >
                Bewertung öffnen <ArrowRight size={14} />
              </a>
            </>
          }
        />
        <div className="example-grid">
          <div className="example-project">
            {featuredProject.image ? (
              <img
                className="example-project__image"
                src={featuredProject.image}
                alt="Gefaltete rote Sommeruniformen mit weissen Handschuhen"
              />
            ) : (
              <div className="example-project__placeholder" aria-hidden="true" />
            )}
            <div className="example-project__body">
              <h3>{featuredProject.title}</h3>
              <dl className="meta-list">
                <div>
                  <dt>Projekt-ID</dt>
                  <dd>{featuredProject.id}</dd>
                </div>
                <div>
                  <dt>Kategorie</dt>
                  <dd>{featuredProject.category}</dd>
                </div>
                <div>
                  <dt>Verantwortlich</dt>
                  <dd>{featuredProject.owner}</dd>
                </div>
                <div>
                  <dt>Budget (CHF)</dt>
                  <dd>{chf(featuredProject.budget)}</dd>
                </div>
                <div>
                  <dt>Geplante Umsetzung</dt>
                  <dd>{featuredProject.year}</dd>
                </div>
              </dl>
              <p className="example-project__desc">
                {featuredProject.description}
              </p>
            </div>
          </div>

          <div className="example-goals">
            <div className="mini-head">
              <h4>Relevante strategische Ziele</h4>
            </div>
            <ul className="goal-checks">
              {selectedGoals.map((goal) => (
                <li key={goal.id}>
                  <span className={`check-box tone-${goal.pillar}`}>
                    <Check size={11} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{goal.id}</strong>
                    {goal.title}
                  </span>
                </li>
              ))}
              {selectedGoals.length === 0 ? (
                <li className="goal-checks__empty">
                  Für dieses Projekt sind noch keine Ziele gewählt.
                </li>
              ) : null}
            </ul>
            <p className="hint">
              Musik ist nicht Teil dieser Bewertung – deshalb bleibt die vierte
              Säule ohne Wert.
            </p>
            <a
              className="btn btn--quiet btn--sm"
              href={`#/bewertung/${featuredProject.id}`}
            >
              Ziele bearbeiten
            </a>
          </div>

          <div className="example-criteria">
            <div className="mini-head">
              <h4>Kriterien und Bewertung</h4>
              <span>
                {evaluation.rated} / {evaluation.criteriaCount}
              </span>
            </div>
            <div className="mini-table-wrap">
              <table className="table table--mini">
                <thead>
                  <tr>
                    <th scope="col">Kriterium</th>
                    <th scope="col">Gew.</th>
                    <th scope="col">Bew.</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedGoals.flatMap((goal) =>
                    goal.criteria.map((criterion) => (
                      <tr key={criterion.id}>
                        <td>
                          <span
                            className={`inline-dot tone-${goal.pillar}`}
                            aria-hidden="true"
                          />
                          {criterion.name}
                        </td>
                        <td>
                          {criterion.weight === null ? (
                            <span className="open-flag">offen</span>
                          ) : (
                            pct(criterion.weight)
                          )}
                        </td>
                        <td>
                          <strong>
                            {featuredAssessment?.scores[criterion.id] ?? "–"}
                          </strong>
                        </td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="example-eval">
            <div className="mini-head">
              <h4>Auswertung</h4>
            </div>
            <PillarScores pillars={evaluation.pillars} compact />
            <div className="eval-total">
              <span>Gesamtbewertung</span>
              <div>
                <strong>
                  {evaluation.total === null ? "–" : n1(evaluation.total)}
                </strong>
                <span>/ 5.0</span>
              </div>
            </div>
            <div className="example-eval__tendency">
              {evaluation.tendency ? (
                <TendencyBadge tendency={evaluation.tendency} />
              ) : (
                <span className="hint">Noch keine Tendenz</span>
              )}
            </div>
            <p className="eval-note">{evaluationNote(evaluation)}</p>
            <a
              className="text-link"
              href={`#/bewertung/${featuredProject.id}`}
            >
              Zur vollständigen Bewertung <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      <footer className="page-foot">
        <span>Letzte Aktualisierung: {dateStamp(lastUpdated)}</span>
        <span>Version 1.0 · Stadtmusik Winterthur</span>
      </footer>
    </>
  );
}
