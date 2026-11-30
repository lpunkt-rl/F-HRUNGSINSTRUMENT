import { useEffect, useState } from "react";

function normalize(hash: string): string {
  const value = hash.replace(/^#/, "");
  if (!value) return "/";
  const path = value.startsWith("/") ? value : `/${value}`;
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function useHashRoute(): string {
  const [path, setPath] = useState(() => normalize(window.location.hash));

  useEffect(() => {
    const onChange = () => setPath(normalize(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return path;
}

export function navigate(to: string): void {
  window.location.hash = to;
}

export function segmentsOf(path: string): string[] {
  return path.split("/").filter(Boolean);
}
