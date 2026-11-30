import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Bell, Menu, Search } from "lucide-react";
import { goals } from "../data/instrument";
import { nextStepProjectIds, projects } from "../data/seed";
import { dateShort } from "../lib/format";
import { segmentsOf } from "../lib/router";
import { useStore } from "../lib/store";
import { projectStatusMeta } from "./ui";

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "": {
    title: "Führungsinstrument",
    subtitle: "Leitbild · Strategie · Projekte · Entscheide",
  },
  leitbild: {
    title: "Leitbild",
    subtitle: "Vier Säulen, ein gemeinsamer Auftrag",
  },
  ziele: {
    title: "Strategische Ziele",
    subtitle: "16 Ziele in vier Säulen",
  },
  kriterien: {
    title: "Kriterien",
    subtitle: "Bewertungsfragen und Gewichtung",
  },
  projekte: {
    title: "Projekte",
    subtitle: "Portfolio 2026/2027",
  },
  bewertung: {
    title: "Projektbewertung",
    subtitle: "Ziele, Kriterien, Gewichtung, Entscheid",
  },
  entscheide: {
    title: "Entscheide",
    subtitle: "Dokumentierte Beschlüsse",
  },
  kontakte: {
    title: "Kontakte",
    subtitle: "Zuständigkeiten und Ansprechstellen",
  },
  organisation: {
    title: "Organisation",
    subtitle: "Gremien und Verantwortlichkeiten",
  },
  dokumente: {
    title: "Dokumente",
    subtitle: "Grundlagen und Arbeitspapiere",
  },
};

interface SearchGroup {
  label: string;
  items: Array<{ label: string; meta: string; href: string }>;
}

function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  onOutside: () => void,
) {
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onOutside();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, onOutside]);
}

export function Topbar({
  path,
  onMenu,
}: {
  path: string;
  onMenu: () => void;
}) {
  const { decisions, lastSaved } = useStore();
  const meta = pageMeta[segmentsOf(path)[0] ?? ""] ?? pageMeta[""];

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useClickOutside(searchRef, () => setSearchOpen(false));
  useClickOutside(notificationsRef, () => setNotificationsOpen(false));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groups = useMemo<SearchGroup[]>(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return [];

    const result: SearchGroup[] = [];

    const goalMatches = goals
      .filter(
        (goal) =>
          goal.id.toLowerCase().includes(needle) ||
          goal.title.toLowerCase().includes(needle) ||
          goal.description.toLowerCase().includes(needle),
      )
      .slice(0, 4)
      .map((goal) => ({
        label: goal.title,
        meta: goal.id,
        href: `/ziele/${goal.id}`,
      }));
    if (goalMatches.length > 0) {
      result.push({ label: "Strategische Ziele", items: goalMatches });
    }

    const criterionMatches: SearchGroup["items"] = [];
    for (const goal of goals) {
      for (const criterion of goal.criteria) {
        if (
          criterionMatches.length >= 4 ||
          !(
            criterion.name.toLowerCase().includes(needle) ||
            goal.title.toLowerCase().includes(needle)
          )
        ) {
          continue;
        }
        criterionMatches.push({
          label: criterion.name,
          meta: goal.id,
          href: `/kriterien/${goal.id}`,
        });
      }
    }
    if (criterionMatches.length > 0) {
      result.push({ label: "Kriterien", items: criterionMatches });
    }

    const projectMatches = projects
      .filter(
        (project) =>
          project.id.toLowerCase().includes(needle) ||
          project.title.toLowerCase().includes(needle) ||
          project.category.toLowerCase().includes(needle),
      )
      .slice(0, 4)
      .map((project) => ({
        label: project.title,
        meta: `${project.id} · ${project.status}`,
        href: `/projekte/${project.id}`,
      }));
    if (projectMatches.length > 0) {
      result.push({ label: "Projekte", items: projectMatches });
    }

    const decisionMatches = decisions
      .filter(
        (decision) =>
          decision.projectTitle.toLowerCase().includes(needle) ||
          decision.rationale.toLowerCase().includes(needle),
      )
      .slice(0, 3)
      .map((decision) => ({
        label: decision.projectTitle,
        meta: decision.tendency,
        href: `/entscheide`,
      }));
    if (decisionMatches.length > 0) {
      result.push({ label: "Entscheide", items: decisionMatches });
    }

    return result.slice(0, 4);
  }, [query, decisions]);

  const firstResult = groups[0]?.items[0];
  const showResults = searchOpen && query.trim().length >= 2;

  const nextSteps = nextStepProjectIds
    .map((id) => projects.find((project) => project.id === id))
    .filter((project): project is (typeof projects)[number] =>
      Boolean(project),
    );

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onMenu}
        aria-label="Navigation öffnen"
      >
        <Menu size={20} />
      </button>

      <div className="topbar__heading">
        <span className="topbar__title">{meta.title}</span>
        <span className="topbar__subtitle">{meta.subtitle}</span>
      </div>

      <div className="topbar__actions">
        <div className="search" ref={searchRef}>
          <Search size={16} className="search__icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="search__input"
            placeholder="In allen Tabellen suchen …"
            value={query}
            aria-label="Globale Suche"
            aria-expanded={showResults}
            aria-keyshortcuts="Meta+K Control+K"
            onChange={(event) => {
              setQuery(event.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && firstResult) {
                window.location.hash = `#${firstResult.href}`;
                setSearchOpen(false);
              }
            }}
          />
          <kbd className="search__kbd">⌘K</kbd>

          {showResults ? (
            <div className="search__popover">
              {groups.length === 0 ? (
                <div className="search__empty">
                  Keine Treffer für «{query.trim()}».
                </div>
              ) : (
                groups.map((group) => (
                  <div className="search__group" key={group.label}>
                    <div className="search__group-label">{group.label}</div>
                    {group.items.map((item) => (
                      <a
                        key={`${group.label}-${item.href}-${item.label}`}
                        className="search__result"
                        href={`#${item.href}`}
                        onClick={() => setSearchOpen(false)}
                      >
                        <span>{item.label}</span>
                        <small>{item.meta}</small>
                      </a>
                    ))}
                  </div>
                ))
              )}
            </div>
          ) : null}
        </div>

        <div className="notifications" ref={notificationsRef}>
          <button
            type="button"
            className="icon-btn icon-btn--bell"
            aria-label="Nächste Schritte anzeigen"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <Bell size={18} />
            <span className="icon-btn__dot" />
          </button>
          {notificationsOpen ? (
            <div className="popover popover--notifications">
              <div className="popover__head">
                <strong>Nächste Schritte</strong>
                <span>{nextSteps.length} offene Meilensteine</span>
              </div>
              <div className="popover__list">
                {nextSteps.map((project) => (
                  <a
                    key={project.id}
                    className="popover__item"
                    href={`#/projekte/${project.id}`}
                    onClick={() => setNotificationsOpen(false)}
                  >
                    <span
                      className="popover__dot"
                      style={{
                        background: projectStatusMeta[project.status].color,
                      }}
                    />
                    <span>
                      <strong>{project.title}</strong>
                      <small>{project.milestone}</small>
                    </span>
                    <time>{project.deadline ? dateShort(project.deadline) : "–"}</time>
                  </a>
                ))}
              </div>
              <a
                className="popover__foot"
                href="#/projekte"
                onClick={() => setNotificationsOpen(false)}
              >
                Alle Projekte ansehen
              </a>
              {lastSaved ? (
                <span className="popover__note">
                  Lokal gespeichert: {dateShort(lastSaved)}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <span className="avatar" title="Vorstand Stadtmusik Winterthur">
          AG
        </span>
      </div>
    </header>
  );
}
