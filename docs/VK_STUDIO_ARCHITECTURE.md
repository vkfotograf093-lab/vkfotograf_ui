# VK Studio — Proposed Architecture

Status: **proposal (Phase 0)**. Nothing below is built except the static prototype in `prototype/`.
Technology names are *candidates* until recorded as accepted in `VK_STUDIO_DECISIONS.md`.

## 1. System boundaries

```mermaid
flowchart LR
  subgraph Public["Public (always on, cloud)"]
    WEB[1. Public web app<br/>Invitation + Photo Studio]
  end
  subgraph Cloud["Cloud backend"]
    API[2. API + authentication]
    DB[(3. Project database)]
    OBJ[(4. Private object storage)]
    Q[[5. Production job queue]]
  end
  subgraph Private["Private (team only)"]
    WS[6. Internal studio workspace]
    ENG[7. VK Studio Engine]
    W1[8a. Apple Silicon worker]
    W2[8b. NVIDIA worker - on hold]
    W3[8c. Cloud GPU worker - future]
  end
  WEB --> API
  WS --> API
  API --> DB
  API --> OBJ
  API --> Q
  W1 -- outbound poll / claim --> Q
  W2 -- outbound --> Q
  W3 -- outbound --> Q
  W1 --- ENG
```

Rules:
- The public website must work when every local machine is off. Anything needing a worker becomes a
  queued job with an honest "processing" state — never a fake success.
- Workers only make **outbound** connections (claim job → fetch inputs via short-lived signed URLs →
  upload outputs → report). No inbound ports on the home network.
- Internal routes are protected by **server-side authorisation** (role + project membership).
  Hiding the "Studio access" link is cosmetic only.
- Role model (initial): `customer`, `studio_member`, `studio_admin`, `client_reviewer` (sees only own
  brand's projects).

## 2. VK Studio Engine — modules + configuration

The engine is a library of reusable **modules** composed into **workflows**. A *genre* (Brainy Bites,
Gyan Z, Reels, …) is configuration: a workflow definition + brand profile + prompts + templates +
quality rules. No genre gets its own copy of core logic.

Modules (shared): research · script · storyboard · brand profiles · character references · templates ·
assets · image generation · image-to-video · photo retouch · voice (TTS) · speech-to-text · audio ·
video edit · motion graphics · timeline · render · quality validation · human approval · publishing ·
analytics. The workspace demo (`Shared engine` page) shows the genre × module matrix.

```text
Workflow (per genre)          e.g. gyanz.short_film.v1
  steps[]: { module, adapter?, config, requires_approval? }
Module                        stable interface, e.g. tts.synthesize(text, voice) -> AssetId
Provider adapter              concrete implementation, e.g. tts.kokoro_local | tts.<approved_cloud>
```

**Provider adapters** isolate every third-party model or service. Choosing an adapter is configuration,
so we can move between Apple Silicon, NVIDIA, cloud GPU or an approved API without touching workflows.
Each adapter declares: licence, hardware needs, memory, data-egress (does content leave our machines?)
and cost. Adapters that send content off-machine are disabled for child/customer content unless
explicitly authorised.

Brainy Bites Studio 2.0 (`<engine repo (old name)>`) is expected to become the first set of
edit/render/caption/voice modules **after a Phase 5 audit**. Its internals are not assumed here.

## 3. Storage

```text
StorageProvider (interface)
  put(stream, meta) -> AssetId      get(AssetId) -> stream      signedUrl(AssetId, ttl)
  delete(AssetId)                    list(projectId, filter)
Implementations: LocalStorage | GoogleDriveStorage | CloudObjectStorage (R2 / S3)
```

- Everything is addressed by a stable **AssetId** (e.g. `ast_01J…`), never a machine path.
  The database maps AssetId → provider + key + checksum + owner + project + consent flags.
- Tiers: *working* (local SSD, active renders, temp uploads) → *approved* (Google Drive for now) →
  *customer* (cloud object storage, private buckets, signed URLs, Phase 9).
- Google Drive is never used as a render scratch directory.
- Isolation: every asset row has `owner_id` and `project_id`; queries are always scoped; client brands
  never share buckets/folders.
- Consent: `training_consent=false` by default; no customer content in any training set without it.

## 4. Invitation template engine

The prototype already separates **data** from **renderers**:

```json
{
  "id": "ivory-arch",
  "name": "Ivory Arch",
  "occasion": "wedding",
  "layout": "arch",
  "c": { "bg": "#efe6d6", "bg2": "#e6d9c3", "panel": "#fbf6ec",
         "ink": "#4a2f22", "accent": "#a8823f", "muted": "#7a604b" }
}
```

- `layout` selects one of a small set of reusable renderers (`frame`, `arch`, `botanical`, `mandala`,
  `modern`, `confetti`). A new design is a new JSON entry; a new *style family* is a new renderer.
- Shared text layout (`drawContent`) handles wrapping, auto-fit, photo placement and multilingual text.
- One renderer serves thumbnails, live preview, PNG and PDF, so what you see is what you export.

Production evolution (Phase 2):
- Move templates to the database / CMS with versioning (`template_id@version`) so saved invitations
  always re-render identically.
- Add slots to the schema (`slots: [{key, type, maxLength, required}]`), per-language fonts, and
  optional layered artwork (SVG/PNG assets referenced by AssetId) for premium illustrated designs.
- Server-side rendering of exports (same renderer in a headless worker) for print-grade PDF with
  embedded fonts and CMYK-safe colours.
- Interactive invitations: a public, unguessable invitation URL rendering the same data as a web page
  (+ RSVP, maps link, countdown, music) — Phase 2b.

## 5. Photo Studio pipeline

- **Now (prototype):** local, in-browser *global colour/tone* operations only (tone curve, contrast,
  saturation, split-toning, vignette) with a strength control. No geometry changes, so identity is
  preserved by construction. Labelled as colour finishes, not AI retouching.
- **Later (Phase 3):** retouch jobs run on workers via the `retouch` module. Identity safeguards:
  - Restrict edits with face/skin masks; never warp geometry (no liquify / face reshaping).
  - Automated identity check: face-embedding similarity between input and output above a threshold,
    plus landmark-distance limits; failing outputs are rejected, not shown.
  - Texture preservation: frequency-separation style retouching rather than full regeneration.
  - Background replacement uses segmentation + compositing, leaving the person's pixels untouched.
  - Human review queue for premium/wedding orders.

## 6. Public web application (Phase 1 → 9)

Prototype: two standalone HTML files (no build step, no dependencies besides Google Fonts).
Production candidate (to decide in Phase 2): a component framework with static pre-rendering for
the public site, hosted on a CDN so it stays up without our hardware. Theme handling stays a tiny,
dependency-free boot script (see `prototype/src`) because that pattern is verified on mobile.

## 7. Security & privacy checklist (carried into every phase)

- Server-side authZ on every internal API; least-privilege roles; audit log of approvals/publishing.
- Private buckets only; short-lived signed URLs; EXIF/location stripped on customer downloads by option.
- No secrets in the client; adapters that call external APIs run only on the backend/workers.
- Rate limits and size limits on uploads; content-type sniffing; image decoding in workers, not API.
- Child content (Brainy Bites) and customer photos flagged; external egress blocked by default.
- Licence register for every third-party model/library (AGPL and non-commercial weights flagged).

## 8. Research candidates (Phase 5+ evaluation only — nothing installed)

OpenMontage, Anything2Explainer, Claude animation skills, Auto-Editor, ComfyUI, FLUX, SDXL, Wan,
Whisper, Kokoro TTS, Remotion, HyperFrames, Blender, FFmpeg, Ollama, Qwen and other local LLMs.
Evaluate per candidate: real capability, **commercial licence** (several popular image/video models and
some tools have non-commercial or source-available licences — verify each), Apple Silicon support,
CUDA dependence, memory, security, integration effort. Record outcomes in `VK_STUDIO_DECISIONS.md`.
