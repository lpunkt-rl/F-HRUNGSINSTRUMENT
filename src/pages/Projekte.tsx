import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, FolderKanban } from "lucide-react";
import {
  Badge,
  PageHead,
  StatusBadge,
  projectStatusOrder,
} from "../components/ui";
import { projects } from "../data/seed";
import { chf, dateShort, n1 } from "../lib/format";
import { evaluate } from "../lib/scoring";
import { useStore } from "../lib/store";
import type { ProjectStatus } from "../types";

export function Projekte() {
  const { assessments, goals } = useStore();
  const [status, setStatus] = useState<ProjectStatus | "alle">("alle");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (status !== "alle" && project.status !== status) return false;
      if (
        needle &&
        !`${project.id} ${project.title} ${project.category} ${project.owner}`
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [status, query]);

  const evaluated = projects.filter((project) => assessments[project.id]).length;
  const decided = Object.values(assessments).filter(
    (assessment) => assessment.status === "Entschieden",
  ).length;

  return (
    <>
      <PageHead
        title="Projekte"
        subtitle="14 Vorhaben im Portfolio – bewertet gegen die strategischen Ziele."
        actions={
          <a className="btn btn--primary" href="#/bewertung">
            Bewertung starten <ArrowRight size={15} />
          </a>
        }
      />

      <section className="card stat-strip">
        <div className="stat">
          <span className="stat__label">Projekte</span>
          <span className="stat__value">{projects.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label">In Prüfung</span>
          <span className="stat__value">
            {
              projects.filter((project) => project.status === "In Prüfung").length
            }
          </span>
        </div>
        <div className="stat">
          <span className="stat__label">Bewertungen</span>
          <span className="stat__value">{evaluated}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Entschieden</span>
          <span className="stat__value">{decided}</span>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Status filtern">
          <button
            type="button"
            role="tab"
            aria-selected={status === "alle"}
            className={`tab${status === "alle" ? " is-active" : ""}`}
            onClick={() => setStatus("alle")}
          >
            Alle <span>{projects.length}</span>
          </button>
          {projectStatusOrder.map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={status === value}
              className={`tab${status === value ? " is-active" : ""}`}
              onClick={() => setStatus(value)}
            >
              {value}{" "}
              <span>
                {projects.filter((project) => project.status === value).length}
              </span>
            </button>
          ))}
        </div>
        <div className="toolbar__controls">
          <input
            type="search"
            className="input input--search"
            placeholder="Projekt suchen …"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Projekte durchsuchen"
          />
        </div>
      </div>

      <section className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <FolderKanban size={26} aria-hidden="true" />
            <h3>Keine Projekte gefunden</h3>
            <p>Passe den Statusfilter an oder suche nach einem anderen Begriff.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table table--projects">
              <thead>
                <tr>
                  <th scope="col">Projekt</th>
                  <th scope="col">Kategorie</th>
                  <th scope="col">Status</th>
                  <th scope="col">Bewertung</th>
                  <th scope="col" className="table__num">
                    Budget
                  </th>
                  <th scope="col">Nächster Meilenstein</th>
                  <th scope="col">Frist</th>
                  <th scope="col">
                    <span className="visually-hidden">Öffnen</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project) => {
                  const assessment = assessments[project.id];
                  const selected = assessment
                    ? goals.filter((goal) => assessment.goalIds.includes(goal.id))
                    : [];
                  const evaluation =
                    assessment && selected.length > 0
                      ? evaluate(selected, assessment.scores)
                      : null;
                  return (
                    <tr key={project.id}>
                      <td>
                        <a
                          className="table__link"
                          href={`#/projekte/${project.id}`}
                        >
                          {project.title}
                        </a>
                        <span className="table__sub">{project.id}</span>
                      </td>
                      <td className="table__muted">{project.category}</td>
                      <td>
                        <StatusBadge status={project.status} />
                      </td>
                      <td>
                        {evaluation?.total !== null &&
                        evaluation?.total !== undefined ? (
                          <span className="evaluation-cell">
                            <strong>{n1(evaluation.total)}</strong>
                            <Badge
                              tone={
                                assessment?.status === "Entschieden"
                                  ? "green"
                                  : "neutral"
                              }
                            >
                              {assessment?.status === "Entschieden"
                                ? "Entschieden"
                                : "Entwurf"}
                            </Badge>
                          </span>
                        ) : (
                          <span className="table__muted">Nicht bewertet</span>
                        )}
                      </td>
                      <td className="table__num">{chf(project.budget)}</td>
                      <td className="table__muted">{project.milestone}</td>
                      <td className="table__muted">
                        {project.deadline ? dateShort(project.deadline) : "–"}
                      </td>
                      <td>
                        <a
                          className="row-arrow"
                          href={`#/projekte/${project.id}`}
                          aria-label={`${project.title} öffnen`}
                        >
                          <ChevronRight size={16} />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
