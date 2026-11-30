import { ArrowRight, CalendarDays, Coins, FolderKanban, Users } from "lucide-react";
import {
  BackLink,
  Badge,
  CardHead,
  EmptyState,
  PageHead,
  PillarScores,
  StatusBadge,
  TendencyBadge,
} from "../components/ui";
import { projects } from "../data/seed";
import { chf, dateLong, dateShort, n1 } from "../lib/format";
import { evaluate, evaluationNote } from "../lib/scoring";
import { useStore } from "../lib/store";

export function ProjektDetail({ projectId }: { projectId: string }) {
  const { assessments, goals, decisions } = useStore();
  const project = projects.find((item) => item.id === projectId);

  if (!project) {
    return (
      <EmptyState
        title="Projekt nicht gefunden"
        text="Das gewählte Projekt existiert nicht."
        action={
          <a className="btn btn--primary" href="#/projekte">
            Zur Projektübersicht
          </a>
        }
      />
    );
  }

  const assessment = assessments[project.id];
  const selectedGoals = assessment
    ? goals.filter((goal) => assessment.goalIds.includes(goal.id))
    : [];
  const evaluation = assessment
    ? evaluate(selectedGoals, assessment.scores)
    : null;
  const projectDecisions = decisions.filter(
    (decision) => decision.projectId === project.id,
  );

  return (
    <>
      <div className="detail-head">
        <BackLink href="/projekte">Alle Projekte</BackLink>
        <PageHead
          title={project.title}
          subtitle={`${project.category} · ${project.id}`}
          actions={
            <>
              <StatusBadge status={project.status} />
              <a
                className="btn btn--primary"
                href={`#/bewertung/${project.id}`}
              >
                {assessment ? "Bewertung öffnen" : "Bewertung starten"}{" "}
                <ArrowRight size={15} />
              </a>
            </>
          }
        />
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="card">
            {project.image ? (
              <img
                className="project-hero"
                src={project.image}
                alt="Gefaltete rote Sommeruniformen mit weissen Handschuhen"
              />
            ) : null}
            <div className="project-body">
              <CardHead title="Projektbeschreibung" />
              <p className="project-description">{project.description}</p>
              <dl className="meta-grid">
                <div>
                  <dt>Projekt-ID</dt>
                  <dd>{project.id}</dd>
                </div>
                <div>
                  <dt>Kategorie</dt>
                  <dd>{project.category}</dd>
                </div>
                <div>
                  <dt>Verantwortlich</dt>
                  <dd>
                    <Users size={14} aria-hidden="true" /> {project.owner}
                  </dd>
                </div>
                <div>
                  <dt>Budget</dt>
                  <dd>
                    <Coins size={14} aria-hidden="true" /> {chf(project.budget)}
                  </dd>
                </div>
                <div>
                  <dt>Geplante Umsetzung</dt>
                  <dd>
                    <CalendarDays size={14} aria-hidden="true" /> {project.year}
                  </dd>
                </div>
                <div>
                  <dt>Nächster Meilenstein</dt>
                  <dd>{project.milestone}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="card">
            <CardHead
              title="Strategische Bewertung"
              actions={
                assessment ? (
                  <Badge
                    tone={assessment.status === "Entschieden" ? "green" : "neutral"}
                  >
                    {assessment.status}
                  </Badge>
                ) : null
              }
            />
            {assessment && evaluation ? (
              <div className="project-evaluation">
                <div className="project-evaluation__summary">
                  <div className="eval-total eval-total--inline">
                    <span>Gesamtbewertung</span>
                    <div>
                      <strong>
                        {evaluation.total === null ? "–" : n1(evaluation.total)}
                      </strong>
                      <span>/ 5.0</span>
                    </div>
                  </div>
                  {evaluation.tendency ? (
                    <TendencyBadge tendency={evaluation.tendency} />
                  ) : null}
                </div>
                <PillarScores pillars={evaluation.pillars} />
                <p className="eval-note">{evaluationNote(evaluation)}</p>
                <div className="chips">
                  {selectedGoals.map((goal) => (
                    <a
                      key={goal.id}
                      className={`goal-chip tone-${goal.pillar}`}
                      href={`#/ziele/${goal.id}`}
                    >
                      {goal.id}
                      <span>{goal.title}</span>
                    </a>
                  ))}
                </div>
                <a className="text-link" href={`#/bewertung/${project.id}`}>
                  Bewertung öffnen <ArrowRight size={14} />
                </a>
              </div>
            ) : (
              <div className="empty-inline">
                <FolderKanban size={18} aria-hidden="true" />
                Dieses Projekt wurde noch nicht bewertet.
                <a className="text-link" href={`#/bewertung/${project.id}`}>
                  Jetzt bewerten <ArrowRight size={14} />
                </a>
              </div>
            )}
          </section>

          {projectDecisions.length > 0 ? (
            <section className="card">
              <CardHead title="Entscheide zu diesem Projekt" />
              <ul className="decision-mini-list">
                {projectDecisions.map((decision) => (
                  <li key={decision.id}>
                    <div className="decision-mini-list__head">
                      <span>{dateLong(decision.date)}</span>
                      <TendencyBadge tendency={decision.tendency} />
                      <strong>{n1(decision.score)} / 5.0</strong>
                    </div>
                    <p>{decision.rationale}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="detail-aside">
          <section className="card">
            <CardHead title="Nächster Schritt" />
            <div className="next-step">
              <span className="next-step__label">Meilenstein</span>
              <strong>{project.milestone}</strong>
              <span className="next-step__date">
                {project.deadline ? dateShort(project.deadline) : "Keine Frist"}
              </span>
            </div>
            <p className="hint">
              Verantwortlich: {project.owner}. Der Meilenstein wird im
              Entscheidarchiv nachgeführt.
            </p>
          </section>

          <section className="card">
            <CardHead title="Steckbrief" />
            <dl className="meta-list meta-list--stacked">
              <div>
                <dt>Status</dt>
                <dd>
                  <StatusBadge status={project.status} />
                </dd>
              </div>
              <div>
                <dt>Budget</dt>
                <dd>{chf(project.budget)}</dd>
              </div>
              <div>
                <dt>Jahr</dt>
                <dd>{project.year}</dd>
              </div>
              <div>
                <dt>Frist</dt>
                <dd>{project.deadline ? dateShort(project.deadline) : "–"}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
