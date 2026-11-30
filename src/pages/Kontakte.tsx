import { Mail } from "lucide-react";
import { Badge, PageHead } from "../components/ui";
import { contacts } from "../data/seed";
import { getGoal } from "../data/instrument";

export function Kontakte() {
  return (
    <>
      <PageHead
        title="Kontakte"
        subtitle="Demo-Funktionsadressen und Zuständigkeiten für die Umsetzung der Strategie."
      />

      <div className="contact-grid">
        {contacts.map((contact) => (
          <section className="card contact-card" key={contact.id}>
            <div className="contact-card__head">
              <span className="contact-avatar" aria-hidden="true">
                {contact.role.slice(0, 1)}
              </span>
              <div>
                <h2>{contact.role}</h2>
                <Badge tone="neutral">{contact.unit}</Badge>
              </div>
            </div>
            <ul className="contact-card__list">
              {contact.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a className="contact-mail" href={`mailto:${contact.email}`}>
              <Mail size={14} aria-hidden="true" />
              {contact.email}
            </a>
            <div className="contact-card__goals">
              {contact.goalIds.map((goalId) => {
                const goal = getGoal(goalId);
                if (!goal) return null;
                return (
                  <a
                    key={goalId}
                    className={`goal-ref tone-${goal.pillar}`}
                    href={`#/ziele/${goalId}`}
                  >
                    {goalId}
                  </a>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="page-note">
        Die Zuständigkeiten folgen der Organisationsstruktur. Für Projektanträge
        ist jeweils das federführende Ressort zuständig; strategische Entscheide
        liegen beim Vorstand. Alle Funktionsadressen sind Demo-Werte auf
        example.org und keine echten Kontaktangaben.
      </p>
    </>
  );
}
