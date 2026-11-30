import {
  BookOpen,
  FileText,
  FolderKanban,
  Gauge,
  Gavel,
  LayoutDashboard,
  Network,
  SlidersHorizontal,
  Target,
  Users,
  X,
} from "lucide-react";
import { LogoMark } from "./LogoMark";

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leitbild", label: "Leitbild", icon: BookOpen },
  { href: "/ziele", label: "Strategische Ziele", icon: Target },
  { href: "/kriterien", label: "Kriterien", icon: SlidersHorizontal },
  { href: "/projekte", label: "Projekte", icon: FolderKanban },
  { href: "/bewertung", label: "Projektbewertung", icon: Gauge },
  { href: "/entscheide", label: "Entscheide", icon: Gavel },
  { href: "/kontakte", label: "Kontakte", icon: Users, divider: true },
  { href: "/organisation", label: "Organisation", icon: Network },
  { href: "/dokumente", label: "Dokumente", icon: FileText },
];

function isActive(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

export function Sidebar({
  path,
  open,
  onClose,
}: {
  path: string;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {open ? (
        <button
          type="button"
          className="scrim"
          aria-label="Navigation schliessen"
          onClick={onClose}
        />
      ) : null}
      <aside className={`sidebar${open ? " is-open" : ""}`}>
        <div className="sidebar__top">
          <a className="brand" href="#/" onClick={onClose}>
            <LogoMark size={38} />
            <span className="brand__text">
              <span className="brand__name">Stadtmusik</span>
              <span className="brand__name">Winterthur</span>
              <span className="brand__sub">Führungsinstrument</span>
            </span>
          </a>
          <button
            type="button"
            className="sidebar__close"
            onClick={onClose}
            aria-label="Navigation schliessen"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nav" aria-label="Hauptnavigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(path, item.href);
            return (
              <a
                key={item.href}
                href={`#${item.href}`}
                className={`nav-item${active ? " is-active" : ""}${
                  item.divider ? " nav-item--divider" : ""
                }`}
                aria-current={active ? "page" : undefined}
                onClick={onClose}
              >
                <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="sidebar__foot">
          <span className="sidebar__tagline">«Musik verbindet.»</span>
          <span className="sidebar__version">
            Stadtmusik Winterthur · Version 1.0
          </span>
        </div>
      </aside>
    </>
  );
}
