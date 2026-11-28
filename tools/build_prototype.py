#!/usr/bin/env python3
"""Build standalone prototype pages.

Reads prototype/src/*.src.html, inlines /*__INCLUDE:name.js__*/ files from
prototype/src, inlines prototype/assets/vkfotograf-mark.png as a data URI
wherever __LOGO__ appears, and writes prototype/<name>.html.
Standard library only. Run: python3 tools/build_prototype.py
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "prototype" / "src"
OUT = ROOT / "prototype"
logo = "data:image/png;base64," + base64.b64encode(
    (ROOT / "prototype" / "assets" / "vkfotograf-mark.png").read_bytes()
).decode()

for src in sorted(SRC.glob("*.src.html")):
    html = src.read_text(encoding="utf-8")
    # /*__INCLUDE:file.js__*/ inlines prototype/src/file.js (keeps shared engine code in one place)
    html = re.sub(r"/\*__INCLUDE:([\w.-]+)__\*/", lambda m: (SRC / m.group(1)).read_text(encoding="utf-8"), html)
    html = html.replace("__LOGO__", logo)
    dest = OUT / src.name.replace(".src.html", ".html")
    dest.write_text(html, encoding="utf-8")
    print(f"built {dest.relative_to(ROOT)} ({len(html.encode()) // 1024} KB)")
