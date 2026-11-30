import { ArrowRight, FileText, Info } from "lucide-react";
import { Badge, CardHead, PageHead, type Tone } from "../components/ui";
import { documents, reviewFindings } from "../data/seed";
import { dateLong } from "../lib/format";
import type { DocumentItem } from "../types";

const categories: DocumentItem["category"][] = [
  "Leitbild & Strategie",
  "Reglemente",
  "Projekte",
  "Protokolle",
];

const statusTone: Record<DocumentItem["status"], Tone> = {
  Aktuell: "green",
  "In Review": "amber",
  Entwurf: "neutral",
};

export function Dokumente() {
  return (
    <>
      <PageHead
        title="Dokumente"
        subtitle="Grundlagen, Reglemente und Arbeitspapiere des Führungsinstruments."
      />

      <section className="card review-panel">
        <div className="review-panel__head">
          <div>
            <Badge tone="amber">Review-Fassung</Badge>
            <h2>Analyse der Anhänge</h2>
            <p>
              Die Review-Fassung «Leitbild, strategische Ziele und
              Bewertungskriterien» ist die Grundlage des Instruments. Vier
              Befunde prägen den Aufbau – und den offenen Arbeitsvorrat des
              Vorstands.
            </p>
          </div>
          <div className="review-panel__facts">
            <span>
              <strong>4</strong> Säulen
            </span>
            <span>
              <strong>16</strong> Ziele
            </span>
            <span>
              <strong>64</strong> Kriterien
            </span>
            <span>
              <strong>15</strong> offene Gewichte
            </span>
          </div>
        </div>

        <div className="review-findings">
          {reviewFindings.map((finding) => (
            <article key={finding.title}>
              <h3>{finding.title}</h3>
              <p>{finding.text}</p>
            </article>
          ))}
        </div>

        <div className="review-panel__foot">
          <span className="hint">
            <Info size={13} aria-hidden="true" /> Die Originalfassung liegt dem
            Vorstand als PDF vor. Das Instrument übernimmt die Inhalte und
            markiert Anpassungen.
          </span>
          <a className="text-link" href="#/kriterien">
            Offene Gewichte bearbeiten <ArrowRight size={14} />
          </a>
        </div>
      </section>

      {categories.map((category) => {
        const entries = documents.filter(
          (document) => document.category === category,
        );
        if (entries.length === 0) return null;
        return (
          <section className="card document-group" key={category}>
            <CardHead
              title={category}
              actions={<Badge tone="neutral">{entries.length}</Badge>}
            />
            <ul className="doc-list">
              {entries.map((document) => (
                <li key={document.id}>
                  <span className="doc-icon" aria-hidden="true">
                    <FileText size={18} />
                  </span>
                  <div className="doc-main">
                    <div className="doc-title">
                      <span>{document.title}</span>
                      {document.source ? (
                        <Badge tone="navy">Original-Anhang</Badge>
                      ) : null}
                    </div>
                    <div className="doc-meta">
                      {document.type} · {dateLong(document.date)} ·{" "}
                      {document.owner}
                    </div>
                    <p>{document.note}</p>
                  </div>
                  <Badge tone={statusTone[document.status]}>
                    {document.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
