#!/usr/bin/env python3
"""Baut die eigenständige HTML-Datei aus Shell, Daten, Logik und Ansichten."""
from pathlib import Path
import base64
from html import escape

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parent

hero_path = PROJECT / "public" / "images" / "sommeruniform.jpg"
hero_b64 = base64.b64encode(hero_path.read_bytes()).decode("ascii")

data = (ROOT / "data.js").read_text(encoding="utf-8").replace("__HERO_B64__", hero_b64)
logic = (ROOT / "logic.js").read_text(encoding="utf-8")
views = (ROOT / "views-core.js").read_text(encoding="utf-8") + "\n" + (ROOT / "views-app.js").read_text(encoding="utf-8")

scripts = "\n".join([data, logic, views])
scripts = scripts.replace("</script", "<\\/script")

shell = (ROOT / "shell.html").read_text(encoding="utf-8")
for placeholder in ("<!-- __SCRIPTS__ -->", "/* __FONT_FACES__ */", "<!-- __FONT_LICENSE__ -->"):
    if placeholder not in shell:
        raise SystemExit(f"Platzhalter fehlt in shell.html: {placeholder}")


def font_face(family: str, filename: str, style: str) -> str:
    """Bettet eine WOFF2-Datei als Base64-Data-URI ein."""
    raw = (ROOT / "fonts" / filename).read_bytes()
    if raw[:4] != b"wOF2":
        raise SystemExit(f"Keine gültige WOFF2-Datei: {filename}")
    encoded = base64.b64encode(raw).decode("ascii")
    return (
        "@font-face {\n"
        f'  font-family: "{family}";\n'
        f'  src: url(data:font/woff2;base64,{encoded}) format("woff2");\n'
        "  font-weight: 100 900;\n"
        f"  font-style: {style};\n"
        "  font-display: swap;\n"
        "}"
    )


font_faces = "\n".join(
    [
        font_face("Geist", "geist-sans.woff2", "normal"),
        font_face("Geist", "geist-sans-italic.woff2", "italic"),
        font_face("Geist Mono", "geist-mono.woff2", "normal"),
    ]
)

license_text = (ROOT / "fonts" / "OFL.txt").read_text(encoding="utf-8")
license_block = (
    '<div id="font-license" hidden>\n'
    "<p>Geist und Geist Mono, Copyright (c) 2023 Vercel, in collaboration with "
    "basement.studio. Lizenziert unter der SIL Open Font License 1.1.</p>\n"
    f"<pre>{escape(license_text)}</pre>\n"
    "</div>"
)

html = shell.replace("/* __FONT_FACES__ */", font_faces)
html = html.replace("<!-- __FONT_LICENSE__ -->", license_block)
html = html.replace("<!-- __SCRIPTS__ -->", "<script>\n" + scripts + "\n</script>")

target = PROJECT / "Fuehrungsinstrument.html"
target.write_text(html, encoding="utf-8")

print(f"geschrieben: {target}")
print(f"grösse: {target.stat().st_size:,} Bytes")
print(f"hero base64: {len(hero_b64):,} Zeichen")
print(f"schriften: {len(font_faces):,} Zeichen CSS (3 WOFF2 eingebettet)")
