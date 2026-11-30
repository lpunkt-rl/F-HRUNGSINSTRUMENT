import { ArrowRight } from "lucide-react";
import { CardHead, PageHead, PillarIcon, ScaleLegend } from "../components/ui";
import { goalsByPillar, pillars, scale } from "../data/instrument";

const effectSteps = [
  {
    title: "Leitbild",
    text: "Vier Säulen geben die Richtung vor und machen den Auftrag des Vereins sichtbar.",
  },
  {
    title: "Strategische Ziele",
    text: "16 Ziele übersetzen das Leitbild in konkrete, überprüfbare Aufträge.",
  },
  {
    title: "Kriterien",
    text: "64 Bewertungsfragen machen den erwarteten Zielbeitrag vergleichbar.",
  },
  {
    title: "Projekte",
    text: "Jedes Vorhaben wird den relevanten Zielen zugeordnet.",
  },
  {
    title: "Entscheide",
    text: "Gewichtete Scores und eine Begründung werden nachvollziehbar dokumentiert.",
  },
];

export function Leitbild() {
  return (
    <>
      <PageHead
        title="Leitbild"
        subtitle="Wofür die Stadtmusik Winterthur steht – und woran Projekte gemessen werden."
        actions={
          <a className="btn btn--primary" href="#/ziele">
            Strategische Ziele ansehen <ArrowRight size={15} />
          </a>
        }
      />

      <section className="card leitbild-intro">
        <p className="leitbild-intro__lead">
          Die Stadtmusik Winterthur verbindet musikalische Exzellenz mit
          kultureller Verantwortung. Das Leitbild bündelt diesen Anspruch in vier
          Säulen. Sie sind der gemeinsame Kompass für Vorstand, Musikkommission
          und alle, die Projekte vorantreiben.
        </p>
        <div className="leitbild-intro__facts">
          <span>
            <strong>4</strong> Säulen
          </span>
          <span>
            <strong>16</strong> strategische Ziele
          </span>
          <span>
            <strong>64</strong> Bewertungskriterien
          </span>
          <span>
            <strong>0–5</strong> Bewertungsskala
          </span>
        </div>
      </section>

      <div className="pillar-sections">
        {pillars.map((pillar, index) => (
          <section
            key={pillar.id}
            className={`pillar-section tone-${pillar.id}`}
          >
            <div className="pillar-section__side">
              <span className="pillar-section__number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="pillar-section__icon">
                <PillarIcon pillar={pillar.id} size={24} />
              </span>
            </div>
            <div className="pillar-section__content">
              <span className="eyebrow">{pillar.name}</span>
              <h2>{pillar.claim}</h2>
              <p className="pillar-section__text">{pillar.text}</p>
              <div className="purpose">
                <span>Zweck</span>
                <p>{pillar.purpose}</p>
              </div>
              <ul className="pillar-section__goals">
                {goalsByPillar(pillar.id).map((goal) => (
                  <li key={goal.id}>
                    <a href={`#/ziele/${goal.id}`}>
                      <span>{goal.id}</span>
                      {goal.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section className="card instrument-card">
        <CardHead
          title="So wirkt das Instrument"
          subtitle="Vom Leitbild zum dokumentierten Entscheid – in fünf Schritten."
        />
        <ol className="effect-flow">
          {effectSteps.map((step, index) => (
            <li key={step.title}>
              <span className="effect-flow__number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="scale-block">
          <div>
            <h3>Einheitliche Bewertungsskala</h3>
            <p>
              Jedes Kriterium wird mit derselben Skala beurteilt. Die
              Gewichtung bestimmt, wie stark es in den Zielscore einfliesst.
            </p>
          </div>
          <ScaleLegend />
        </div>
        <div className="scale-note">
          <span>0 = kein Beitrag</span>
          {scale.slice(1).map((step) => (
            <span key={step.value}>
              {step.value} = {step.short}
            </span>
          ))}
        </div>
      </section>
    </>
  );
}
