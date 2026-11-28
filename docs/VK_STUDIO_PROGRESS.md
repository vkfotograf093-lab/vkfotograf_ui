# VK Studio — Progress Log

## 2026-11-28 (night) · Gopuram Cinematic, first premium Telugu story template

**Built (`prototype/VK_Studio_v9.html`, source `prototype/src/VK_Studio_v9.src.html`; V8 kept for comparison):**
- **5 photoreal temple scenes** made locally with FLUX.1-schnell, upscaled, plus depth maps
  (`prototype/assets/templates/gopuram/`, provenance in `ASSETS.md`).
- **Camera-motion layer** in the engine (`Plate` in `invite-engine.js`): WebGL depth parallax (slow push-ins and drifts),
  falls back to a plain slow zoom if WebGL is unavailable. Images load once and the page repaints when they arrive.
- **Template `gopuram`** (first in the gallery, Premium badge), 50 s, loops:
  1. Courtyard with lamps: "శ్రీరస్తు · శుభమస్తు · అవిఘ్నమస్తు" + blessing line, floating embers.
  2. Marigold signboard: "శుభ వివాహ ఆహ్వానం" / "The Wedding Invitation" + names, lettered onto the board and tracking the camera.
  3. Golden-hour gopuram: gold script names + message, falling marigold petals.
  4. Mandap: "శుభ ముహూర్తం" panel with up to 4 events (culture ceremonies from the form).
  5. Stone arch with diyas: "Save the Date", date, closing line, hosts ("ఆహ్వానించువారు").
  - 1 s crossfades, fade in/out, vignette and grain. Fonts added: Cinzel and Ramabhadra (Google Fonts, OFL).
- V9 app: gopuram leads the 3D ring and the Wedding tile; video export uses the template length (50 s instead of 8 s).
- The engine change also rebuilt V7/V8, so Gopuram appears in their galleries too (without the new fonts).

**Tests (built-in Chromium):** all 5 scenes render in Telugu and English; board text sits inside the board; the camera
moves (pixels change over time); no console errors; gallery card + Premium badge OK; editor export produced a
**50 s MP4 with music (2.7 MB)**.

**Known issues / not verified:**
- The exported MP4 was not opened and watched; the small size may mean dropped frames while the browser pane was hidden.
- Event names come from the culture data in English (e.g. "Pellikuthuru"); Telugu-script names need the phrase library.
- Telugu lines are placeholders pending native-speaker review. Music is still our synthesised track (D-041).
- Premium is a label only: no payment (by rule).

**Next:** founder review of the Gopuram preview → then V9 IA (separate Invitations / Photo pages), Telugu Classic renderer.

---

## 2026-11-28 · Website repo on GitHub

- Project moved from the temporary session folder to `<VKStudio drive>/vkfotograf_ui`.
- Pushed to **github.com/vkfotograf093-lab/vkfotograf_ui** (public, by founder choice), commit `e31cec0` on `main`,
  on top of the founder's `.gitignore` commit. 26 files.
- Before pushing, children's and clients' real names and machine paths were replaced with neutral labels. Full originals
  are kept off-repo in the VKStudio drive's `internal/` folder. The V5 baseline is local only (git-ignored).
- Verified on GitHub: only the cleaned commit is published; a fresh clone contains no private names or paths.
- README states the repo is public for review only (no reuse licence) and must never contain customer photos, secrets or real names.

---

## 2026-11-28 · V8 — simple 3D homepage

**Founder feedback:** still felt like a marketing website. Make it simple, attractive and 3D like current market sites.

**Changes (`prototype/VK_Studio_v8.html`; V7 kept for comparison):**
- **Removed** the marketing sections: feature cards, how-it-works, stats, marquee, culture tiles, featured grid.
- **New hero:** a real-time **3D ring of our own invitation designs** (Three.js r128, MIT, from cdnjs).
  - Cards are drawn by the invitation engine; the front card animates live.
  - Reflections and gold dust.
  - Drag/swipe to spin. The ring pauses while the mouse is over it.
  - Tap a card to open the full-screen preview with music. Arrow keys and Enter work too.
  - Rendering stops when off-screen, on another page or in a background tab. Reduced motion is respected.
  - Falls back to a 2D fan of designs if WebGL or Three.js is unavailable.
- **Copy cut to one line:** "Invitations that move." / "Pick a design, add your names, share it on WhatsApp."
  Two big buttons: Create invitation, Edit a photo.
- **Below:** "What are you celebrating?" occasion tiles, each showing a real design, then one Photo Studio strip.

**Tested (built-in Chromium):**
- 3D ring loads at 320 / 375 / 768 / 1280 / 1600 px with no horizontal overflow.
- Drag spins; tap opens the preview; no console errors.
- Fallback without Three.js shows 3 designs.
- Light and dark themes checked.

**Not tested:** real phones (GPU load and battery), Safari/iOS WebGL.

---

## 2026-11-28 · Local AI stack + vk-studio on the VKFOTOGRAF drive

**Done:**
- **ComfyUI 0.46** (Python 3.12, PyTorch 2.15 on Apple GPU) installed at `<VKStudio drive>/ai/ComfyUI`,
  with the ComfyUI-GGUF node and models read from `VKStudio/models/comfyui`. Started with
  `vk-studio/scripts/comfyui.sh`; local only (127.0.0.1). Stop bug fixed: it now finds the server by its port.
- **Models installed and licence-checked** (see `vk-studio/ai/models.yaml`):
  - FLUX.1-schnell Q8 (Apache-2.0), T5/CLIP encoders, FLUX VAE (byte-identical repackage of the gated official file).
  - SDXL base (OpenRAIL++), BiRefNet (MIT), Real-ESRGAN ×4 (BSD-3), Depth Anything V2 Small (Apache-2.0).
- **Benchmarks** (M2 Max):
  - FLUX ~75 s per 768×1344 image.
  - SDXL ~60 s.
  - Photo background replace + upscale to 1080×1890: **12 s**.
- **VK Studio ComfyUI nodes** (own code): "VK Remove Background (BiRefNet)" loads only the approved MIT weights.
  "VK Subject on Background" copies the subject's pixels untouched and applies only a gentle global colour match.
- **Three workflows** saved in ComfyUI's Workflows sidebar, also in `vk-studio/ai/workflows/` (API + UI).
- **Test outputs:** FLUX mandap and SDXL haveli scenes; a fictional SDXL couple placed into the mandap.
- **LLM evaluation:** Qwen 3.5 suits JSON storyboards and Hindi wording but **got rituals wrong**. Rituals must come from
  the curated culture library. Llama 3.2 is fast for tagging and poor in Telugu. Guide: `vk-studio/ai/MODELS_GUIDE.md`.
- **GitHub list reviewed:** evaluate HyperFrames (Apache-2.0) first, then iart-ai/motion-skills and kajisho5/ffmpeg-skill.
- **vk-studio moved** to `<VKStudio drive>/vk-studio`.
  - Copied 57,301 files and checksum-verified the copy (identical).
  - Rewrote venv paths and updated the Docker mount.
  - Shortcuts at `<engine repo>` and `<engine repo (old name)>`.
  - Tests from the drive: 268 passed / 1 skipped, twice. The first run had 2 Remotion warm-up timeouts while downloads were running; they did not reproduce.

**Pending:**
- Old internal copy deleted by the owner (28 Nov 2026); `<internal data disk>` now has 134 GB free.
- Lighting mismatch in background replacement (studio-lit subject vs warm scene). Next: relighting and ground shadow.
- Nothing committed in vk-studio (owners review).

---

## 2026-11-28 · Storage + repo restructure (founder-approved)

**Done:**
- **VKFOTOGRAF drive.** External NVMe over USB, formatted **APFS** on disk5 after checking its identity
  ("Vedu R12 " erased as instructed). 931 GB free, measured write ~983 MB/s. Layout:
  `<VKStudio drive>/{models/{ollama,huggingface,comfyui,depth},ai,template_masters,archive,backups}`.
- **Ollama models (8 GB) and Hugging Face/Whisper cache (5 GB) moved to the drive.**
  - All 10 Ollama blobs were checksum-verified and the HF copy is identical.
  - `~/.ollama/models` and `~/.cache/huggingface` are now links to the drive.
  - Verified: `ollama list` shows both models, llama3.2 answered a prompt, and Whisper small.en loads from the drive.
  - Old copies were deleted; the Mac volume went from 52 GB to 66 GB free.
- **Backup** at `<VKStudio drive>/backups/ai-video-editor_2026-11-28` (16 GB): git bundle of all
  branches (verified), a patch of the uncommitted personal-brand client work, git status, code, configs, assets and project briefs.
- **Rename:** `<engine repo (old name)>` → `<engine repo>`, with a compatibility link at the old path.
  - venv paths rewritten (26 files).
  - Docker compose mount and Studio README updated.
- **New structure:**
  - `templates/` (invitations standard/premium, brainy_bites, gyanz, client_a, reels, photo_styles, `_schema/template.schema.json` draft).
  - New brand folders in `projects/` (gyanz, invitations, photo_retouch, commercial).
  - `assets/` as the central library, with `registry/assets.yaml`, `illustrations/`, `characters/gyanz/`, `footage/` and `photos/` for VKFOTOGRAF originals, and `quarantine/`.
  - `ai/` with `models.yaml`, `workflows/`, `benchmarks/`.
  - `.gitignore` extended so media never enters Git.
- **Quarantined** "AI ANIMAL REELS PACK 2025" (1.7 GB, unknown licence, unreferenced).

**Tests:** engine suite 268 passed / 1 skipped, before and after (identical).

**Not done:**
- the client's uncommitted work was left untouched (owner request).
- Nothing was committed; the owners review and commit.
- `docs/studio.md` still shows the old path, because that file has uncommitted personal-brand client edits. The link covers it.
- Studio Docker dashboard not started (Docker not running); its mount path is updated.

---

## 2026-11-28 (night) · V7.2 — homepage polish

**Founder feedback:**
- The "Create invite" header button read as two separate words.
- The hero text needed to be more attractive.
- The scrolling marquee looked like plain italic and should feel modern and professional.

**Changes:**
- **Header CTA:** a single gold pill with a sparkle icon reading "Create invite"; it shortens to "Create" under 380 px.
  The double space came from the button's flex gap around a separate span.
- **Hero:**
  - The headline's last word rotates (premiere → royal welcome → blockbuster → celebration) with
    a slide animation. It is static for screen readers and when reduced motion is on.
  - Shorter subline.
  - Three "output" cards (Live invite page / WhatsApp video / Print card) with gold icon tiles.
  - CTAs: "Create your invitation →" and "Browse 33 designs".
  - Stat strip: 33 designs · 12 cultures · 10 languages · 7 original soundtracks (all true counts).
- **Marquee:** two rows moving in opposite directions.
  - Row 1: bold uppercase occasions, alternating solid and outlined, with gold star separators.
  - Row 2: regional ceremony names (Haldi, Pellikuthuru, Garba Raas, Anand Karaj, Nikah, Gaye Holud…) in
    spaced caps.
  - Faded edges. Pauses when reduced motion is on.
- Fixed a stale "30 designs" label (now 33).

**Checked in the browser:**
- Desktop 1280 in dark theme and mobile 375 in light theme.
- No sideways scrolling.
- The longest rotating phrase fits on one line at 375 px.

---

## 2026-11-28 (evening) · V7.1 — regions, music, reel preview

**Founder feedback:**
- The vibe filter row couldn't scroll right.
- Liked JoyInvite's region-wise templates and occasion dropdowns.
- Asked for music like JoyInvite's.
- Finalise the HTML first; React + Cloudflare comes later (nothing started).

**Changes:**
- **Filters:** Occasion, Culture and Language dropdowns. The vibe chips wrap on desktop and scroll
  inside their own row on phones (overflow fixed at 320 px).
- **12 cultures:**
  - Andhra & Telangana, Tamil Nadu, Karnataka, Kerala, Maharashtra, Gujarat, Rajasthan, Bengal,
    North Indian Hindu, Sikh & Punjabi, Christian, Muslim.
  - Each brings its own ceremonies (e.g. Pellikuthuru → Muhurtham · Jeelakarra Bellam; Mandvo →
    Garba Raas → Hast Melap; Aiburobhat → Biye → Bou Bhat; Anand Karaj; Nikah → Walima), default
    language, sample names, venue and host families.
  - Designs suited to the culture are sorted first.
  - New homepage section "Made for your traditions" with a tile per culture, greeting in its script.
- **10 languages:** added Malayalam, Marathi, Gujarati, Bengali and Punjabi (Gurmukhi) with Noto Serif fonts
  loaded on demand. Strings are pending native-speaker review.
- **Regional palettes:** Lal Paar (Bengal), Bandhani (Gujarat/Rajasthan), Kasavu (Kerala). Now 33 designs.
- **Reel preview:** tapping a design opens a full-screen animated preview with its music. Prev/next with
  arrows, keys or swipe; mute; "Use this design".
- **Music engine** (`prototype/src/music-engine.js`):
  - 7 original instrumental pieces synthesised live with Web Audio (no samples, no copyrighted audio):
    Shehnai Dawn, Temple Veena, Bansuri Morning, Dhol Baraat, Cinematic Piano, Lo-fi Glow, Party Pop.
  - Each design suggests a track. Editor "Music" tab with preview, "Use your own song" upload (with a
    note on rights) and No music.
  - Music plays when the guest opens the seal and is **mixed into the exported video**.

**Validation (built-in Chromium):**
| Test | Result |
|---|---|
| All 7 tracks produce audio (analyser on the master bus, 2.2 s each) | ✅ peak 0.29–0.91, no clipping |
| Video export with music | ✅ MP4 `avc1 + mp4a.40.2`, 8.0 s audio decoded, peak 0.94 |
| Culture filter (Bengal, Andhra): culture-matched designs first, native script renders | ✅ |
| Editor: Gujarat → Gujarati language, Mandvo/Pithi/Garba Raas/Hast Melap events | ✅ |
| Reel opens, plays the suggested track, "Use this design" goes to the editor with culture data | ✅ |
| Overflow: home, designs, reel, 5 editor tabs at 320 / 768 / 1440 px | ✅ (after fixing the 320 px chip row) |
| Fixed: guest page drew with an infinite time value before the seal opened (console errors) | ✅ |

**Not validated:**
- How the music sounds to a human listener (I measured levels only).
- Audio on iOS Safari (needs a tap first, which the seal and reel provide).
- Real devices.

---

## 2026-11-28 (later) · Prototype V7 — redesigned after founder feedback

**Feedback:** V6 invitations looked dated; GPT-level tools already beat them. The founder wants something
stunning, trend-led and unique that people will pay for, using Ecovite as a reference to beat.
**Research:** `docs/VK_STUDIO_MARKET_RESEARCH.md`.

### Deliverables
| File | What |
|---|---|
| `prototype/VK_Studio_v7.html` | New public site (standalone, ~185 KB). V6 is kept for comparison. |
| `prototype/src/invite-engine.js` | Animated invitation engine (10 renderers, 30 designs), inlined by the build |
| `prototype/VK_Studio_Workspace_v7.html` | Workspace concept (unchanged content, links back to V7) |

### What is new in V7 (all working, no simulation)
- **Homepage:** a dark "stage" hero with a live animated phone that cycles 10 vibes, floating cards and
  an occasion marquee. Sections: 8 featured designs, "one design, three ways to share", how it works,
  and the Photo Studio band.
- **Invitation engine:** 10 animated vibes: Premiere (cinematic poster), Jharokha (royal arch, gold
  shimmer, falling petals), Jet Set (boarding pass with flying plane and "Confirmed" stamp), Our Song
  (now-playing card), Y2K Chrome, Kolam (self-drawing kolam, mango-leaf toran), Cover Story (magazine),
  Watercolour, Grid (Swiss) and Front Page (spinning newspaper, halftone photo). Each has 3 palettes.
  Every design handles a photo, 4 Indian scripts, and story 9:16 or card 4:5.
- **Editor:** live animated preview in a phone frame. Tabs:
  - Details: occasion, language, names, heading, message with "Suggest wording" from a curated
    library, date, time, venue, host.
  - Style: 10 vibe previews rendered with the user's own names and photo, plus palette swatches.
  - Events: multiple ceremonies.
  - Photo.
  Also: Replay, Surprise me and a Story/Card switch. On phones the stage sits first and a sticky
  action bar holds the main buttons.
- **Download & share:** Story PNG 1080×1920, Card PNG 1080×1350, PDF 5 × 6.25 in, `.ics` with every
  event, and an 8-second video recorded in the browser (MP4 where supported, otherwise WebM).
- **Guest invite page (preview):** gold seal-and-curtain reveal with the guest's name, the animated
  invitation, an optional synthesized chime (original tones, no copyrighted music), a live countdown,
  event cards with Google Maps directions, add-to-calendar, and an RSVP form.
- **Photo Studio:** carried over from V6 and restyled. "Use in invitation" sends the photo to the editor.

### Honest limits in V7
- RSVP replies are stored on the guest's own device only; nothing reaches the host yet (needs backend).
- Guest links are not shareable yet; "Preview as guest" runs locally (needs hosting and accounts).
- "Suggest wording" uses a fixed hand-written library, not AI.
- No payments. The pricing hypothesis is in the research doc only.
- Chrome on some versions records WebM, which WhatsApp may not accept; Safari and newer Chrome record MP4.

### Validation (built-in Chromium browser pane)
| Test | Result |
|---|---|
| All 30 designs render at story and card sizes, with and without a photo | ✅ (fixed: boarding-pass gap, cinema text overlapping with a photo, dark-palette headline contrast) |
| Overflow on 9 screens (home, designs, editor ×4 tabs, export sheet, guest page, Photo Studio) at 320 / 390 / 768 / 1024 / 1440 px | ✅ none |
| Mobile flow by real taps at 375 px: home → designs → editor → style → export → guest gate → seal → RSVP | ✅ |
| Exports: story PNG 3.8 MB, card PNG 2.8 MB, PDF 390 KB, `.ics` with 4 events | ✅ |
| Video: MP4 720×1280, 8.01 s, frames decoded and non-blank | ✅ |
| Leaving the guest page stops the music and countdown and removes immersive mode | ✅ |
| Theme: app script crashed → still switches; all JS removed → still switches | ✅ |
| Photo Studio → "Use in invitation" → editor shows the enhanced photo | ✅ |
| Syntax check of all 5 inline scripts (Node) | ✅ |

**Not yet validated:** real iPhone/Android (video recording on iOS Safari, share sheet, performance on
mid-range Android), Firefox, real portrait photos, native-speaker check of the regional strings, and
the PDF printed at a shop.

### Next steps (await founder review)
1. Founder reviews V7 on a phone (needs hosting: publish as a private link or local Wi-Fi).
2. Pick the 3–4 strongest vibes for launch; commission original premium illustration layers (D-014).
3. Validate the pricing hypothesis with 10–20 real customers.
4. Phase 2 backend: shareable guest links, RSVP collection, accounts and payments.

---

## 2026-11-28 · Phase 0 complete, Phase 1 prototype V6 delivered

### Deliverables
| File | What |
|---|---|
| `prototype/VK_Studio_v6.html` | Public site: home, Invitation Studio, Photo Studio (standalone, 110 KB) |
| `prototype/VK_Studio_Workspace_v6.html` | Private workspace concept demo (standalone, 62 KB) |
| `prototype/src/*.src.html` + `tools/build_prototype.py` | Editable sources + build (inlines logo) |
| `prototype/reference/VK_Studio_Wireframe_v5.html` | Untouched copy of approved V5 (SHA-1 `edb63f3f…d9`, identical to original) |
| `docs/*.md`, `CLAUDE.md` | Context, architecture, roadmap, decisions, this log |

### Design improvements over V5
- Wordmark: refined "VK Studio / BY VKFOTOGRAF" lockup; logo on an ivory tile so the dark "V" stays legible in dark mode; no star.
- Consolidated the three stacked V5 style layers into one token set (light + dark), same navy/slate palette.
- Theme switch rebuilt as isolated boot + control scripts with OS-preference default (see D-005); `theme-color` meta follows theme.
- Typography: system UI for the interface, Cormorant Garamond + Noto Serif (Telugu, Devanagari, Tamil, Kannada) for invitations.
- 4-step progress indicators on both flows; compact numbered steps on phones ≤420 px.
- Accessibility: skip link, labelled controls, focus management on view change, ≥40 px touch targets, reduced-motion support, `aria-pressed`/`aria-current` states.
- Occasion chips scroll inside their row (no page overflow) with a fade hint.

### Working features (real, no simulation)
- **Invitation Studio:** 18 original templates across all 10 occasions; filter by occasion; data-driven registry + 6 reusable layouts; fields for heading, names/title, message, date, time, venue, host; character counters; optional photo (upload or from Photo Studio) with circular crop; live preview; changing design keeps edited text.
- **Languages:** English, Telugu, Hindi, Tamil, Kannada — translated heading + default message, localised dates (Intl), Noto fonts loaded on demand; user text in any of these scripts renders correctly.
- **Exports:** PNG 1080 × 1440; PDF 5 × 6.67 in full-bleed (dependency-free writer); native share sheet where the browser supports file sharing, honest message otherwise.
- **Photo Studio:** drag-and-drop or picker; local decode (cap 3600 px long side); 7 colour/tone finishes with live thumbnails of the user's own photo; strength slider; before/after split slider + Before/After toggles; full-resolution JPEG download; "Use in an invitation" hand-off.
- **Workspace demo:** overview, 7 production genres with pipelines/guardrails/module usage, brand profiles, shared-engine matrix, infrastructure (storage, workers, job lifecycle). Clearly labelled concept; no auth, data or engine.

### Simulated / not implemented (by design)
- No AI retouching, skin retouching, background replacement or relighting — listed as "Planned" only.
- No authentication: "Studio access" is a plain link to a concept page carrying a warning banner.
- No server, storage, accounts, payments, RSVP, maps, music, interactive invitations, WhatsApp deep links.
- Workspace statuses describe the roadmap; nothing is connected.

### Validation results (Chromium in the Claude desktop browser pane, local server 127.0.0.1:8765)
| Test | Result |
|---|---|
| Horizontal overflow, 11 views (5 public + 6 workspace) at 320, 360, 375, 414, 768, 1024, 1280/1440 px | ✅ none |
| Theme: real taps on Light/Dark at 375 px mobile emulation; persists after reload; radio state syncs | ✅ |
| Theme with application script crashing on load (both pages) | ✅ still switches |
| Theme with **all** JavaScript removed (CSS `:has()` fallback, both pages) | ✅ switches (after fix: removed hard-coded `data-theme` on `<html>`) |
| Theme with `localStorage` throwing (private-mode simulation) | ✅ no errors, defaults to OS theme, still switches |
| Template → personalise → Telugu → preview flow | ✅ Telugu fonts loaded, date localised |
| Real keyboard typing at 320 px updates preview + counters | ✅ (after fix: counters now update synchronously) |
| PDF export | ✅ structurally valid (xref offsets verified) and renders in Chrome's PDF viewer |
| PNG export blob | ✅ 1080 × 1440, ~600 KB |
| Photo Studio: 2400 × 1800 test image | ✅ load 184 ms, full-res export 69 ms |
| Photo Studio → "Use in an invitation" | ✅ photo appears in preview with "Enhanced photo from Photo Studio" chip |
| Console errors during normal use | ✅ none (only the deliberate simulated-crash test errors) |
| V5 file unchanged | ✅ checksum identical |

**Not yet validated:** real iPhone Safari and Android Chrome devices; Firefox; actual file downloads to disk (blob creation verified, the download click itself was not exercised to avoid writing into Downloads); share sheet on a phone; Photo Studio on real portraits (tests used a synthetic image); HEIC files on non-Safari browsers; print output of the PDF.

### Known issues / limitations
- Regional strings need native-speaker review (D-009).
- Google Fonts need network; offline, invitations fall back to Georgia / system Indic fonts.
- PDF embeds a raster JPEG (fine for home printing; print shops may want vector + embedded fonts → Phase 2).
- Photo is centre-cropped into the circle with an upward bias; no manual reposition yet.
- Very large images on older phones may hit canvas memory limits (capped at 3600 px).
- The public page links to the workspace by relative filename, so both files must sit in the same folder.

### Next steps (await founder go-ahead)
1. Founder review of V6 (design, copy, template look).
2. Open both pages on a real iPhone and Android phone; record results here.
3. Native-speaker check of Telugu / Hindi / Tamil / Kannada strings.
4. Decide D-011 (production web stack) → start Phase 2 (invitation engine).
