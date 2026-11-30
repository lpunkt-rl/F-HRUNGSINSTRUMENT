import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  MessageSquare,
  Scale,
} from "lucide-react";
import { Rating } from "../components/Rating";
import {
  BackLink,
  Badge,
  CardHead,
  EmptyState,
  Modal,
  PageHead,
  PillarScores,
  PillarTag,
  Progress,
  ScaleLegend,
  StatusBadge,
  TendencyBadge,
  projectStatusMeta,
} from "../components/ui";
import { PILLAR_ORDER } from "../data/instrument";
import { projects } from "../data/seed";
import { chf, dateShort, n1, pct } from "../lib/format";
import { navigate } from "../lib/router";
import {
  evaluate,
  evaluationNote,
  goalScore,
  isProvisional,
} from "../lib/scoring";
import { useStore } from "../lib/store";
import type { Project, Tendency } from "../types";

const processSteps = [
  "Projekt",
  "Strategische Ziele wählen",
  "Kriterien automatisch anzeigen",
  "Bewertung 0–5",
  "Gewichtung anwenden",
  "Gesamtscore berechnen",
  "Entscheid dokumentieren",
];

export function Bewertung({ projectId }: { projectId?: string }) {
  const project = projectId
    ? projects.find((item) => item.id === projectId)
    : undefined;

  if (!project) {
    return <ProjectPicker notFound={Boolean(projectId)} />;
  }

  return <Evaluator project={project} />;
}

function ProjectPicker({ notFound }: { notFound: boolean }) {
  const { assessments, goals } = useStore();

  const rows = projects.map((project) => {
    const assessment = assessments[project.id];
    const selected = assessment
      ? goals.filter((goal) => assessment.goalIds.includes(goal.id))
      : [];
    const evaluation =
      assessment && selected.length > 0
        ? evaluate(selected, assessment.scores)
        : null;
    return { project, assessment, evaluation };
  });

  return (
    <>
      <PageHead
        title="Projektbewertung"
        subtitle="Wähle ein Projekt und prüfe seinen Beitrag zu den strategischen Zielen."
      />

      {notFound ? (
        <div className="callout callout--warning">
          <Scale size={18} aria-hidden="true" />
          <div>
            <strong>Projekt nicht gefunden</strong>
            <p>Das gewählte Projekt existiert nicht. Wähle unten ein Projekt.</p>
          </div>
        </div>
      ) : null}

      <section className="card process-card">
        <CardHead
          title="Der Weg zur Bewertung"
          subtitle="Sieben Schritte – vom Projekt bis zum dokumentierten Entscheid."
        />
        <ol className="process-strip">
          {processSteps.map((step, index) => (
            <li key={step}>
              <span className="process-strip__num">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <CardHead
          title="Projekt auswählen"
          subtitle="Bewertungen lassen sich jederzeit wieder öffnen; Entwürfe werden automatisch gespeichert."
        />
        <div className="picker-list">
          {rows.map(({ project, assessment, evaluation }) => (
            <a
              key={project.id}
              className="picker-row"
              href={`#/bewertung/${project.id}`}
            >
              <span
                className="picker-row__dot"
                style={{
                  background: projectStatusMeta[project.status].color,
                }}
              />
              <span className="picker-row__main">
                <strong>{project.title}</strong>
                <small>
                  {project.id} · {project.category} · {chf(project.budget)}
                </small>
              </span>
              <span className="picker-row__status">
                <StatusBadge status={project.status} />
              </span>
              <span className="picker-row__evaluation">
                {evaluation?.total !== null && evaluation?.total !== undefined ? (
                  <>
                    <strong>{n1(evaluation.total)}</strong>
                    <span>/ 5.0</span>
                    <Badge
                      tone={
                        assessment?.status === "Entschieden" ? "green" : "neutral"
                      }
                    >
                      {assessment?.status}
                    </Badge>
                  </>
                ) : (
                  <span className="hint">Noch nicht bewertet</span>
                )}
              </span>
              <ChevronRight size={16} className="picker-row__arrow" />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

function Evaluator({ project }: { project: Project }) {
  const {
    goals,
    getAssessment,
    toggleGoal,
    setScore,
    setNote,
    documentDecision,
    lastSaved,
  } = useStore();

  const assessment = getAssessment(project.id);
  const selectedGoals = goals.filter((goal) =>
    assessment.goalIds.includes(goal.id),
  );
  const evaluation = evaluate(selectedGoals, assessment.scores);

  const [decisionOpen, setDecisionOpen] = useState(false);
  const [tendency, setTendency] = useState<Tendency>(
    evaluation.tendency ?? "Überarbeiten",
  );
  const [rationale, setRationale] = useState("");
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({});
  const [justDecided, setJustDecided] = useState(false);

  const steps = [
    { label: "Projekt", done: true, hint: project.id },
    {
      label: "Ziele",
      done: selectedGoals.length > 0,
      hint: `${selectedGoals.length} gewählt`,
    },
    {
      label: "Kriterien",
      done: selectedGoals.length > 0,
      hint: `${evaluation.criteriaCount} automatisch`,
    },
    {
      label: "Bewertung",
      done: evaluation.complete,
      hint: `${evaluation.rated} / ${evaluation.criteriaCount}`,
    },
    {
      label: "Gewichtung",
      done: !evaluation.provisional,
      caution: evaluation.provisional,
      hint: evaluation.provisional ? "offen" : "definiert",
    },
    {
      label: "Gesamtscore",
      done: evaluation.total !== null,
      hint: evaluation.total === null ? "–" : n1(evaluation.total),
    },
    {
      label: "Entscheid",
      done: assessment.status === "Entschieden",
      hint: assessment.status,
    },
  ];
  const currentIndex = steps.findIndex((step) => !step.done);

  function openDecision() {
    setTendency(evaluation.tendency ?? "Überarbeiten");
    setRationale(evaluationNote(evaluation));
    setDecisionOpen(true);
  }

  function confirmDecision() {
    documentDecision(project.id, tendency, rationale);
    setDecisionOpen(false);
    setJustDecided(true);
  }

  function togglePillarSelection(pillarGoals: typeof goals) {
    const allSelected = pillarGoals.every((goal) =>
      assessment.goalIds.includes(goal.id),
    );
    for (const goal of pillarGoals) {
      const selected = assessment.goalIds.includes(goal.id);
      if (allSelected ? selected : !selected) {
        toggleGoal(project.id, goal.id);
      }
    }
  }

  return (
    <>
      <div className="detail-head">
        <BackLink href="/bewertung">Projekt wählen</BackLink>
        <PageHead
          title="Projektbewertung"
          subtitle={`${project.title} · ${project.id}`}
          actions={
            <select
              className="select select--project"
              value={project.id}
              onChange={(event) =>
                navigate(`/bewertung/${event.target.value}`)
              }
              aria-label="Projekt wechseln"
            >
              {projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          }
        />
      </div>

      <section className="card stepper-card">
        <ol className="stepper">
          {steps.map((step, index) => (
            <li
              key={step.label}
              className={`stepper__step${step.done ? " is-done" : ""}${
                step.caution ? " is-caution" : ""
              }${index === currentIndex ? " is-current" : ""}`}
            >
              <span className="stepper__marker">
                {step.done ? <Check size={13} /> : index + 1}
              </span>
              <span className="stepper__text">
                <span className="stepper__label">{step.label}</span>
                <span className="stepper__hint">{step.hint}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="evaluator-layout">
        <div className="evaluator-main">
          <section className="card">
            <CardHead
              title="Strategische Ziele"
              subtitle="Wähle die Ziele, zu denen das Projekt beiträgt. Die Kriterien erscheinen automatisch."
              actions={
                <Badge tone={selectedGoals.length > 0 ? "navy" : "amber"}>
                  {selectedGoals.length} Ziele gewählt
                </Badge>
              }
            />
            <div className="goal-picker">
              {PILLAR_ORDER.map((pillarId) => {
                const pillarGoals = goals.filter(
                  (goal) => goal.pillar === pillarId,
                );
                const selectedCount = pillarGoals.filter((goal) =>
                  assessment.goalIds.includes(goal.id),
                ).length;
                const allSelected = selectedCount === pillarGoals.length;
                return (
                  <div
                    className={`goal-picker__group tone-${pillarId}`}
                    key={pillarId}
                  >
                    <div className="goal-picker__head">
                      <PillarTag pillar={pillarId} />
                      <span className="goal-picker__count">
                        {selectedCount}/{pillarGoals.length}
                      </span>
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => togglePillarSelection(pillarGoals)}
                      >
                        {allSelected ? "Keine" : "Alle"}
                      </button>
                    </div>
                    {pillarGoals.map((goal) => {
                      const selected = assessment.goalIds.includes(goal.id);
                      return (
                        <label
                          key={goal.id}
                          className={`goal-option${selected ? " is-selected" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleGoal(project.id, goal.id)}
                          />
                          <span className="goal-option__box">
                            <Check size={11} aria-hidden="true" />
                          </span>
                          <span className="goal-option__text">
                            <span className="goal-option__id">{goal.id}</span>
                            <span>{goal.title}</span>
                          </span>
                          <span className="goal-option__meta">
                            {selected ? goal.criteria.length : ""}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <CardHead
              title="Kriterien und Bewertung"
              subtitle="0 = kein Beitrag, 5 = sehr hoch. Die Gewichtung wird automatisch angewendet."
              actions={
                <span className="criteria-progress">
                  <strong>
                    {evaluation.rated}/{evaluation.criteriaCount}
                  </strong>{" "}
                  bewertet
                </span>
              }
            />
            <div className="criteria-toolbar">
              <ScaleLegend />
              {evaluation.provisional ? (
                <span className="inline-warning inline-warning--compact">
                  Gewichtung offen –{" "}
                  <a href="#/kriterien">provisorisch gewichtet</a>
                </span>
              ) : null}
            </div>

            {selectedGoals.length === 0 ? (
              <EmptyState
                icon={<Scale size={24} />}
                title="Noch keine Ziele gewählt"
                text="Sobald du ein strategisches Ziel auswählst, erscheinen hier seine Kriterien."
              />
            ) : (
              <div className="criterion-blocks">
                {selectedGoals.map((goal) => {
                  const score = goalScore(goal, assessment.scores);
                  const provisional = isProvisional(goal);
                  return (
                    <div
                      className={`criterion-block tone-${goal.pillar}`}
                      key={goal.id}
                    >
                      <div className="criterion-block__head">
                        <div>
                          <span className="criterion-block__id">{goal.id}</span>
                          <h3>{goal.title}</h3>
                        </div>
                        <div className="criterion-block__meta">
                          {provisional ? (
                            <Badge tone="amber">Gewichtung offen</Badge>
                          ) : null}
                          <span className="criterion-block__score">
                            {score === null ? "–" : n1(score)}
                            <small>/ 5.0</small>
                          </span>
                        </div>
                      </div>
                      <ul className="criterion-list">
                        {goal.criteria.map((criterion) => {
                          const note = assessment.notes[criterion.id] ?? "";
                          const noteOpen =
                            openNotes[criterion.id] ?? Boolean(note);
                          return (
                            <li className="criterion-row" key={criterion.id}>
                              <div className="criterion-row__info">
                                <div className="criterion-row__title">
                                  <span>{criterion.name}</span>
                                  <span
                                    className={`weight-tag${
                                      criterion.weight === null ? " is-open" : ""
                                    }`}
                                  >
                                    {criterion.weight === null
                                      ? "Gewicht offen"
                                      : pct(criterion.weight)}
                                  </span>
                                </div>
                                <p>{criterion.question}</p>
                                {criterion.note ? (
                                  <p className="criterion-row__note">
                                    {criterion.note}
                                  </p>
                                ) : null}
                                <button
                                  type="button"
                                  className="note-toggle"
                                  onClick={() =>
                                    setOpenNotes((previous) => ({
                                      ...previous,
                                      [criterion.id]: !noteOpen,
                                    }))
                                  }
                                  aria-expanded={noteOpen}
                                >
                                  <MessageSquare size={12} aria-hidden="true" />
                                  Bemerkung{note ? " (1)" : ""}
                                </button>
                                {noteOpen ? (
                                  <textarea
                                    className="note-input"
                                    rows={2}
                                    value={note}
                                    placeholder="Beobachtung, Auflage oder Begründung …"
                                    onChange={(event) =>
                                      setNote(
                                        project.id,
                                        criterion.id,
                                        event.target.value,
                                      )
                                    }
                                    aria-label={`Bemerkung zu ${criterion.name}`}
                                  />
                                ) : null}
                              </div>
                              <div className="criterion-row__rating">
                                <Rating
                                  name={`rating-${criterion.id}`}
                                  value={assessment.scores[criterion.id]}
                                  onChange={(value) =>
                                    setScore(project.id, criterion.id, value)
                                  }
                                  tone={goal.pillar}
                                />
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="evaluator-aside">
          <div className="aside-sticky">
            <section className="card project-summary">
              <div className="project-summary__head">
                <Badge tone="neutral">{project.id}</Badge>
                <StatusBadge status={project.status} />
              </div>
              <h2>{project.title}</h2>
              <p>{project.description}</p>
              <dl className="meta-list meta-list--stacked">
                <div>
                  <dt>Kategorie</dt>
                  <dd>{project.category}</dd>
                </div>
                <div>
                  <dt>Verantwortlich</dt>
                  <dd>{project.owner}</dd>
                </div>
                <div>
                  <dt>Budget</dt>
                  <dd>{chf(project.budget)}</dd>
                </div>
                <div>
                  <dt>Frist</dt>
                  <dd>
                    {project.deadline ? dateShort(project.deadline) : "–"}
                  </dd>
                </div>
              </dl>
              <a className="text-link" href={`#/projekte/${project.id}`}>
                Projektdetails <ArrowRight size={14} />
              </a>
            </section>

            <section className="card evaluation-card">
              <CardHead
                title="Auswertung"
                actions={
                  <Badge
                    tone={
                      assessment.status === "Entschieden" ? "green" : "neutral"
                    }
                  >
                    {assessment.status}
                  </Badge>
                }
              />
              <PillarScores pillars={evaluation.pillars} />
              <div className="eval-total">
                <span>Gesamtbewertung</span>
                <div>
                  <strong>
                    {evaluation.total === null ? "–" : n1(evaluation.total)}
                  </strong>
                  <span>/ 5.0</span>
                </div>
              </div>
              <div className="evaluation-card__tendency">
                {evaluation.tendency ? (
                  <TendencyBadge tendency={evaluation.tendency} />
                ) : (
                  <span className="hint">Noch keine Tendenz</span>
                )}
              </div>
              <p className="eval-note">{evaluationNote(evaluation)}</p>

              <div className="completion">
                <div className="completion__label">
                  <span>Kriterien bewertet</span>
                  <strong>
                    {evaluation.rated} / {evaluation.criteriaCount}
                  </strong>
                </div>
                <Progress
                  value={evaluation.rated}
                  max={evaluation.criteriaCount || 1}
                />
              </div>

              {evaluation.provisional ? (
                <div className="inline-warning">
                  Die Gewichtung ist teilweise offen.{" "}
                  <a href="#/kriterien">Gewichte festlegen</a>
                </div>
              ) : null}

              <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={openDecision}
                disabled={!evaluation.complete}
              >
                {assessment.status === "Entschieden"
                  ? "Entscheid erneut dokumentieren"
                  : "Entscheid dokumentieren"}
              </button>
              {!evaluation.complete ? (
                <p className="hint">
                  Bewerte alle {evaluation.criteriaCount} Kriterien, um den
                  Entscheid dokumentieren zu können.
                </p>
              ) : null}

              {justDecided && assessment.status === "Entschieden" ? (
                <div className="success-banner">
                  <Check size={15} aria-hidden="true" />
                  <span>
                    Entscheid dokumentiert.{" "}
                    <a href="#/entscheide">Im Archiv ansehen</a>
                  </span>
                </div>
              ) : null}

              {assessment.status === "Entschieden" && !justDecided ? (
                <p className="saved-hint">
                  <Check size={13} aria-hidden="true" /> Entschieden. Änderungen
                  öffnen die Bewertung wieder als Entwurf.
                </p>
              ) : null}

              <details className="method">
                <summary>Wie wird gerechnet?</summary>
                <p>
                  Zielscore = Σ (Gewicht × Bewertung) / Σ Gewichte. Säulenscore =
                  Mittel der bewerteten Ziele. Gesamtscore = Mittel der vier
                  Säulen; nicht bewertete Säulen werden ausgelassen. Ab 3.5 gilt
                  «Durchführen», ab 2.5 «Überarbeiten».
                </p>
              </details>

              {lastSaved ? (
                <span className="last-saved">
                  Automatisch gespeichert · {dateShort(lastSaved)}
                </span>
              ) : null}
            </section>
          </div>
        </aside>
      </div>

      <Modal
        open={decisionOpen}
        onClose={() => setDecisionOpen(false)}
        title="Entscheid dokumentieren"
        subtitle={`${project.title} · ${n1(evaluation.total ?? 0)} / 5.0`}
        footer={
          <>
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => setDecisionOpen(false)}
            >
              Abbrechen
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={confirmDecision}
            >
              Entscheid speichern
            </button>
          </>
        }
      >
        <div className="decision-form">
          <p className="hint">
            Der Entscheid wird mit Datum, Bewertung und Begründung im
            Entscheidarchiv festgehalten. Die Bewertung bleibt als Grundlage
            erhalten.
          </p>
          <fieldset className="tendency-choice">
            <legend>Tendenz</legend>
            {(
              [
                "Durchführen",
                "Überarbeiten",
                "Nicht weiterverfolgen",
              ] as Tendency[]
            ).map((value) => (
              <label
                key={value}
                className={`tendency-option${
                  tendency === value ? " is-selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="tendency"
                  value={value}
                  checked={tendency === value}
                  onChange={() => setTendency(value)}
                />
                <span>{value}</span>
              </label>
            ))}
          </fieldset>
          <label className="field">
            <span>Begründung</span>
            <textarea
              rows={5}
              value={rationale}
              onChange={(event) => setRationale(event.target.value)}
              placeholder="Warum fällt der Entscheid so aus?"
            />
          </label>
          <div className="decision-summary">
            <PillarScores pillars={evaluation.pillars} compact />
          </div>
        </div>
      </Modal>
    </>
  );
}

