# VK Studio — Roadmap

Each phase is completed and validated before the next starts. Status legend: ✅ done · 🟡 in progress · ⬜ not started.

| Phase | Name | Status |
|---|---|---|
| 0 | Foundation | ✅ (28 Nov 2026) |
| 1 | Website foundation | 🟡 V7 prototype (redesigned) delivered, awaiting founder review + real-device test |
| 2 | Invitation engine | ⬜ |
| 3 | Photo Studio engine | ⬜ |
| 4 | Storage & project management | ⬜ |
| 5 | Existing engine generalisation (Brainy Bites audit) | ⬜ |
| 6 | Animation production (Gyan Z) | ⬜ |
| 7 | Expanded creative production | ⬜ |
| 8 | Internal validation | ⬜ |
| 9 | Public launch | ⬜ |

## Phase 0 — Foundation ✅
Product vision captured, V5 reviewed, boundaries defined (public vs private, engine vs genres),
documentation set and standards created.

## Phase 1 — Website foundation 🟡
Done in prototype V6, then redesigned as V7 (animated multi-format invitations, guest page, editor): responsive public homepage, light/dark theme, Invitation Studio, Photo Studio,
discreet Studio access, private workspace concept page.
**Exit criteria still open:** founder design approval; real iPhone + Android test (theme, uploads,
downloads, share sheet); native-speaker review of Telugu/Hindi/Tamil/Kannada strings.

## Phase 2 — Invitation engine
V7 already provides the animated renderer engine (10 vibes × 3 palettes), multi-format export and the
guest page front end. Phase 2 adds the backend: shareable guest links, RSVP collection for hosts,
server-side MP4 rendering, accounts and payments. Then:
Template schema v1 with slots + versioning · more original premium designs (illustrated layers) ·
print-grade PDF (embedded fonts) · full UI localisation · saved drafts · interactive web invitation
(guest names, RSVP, maps, countdown, music) · WhatsApp share links.
Decision needed first: production web stack (see DECISIONS D-011).

## Phase 3 — Photo Studio engine
Worker-based retouch module · identity-preservation checks · background replacement via segmentation ·
style presets per use case · before/after at full resolution · hand-off to invitations.

## Phase 4 — Storage & project management
StorageProvider (Local, Google Drive) · AssetId registry · project metadata · brand profiles ·
asset browser in the workspace.

## Phase 5 — Engine generalisation
Read-only audit of Brainy Bites Studio 2.0 → audit report → plan → generalise branding/config without
breaking existing projects · Reels and Personal Brand workflows on the shared engine.

## Phase 6 — Animation production
Gyan Z character registry (approved refs) · storyboard · reference-consistent image generation
(LoRA only if reference-based methods fail) · image-to-video · dialogue/sound · assembly · first pilot.

## Phase 7 — Expanded production
Explainers, commercial content, cinematic video, multi-format publishing.

## Phase 8 — Internal validation
Quality benchmarks, performance, hardware assessment (incl. NVIDIA decision), security and privacy review,
real-device testing.

## Phase 9 — Public launch
Cloud deployment, authentication, private object storage, customer projects, payments, usage limits,
privacy controls. Only Invitation Studio and Photo Studio go public unless explicitly approved.
