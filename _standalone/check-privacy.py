#!/usr/bin/env python3
"""Prüft alle getrackten Textdateien auf E-Mail-Adressen.

Erlaubt sind ausschliesslich exakte Adressen auf example.org. So bleiben
Demo-Daten und echte Kontaktangaben klar getrennt. Die Lockdatei wird
übersprungen, weil sie Metadaten von Drittpaketen enthält, nicht Projektkontakte.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
ALLOWED = re.compile(r"[A-Za-z0-9._%+-]+@example\.org")
SKIP = {"package-lock.json"}


def tracked_files() -> list[str]:
    result = subprocess.run(
        ["git", "ls-files", "-z"],
        check=True,
        capture_output=True,
    )
    return [name for name in result.stdout.decode("utf-8").split("\0") if name]


def main() -> int:
    violations: list[str] = []
    checked = 0
    for name in tracked_files():
        if name in SKIP:
            continue
        path = Path(name)
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        checked += 1
        for match in EMAIL.finditer(text):
            address = match.group(0)
            if not ALLOWED.fullmatch(address):
                line = text.count("\n", 0, match.start()) + 1
                violations.append(f"{name}:{line}: {address}")

    if violations:
        print("Echte oder ungültige E-Mail-Adressen gefunden:", file=sys.stderr)
        print("\n".join(violations), file=sys.stderr)
        return 1

    print(f"ok: {checked} Textdateien geprüft, nur example.org-Adressen")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
