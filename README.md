# VK Studio — customer website (vkfotograf_ui)

VK Studio is the customer-facing product of **VKFOTOGRAF**: animated invitations and Photo Studio.
This repository holds the approved HTML prototype and, next, the React + TypeScript website built from it.

**Status:** Phase 1, prototype **V8** (3D homepage) under founder review. The React app starts after design approval.

## Open the prototype
```bash
python3 tools/build_prototype.py                       # rebuild prototype/*.html from prototype/src
python3 -m http.server 8765 --bind 127.0.0.1 --directory prototype
# then open http://127.0.0.1:8765/VK_Studio_v8.html
```
Needs an internet connection for Google Fonts and Three.js (cdnjs). Without them the page falls back to system fonts and a 2D hero.

## Layout
| Path | What |
|---|---|
| `prototype/src/*.src.html` | Editable page sources (`__LOGO__` and `/*__INCLUDE:file.js__*/` are filled by the build) |
| `prototype/src/invite-engine.js` | Animated invitation engine: 10 styles × palettes, story 9:16 / card 4:5 |
| `prototype/src/music-engine.js` | Original synthesised soundtracks (Web Audio) |
| `prototype/*.html` | Built standalone pages (V8 current; V6/V7 kept for comparison) |
| `prototype/reference/` | Approved V5 baseline: **local only, not in Git** (never edited) |
| `tools/build_prototype.py` | Build script (Python standard library only) |
| `docs/` | Master context, architecture, roadmap, progress, decisions, research |
| `CLAUDE.md` | Instructions for Claude Code sessions |

## Private material (not in this repo)
Full internal versions of the docs (client and channel names, machine paths) and the V5 baseline are kept
off GitHub on the VKStudio drive. **This repository is public**: never commit customer photos, secrets, or real names of children or clients. Names here are neutral labels (e.g. "personal-brand client").

## Related (not in this repo)
- `vk-studio`: private production engine (Brainy Bites Studio 2.0, templates library, local AI) on the VKFOTOGRAF drive.

© 2026 VKFOTOGRAF. All rights reserved. Public for review only: no licence is granted to reuse the code, designs or content.
