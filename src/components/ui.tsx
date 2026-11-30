import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Coins,
  Info,
  Landmark,
  Music2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { PILLAR_ORDER, getPillar, scale } from "../data/instrument";
import { n1 } from "../lib/format";
import type { PillarId, Priority, ProjectStatus, Tendency } from "../types";

export type Tone =
  | "neutral"
  | "green"
  | "amber"
  | "red"
  | "blue"
  | "violet"
  | "navy";

export const projectStatusOrder: ProjectStatus[] = [
  "Idee",
  "In Prüfung",
  "Bewilligt",
  "In Umsetzung",
  "Abgeschlossen",
];

export const projectStatusMeta: Record<
  ProjectStatus,
  { tone: Tone; color: string }
> = {
  Idee: { tone: "violet", color: "#8272b5" },
  "In Prüfung": { tone: "amber", color: "#c28c2d" },
  Bewilligt: { tone: "green", color: "#3f8060" },
  "In Umsetzung": { tone: "blue", color: "#3a6ea8" },
  Abgeschlossen: { tone: "neutral", color: "#8494a8" },
};

const tendencyMeta: Record<
  Tendency,
  { tone: Tone; icon: ReactNode }
> = {
  Durchführen: { tone: "green", icon: <CheckCircle2 size={13} /> },
  Überarbeiten: { tone: "amber", icon: <AlertTriangle size={13} /> },
  "Nicht weiterverfolgen": { tone: "red", icon: <XCircle size={13} /> },
};

export function PillarIcon({
  pillar,
  size = 20,
}: {
  pillar: PillarId;
  size?: number;
}) {
  const Icon =
    pillar === "kultur"
      ? Landmark
      : pillar === "soziales"
        ? Users
        : pillar === "finanzen"
          ? Coins
          : Music2;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export function PillarTag({ pillar }: { pillar: PillarId }) {
  return (
    <span className={`pillar-tag tone-${pillar}`}>
      <span className="pillar-tag__dot" />
      {getPillar(pillar).name}
    </span>
  );
}

export function Badge({
  tone = "neutral",
  icon,
  children,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon}
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <Badge tone={projectStatusMeta[status].tone}>
      <span
        className="badge__dot"
        style={{ background: projectStatusMeta[status].color }}
      />
      {status}
    </Badge>
  );
}

export function TendencyBadge({ tendency }: { tendency: Tendency }) {
  const meta = tendencyMeta[tendency];
  return (
    <Badge tone={meta.tone} icon={meta.icon}>
      {tendency}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge tone={priority === "Hoch" ? "navy" : "neutral"}>
      Priorität {priority}
    </Badge>
  );
}

export function achievementMeta(value: number | null): {
  label: string;
  tone: Tone;
} {
  if (value === null) return { label: "Offen", tone: "neutral" };
  if (value >= 70) return { label: "Im Plan", tone: "green" };
  if (value >= 50) return { label: "Handlungsbedarf", tone: "amber" };
  return { label: "Kritisch", tone: "red" };
}

export function AchievementBadge({ value }: { value: number | null }) {
  const meta = achievementMeta(value);
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function CardHead({
  title,
  subtitle,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="card__head">
      <div className="card__heading">
        <h2 className="card__title">{title}</h2>
        {subtitle ? <p className="card__subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="card__actions">{actions}</div> : null}
    </div>
  );
}

export function Progress({
  value,
  max = 100,
  tone,
}: {
  value: number;
  max?: number;
  tone?: PillarId | "navy";
}) {
  const width = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={`progress${tone ? ` tone-${tone}` : ""}`}
      aria-hidden="true"
    >
      <span style={{ "--progress": `${width}%` } as CSSProperties} />
    </div>
  );
}

export function PillarScores({
  pillars,
  compact = false,
}: {
  pillars: Record<PillarId, number | null>;
  compact?: boolean;
}) {
  return (
    <div className={`pillar-scores${compact ? " pillar-scores--compact" : ""}`}>
      {PILLAR_ORDER.map((pillar) => {
        const value = pillars[pillar];
        return (
          <div className={`pillar-score tone-${pillar}`} key={pillar}>
            <span className="pillar-score__label">
              {getPillar(pillar).name}
            </span>
            <Progress value={value ?? 0} max={5} tone={pillar} />
            <span className="pillar-score__value">
              {value === null ? "–" : n1(value)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span className="info-tip" tabIndex={0} role="note" aria-label={text}>
      <Info size={14} aria-hidden="true" />
      <span className="info-tip__bubble">{text}</span>
    </span>
  );
}

export function PageHead({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="page-head__actions">{actions}</div> : null}
    </div>
  );
}

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a className="back-link" href={`#${href}`}>
      <ArrowLeft size={15} aria-hidden="true" />
      {children}
    </a>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      {icon ? <div className="empty-state__icon">{icon}</div> : null}
      <h3>{title}</h3>
      {text ? <p>{text}</p> : null}
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note?: string;
}) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {note ? <span className="stat__note">{note}</span> : null}
    </div>
  );
}

export function ScaleLegend() {
  return (
    <div className="scale-legend">
      {scale.map((step) => (
        <span key={step.value}>
          <strong>{step.value}</strong>
          {step.short}
        </span>
      ))}
    </div>
  );
}

export function scoreTone(value: number): "good" | "mid" | "low" {
  if (value >= 3.5) return "good";
  if (value >= 2.5) return "mid";
  return "low";
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={`modal${wide ? " modal--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
      >
        <div className="modal__head">
          <div>
            <h2 id="modal-title">{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Dialog schliessen"
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer ? <div className="modal__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
