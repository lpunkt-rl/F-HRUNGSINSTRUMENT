import { Landmark, Music2, Network, Users } from "lucide-react";
import { Badge, CardHead, PageHead } from "../components/ui";
import { orgUnits } from "../data/seed";

const unitIcons = {
  vorstand: Landmark,
  muko: Music2,
  ressorts: Network,
} as const;

export function Organisation() {
  return (
    <>
      <PageHead
        title="Organisation"
        subtitle="Wer entscheidet, wer setzt um – und welche Ziele wo verantwortet werden."
      />

      <section className="card assembly-card">
        <div className="assembly-card__icon">
          <Users size={22} aria-hidden="true" />
        </div>
        <div>
          <span className="eyebrow">Oberstes Organ</span>
          <h2>Mitgliederversammlung</h2>
          <p>
            Beschliesst Statuten, Jahresrechnung und die strategische
            Ausrichtung. Der Vorstand legt ihr die bewerteten Projekte und
            Entscheide vor.
          </p>
        </div>
        <Badge tone="navy">1× jährlich</Badge>
      </section>

      <div className="org-connector" aria-hidden="true" />

      <div className="org-grid">
        {orgUnits.map((unit) => {
          const Icon = unitIcons[unit.id as keyof typeof unitIcons] ?? Network;
          return (
            <section className="card org-card" key={unit.id}>
              <div className="org-card__head">
                <span className="org-card__icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2>{unit.name}</h2>
                  <span>
                    {unit.members} Mitglieder · Leitung {unit.lead}
                  </span>
                </div>
              </div>
              <p>{unit.mandate}</p>
              <div className="org-card__goals">
                <span className="eyebrow">Zuständig für</span>
                <div>
                  {unit.goalIds.map((goalId) => (
                    <a key={goalId} href={`#/ziele/${goalId}`}>
                      {goalId}
                    </a>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="card governance-card">
        <CardHead
          title="Beschlusswege"
          subtitle="So kommt ein Projekt vom Antrag zum dokumentierten Entscheid."
        />
        <ol className="governance-steps">
          <li>
            <span>1</span>
            <div>
              <h3>Antrag</h3>
              <p>
                Das federführende Ressort reicht das Projekt mit Budget und
                Zielsetzung ein.
              </p>
            </div>
          </li>
          <li>
            <span>2</span>
            <div>
              <h3>Bewertung</h3>
              <p>
                Vorstand oder Musikkommission wählen die relevanten Ziele und
                bewerten die Kriterien.
              </p>
            </div>
          </li>
          <li>
            <span>3</span>
            <div>
              <h3>Beschluss</h3>
              <p>
                Der Entscheid wird mit Score, Tendenz und Begründung im Archiv
                festgehalten.
              </p>
            </div>
          </li>
        </ol>
      </section>
    </>
  );
}
