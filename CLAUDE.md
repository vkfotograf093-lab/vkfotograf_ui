# CLAUDE.md — VK Studio

VK Studio is VKFOTOGRAF's creative production platform. Read these before any work:

1. `docs/VK_STUDIO_MASTER_CONTEXT.md` — product intent and hard constraints
2. `docs/VK_STUDIO_PROGRESS.md` — what is done, known issues, next steps
3. `docs/VK_STUDIO_DECISIONS.md` — accepted decisions (do not silently reverse them)
4. `docs/VK_STUDIO_ARCHITECTURE.md`, `docs/VK_STUDIO_ROADMAP.md`, `docs/VK_STUDIO_MARKET_RESEARCH.md`, `docs/VK_STUDIO_PREMIUM_TEMPLATES.md` — as needed

## Current phase
Phase 1 (website prototype) delivered; awaiting founder review. **Do not start engine work
(Phase 2+) unless the founder explicitly asks.**

## Layout
- `prototype/src/*.src.html` — editable sources (logo placeholder `__LOGO__`, `/*__INCLUDE:file.js__*/` inlines)
- `prototype/src/invite-engine.js` — animated invitation engine (V7): add a palette = new design, add a renderer = new vibe
- Current public prototype: `VK_Studio_v8.html` (3D homepage). V7 and V6 kept for comparison.
- `prototype/*.html` — built standalone pages; regenerate with `python3 tools/build_prototype.py`
- `prototype/assets/` — brand mark used by the build
- `prototype/reference/VK_Studio_Wireframe_v5.html` — approved V5 baseline; **never edit**; local only (git-ignored)
- This repo is pushed to GitHub: use neutral labels, never children's or clients' real names, never machine paths.
  Full internal docs live off-repo in the VKStudio drive's `internal/` folder.
- `.claude/launch.json` — `prototype` static server on 127.0.0.1:8765

## Rules
- Edit sources in `prototype/src`, then rebuild. Never hand-edit built files.
- Public site shows only Invitations and Photo editing. No internal tools, model names or jargon.
- No fake AI, fake payments, fake auth, fake upload success. Planned features are labelled "Planned".
- Photo edits must never change geometry/identity. Colour finishes are not "AI retouching".
- Theme code (boot script + control script) stays self-contained and independent of app JS.
- Keep the template registry data-only; add designs as entries, add renderers only for new style families.
- The engine repo is now `<engine repo>` (renamed from ai-video-editor on 2026-11-28, founder-approved; compatibility link kept). Do not change its engine code before the Brainy Bites audit; layout is in `vk-studio/docs/STRUCTURE.md`.
- AI models live on the VKFOTOGRAF external SSD (`<VKStudio drive>/models`); register every model in `vk-studio/ai/models.yaml`.
- No paid APIs, model installs, paid infra or public deployment without explicit approval.
- No AGPL / non-commercial licensed code or weights without licence review.
- Customer, child and character content never leaves the machine without authorisation.

## After each work session
Update `docs/VK_STUDIO_PROGRESS.md` (done, test results, known issues, next steps) and record new
decisions in `docs/VK_STUDIO_DECISIONS.md`.
