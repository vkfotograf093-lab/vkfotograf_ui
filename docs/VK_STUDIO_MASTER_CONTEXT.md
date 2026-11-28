# VK Studio — Master Context

> Source of truth for product intent. Condensed from the "Vision 2027" product brief (28 Nov 2026).
> If anything here conflicts with a newer brief from the founder, the newer brief wins — update this file.

## 1. What VK Studio is

VK Studio is the creative-technology and content-production platform of **VKFOTOGRAF**.
It supports the full creative lifecycle:

**Idea → Research → Script → Storyboard → Visual creation → Editing → Rendering → Quality review → Publishing**

Guiding principle: *one platform, one shared production engine, many creative genres* —
powerful internally, exceptionally simple for customers.

## 2. Two separate experiences

| | Public Customer Portal | Private VK Studio Workspace |
|---|---|---|
| Audience | Ordinary customers | VKFOTOGRAF team and assigned collaborators |
| Shows | **Only** Create an Invitation · Edit or Retouch a Photo | Projects, brand profiles, assets, production workflows |
| Never shows | Video/animation tools, model choice, storyboards, technical settings | — |
| Access | Public | Backend-enforced authorisation (not hidden links) |

## 3. Public products

### Invitation Studio
Flow: **Choose template → Personalise → Preview → Download or share.**
Categories: wedding, engagement, birthday, housewarming / Gruha Pravesh, baby shower, naming ceremony,
festivals, religious ceremonies, corporate events, special occasions.
Initial: gallery, occasion filter, event name & hosts, date & time, venue, custom text, optional photo,
live preview, PNG + PDF, English + regional languages.
Future: interactive web invitations, animation, cinematic openings, personalised guest names, music,
countdown, maps, RSVP, galleries, multi-event schedules, WhatsApp sharing, AI wording, AI-generated designs.
Competitor reference for UX only: ecovite.in/templates — never copy branding, templates or code.
Templates must be **data-driven** so new designs need no core-code changes.

### Photo Studio
Flow: **Upload → Choose style → Preview → Download.** High-quality before/after comparison.
Enhanced photos can be used directly in Invitation Studio.
Styles (initial + future): natural portrait retouching, cinematic grading, studio portraits, traditional
portraits, family portraits, background replacement, profile photos, wedding portrait enhancement,
natural skin retouching, creative transformations.
**Non-negotiable:** preserve identity — never alter facial structure, eyes, nose, lips, age, body
proportions or recognisable features; keep real skin texture and natural expression.
Never present simple browser filters as professional AI retouching.

## 4. Private production genres (all share one engine)

1. **Brainy Bites** — educational content (science facts, experiments, explainers,
   voiceovers, captions, Shorts/Reels/long-form, thumbnails). Age-appropriate, factually accurate,
   child privacy. Existing app: *Brainy Bites Studio 2.0* at `<engine repo (old name)>`.
2. **Gyan Z Talks** — original animated character IP. Identity fixed (approved artwork, signature spiral
   logo); costumes, environments, expressions and roles may evolve. Not limited to chai/quotes/one set.
   No forced explicit moral. Pipeline: story idea → screenplay → scene breakdown → character refs →
   storyboard → keyframes → image-to-video → dialogue → sound → assembly → final render.
3. **Instagram Reel Editing** — import, silence detection, rough cut, highlights, hooks, animated captions,
   B-roll, music, SFX, grading, branding, 9:16 reframing, multi-format export, covers.
4. **Personal Brand Studio** — coaches/founders/consultants (current client: a personal-brand client).
   Each client has an isolated brand profile and assets.
5. **Commercial Content Studio** — product photography, ads, food, campaigns, AI commercial visuals.
6. **Animated Explainer Studio** — whiteboard, motion graphics, demos, data visualisation.
7. **Cinematic Video Studio** — travel, wedding highlights, family memories, events, documentary.

## 5. Hard constraints

- Do **not** modify `<engine repo (old name)>` until Phase 5, and then only after an audit.
  Preserve its functionality, workflows, project data and rendering. Brainy Bites becomes one brand
  profile inside VK Studio, not the definition of the engine.
- No fake AI generation, fake payments, fake authentication or fake "successful upload" states.
- No paid APIs, paid infrastructure, large model installs or public deployment without explicit approval.
- No AGPL / licence-incompatible code in the commercial platform without licence review and approval.
- Private photos, customer footage, character assets and children's content never go to external
  services without authorisation. Customer content is never used for training without explicit consent.
- Never expose the private engine or home network publicly; workers pull jobs over outbound connections.
- Do not couple the engine to one machine, OS, GPU or AI provider.
- Google Drive is for approved assets/outputs/archives — never an active render scratch directory.

## 6. Current hardware

MacBook Pro M2 Max (development and first worker), local Ollama models, local SSD, Google Drive.
NVIDIA workstation is under consideration; procurement on hold.

## 7. Visual identity

Approved baseline: `VK_Studio_Wireframe_v5.html` (kept unchanged in `prototype/reference/`).
Professional VK Studio wordmark, no decorative star, no forced green, sophisticated light and dark
themes, minimal navigation, premium invitation artwork, no technical language for customers,
no horizontal overflow, consistent tokens. Theme switching must be reliable on mobile and desktop.

## 8. Required project documents

`VK_STUDIO_MASTER_CONTEXT.md` (this) · `VK_STUDIO_ARCHITECTURE.md` · `VK_STUDIO_ROADMAP.md` ·
`VK_STUDIO_PROGRESS.md` · `VK_STUDIO_DECISIONS.md` · `CLAUDE.md` (repo root).
