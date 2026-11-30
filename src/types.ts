export type PillarId = "kultur" | "soziales" | "finanzen" | "musik";

export type Priority = "Hoch" | "Mittel";

export type Owner = "Vorstand" | "MuKo";

export interface Criterion {
  id: string;
  name: string;
  question: string;
  /** Gewicht in Prozent. null = in der Review-Fassung noch offen. */
  weight: number | null;
  /** Hinweis, wenn die Formulierung gegenüber der Review-Fassung angepasst wurde. */
  note?: string;
}

export interface Goal {
  id: string;
  pillar: PillarId;
  title: string;
  priority: Priority;
  owner: Owner;
  description: string;
  criteria: Criterion[];
}

export interface Pillar {
  id: PillarId;
  name: string;
  claim: string;
  summary: string;
  text: string;
  purpose: string;
}

export type ProjectStatus =
  | "Idee"
  | "In Prüfung"
  | "Bewilligt"
  | "In Umsetzung"
  | "Abgeschlossen";

export interface Project {
  id: string;
  title: string;
  category: string;
  status: ProjectStatus;
  milestone: string;
  deadline: string | null;
  owner: Owner;
  budget: number;
  year: number;
  description: string;
  image?: string;
}

export type AssessmentStatus = "Entwurf" | "Entschieden";

export type Tendency = "Durchführen" | "Überarbeiten" | "Nicht weiterverfolgen";

export interface Assessment {
  projectId: string;
  goalIds: string[];
  scores: Record<string, number>;
  notes: Record<string, string>;
  status: AssessmentStatus;
  updatedAt: string;
}

export interface Decision {
  id: string;
  projectId: string;
  projectTitle: string;
  date: string;
  score: number;
  pillarScores: Partial<Record<PillarId, number>>;
  tendency: Tendency;
  rationale: string;
  decidedBy: string;
}

export interface Contact {
  id: string;
  role: string;
  unit: string;
  responsibilities: string[];
  email: string;
  goalIds: string[];
}

export interface OrgUnit {
  id: string;
  name: string;
  lead: string;
  members: number;
  mandate: string;
  goalIds: string[];
}

export interface DocumentItem {
  id: string;
  title: string;
  category: "Leitbild & Strategie" | "Reglemente" | "Projekte" | "Protokolle";
  type: string;
  date: string;
  status: "Aktuell" | "In Review" | "Entwurf";
  owner: string;
  note: string;
  source?: boolean;
}
