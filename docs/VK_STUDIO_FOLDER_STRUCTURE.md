# VK Studio — Folder Structure, Storage Decision and Migration Plan (proposal, 28 Nov 2026)

Status: **executed 28 Nov 2026 (founder-approved)**, with a safer variant: `assets/` and `projects/` kept their names (engine code and path-safety checks use them); renaming them is deferred to the engine audit. Final layout: `vk-studio/docs/STRUCTURE.md`.

## 1. What was checked (read-only)

| Item | Finding |
|---|---|
| `<internal data disk>` | Internal Apple SSD, APFS, 554 GB, **101 GB free (82 % used)** |
| `<VKStudio drive>` | External **SSD** over USB, **exFAT**, 1 TB, **822 GB free**, measured write ≈ **875 MB/s**. Already holds personal folders (Android, Drama, Learning, Shreyas). |
| SanDisk drive | Not connected at the time of checking |
| `<engine repo (old name)>` | Git branch `client-work branch` with **20 uncommitted modified files** (personal-brand client work in progress). 53 GB `projects/`, 7.3 GB `assets/`, 1 GB `motion/node_modules`, 234 MB `.venv` |
| Hard-coded paths | `.venv` (absolute path baked in), `brainy-bites-studio/compose.yaml` (Docker mount `<engine repo (old name)>:/engine:ro`), `tests/test_studio_security.py:108`, `docs/studio.md`, `brainy-bites-studio/README.md` |
| Licence flags in `assets/` | Third-party packs with unknown commercial terms: `library/AI ANIMAL REELS PACK 2025`, several LUT packs (`!Get the FULL pack here.url`, "BONUS"). These must not reach invitation templates until reviewed (D-013, D-014). |
| Naming note | `brainy-bites-studio/VKFOTOGRAF_Website_Master_Handoff.md` says to keep **VKFOTOGRAF** as the business name. The product is **VK Studio** (singular). Proposed folder: `vk-studio`, matching `vk-studio-web`, `vk-studio-engine` and `vk-studio-workspace`. |

## 2. Storage decision

| Data | Where | Why |
|---|---|---|
| Code, Git repos, Python venvs, `node_modules`, ComfyUI program files, active render scratch, projects being edited | **Internal SSD** `<internal data disk>` (APFS) | Needs symlinks, permissions and journaling, which exFAT lacks. Fastest. Safe if a cable is pulled. |
| **AI model weights** (FLUX, SDXL, Wan, depth, optional Ollama models) | **External SSD** `<VKStudio drive>/models` | Large, read-only, plain files suit exFAT. At ~0.9 GB/s a 12 GB model loads in about 15 s, once per session. **Generation speed is unaffected** because models run from the Mac's memory after loading. |
| Template master plates (heavy ProRes/PNG sequences), finished exports, production archives | External SSD `<VKStudio drive>/{template_masters,archive}` | Frees internal space; fast enough for reading masters back. |
| Approved assets, completed outputs, long-term archive | Google Drive (per brief) + external SSD copy | Off-site copy. Never a render scratch folder. |
| SanDisk drive (when connected) | If it is an SSD: backups of `library/` and `models/`. If it is a spinning HDD: cold archive only. | Will check type and speed when it is plugged in. |

Rules for the external SSD:
- Use a single top-level folder `VKStudio/`. Personal folders stay untouched.
- ComfyUI finds the models through `extra_model_paths.yaml`, so no symlinks are needed. Set `HF_HUB_DISABLE_SYMLINKS=1` for Hugging Face downloads.
- Plug the drive straight into the Mac (not a shared hub) during generation. Tools check that the drive is mounted and stop with a clear message if not.
- **Reformatting to APFS** would be better, but it would erase the personal files. **Not doing it.** It is an option only if you move those files off first.

## 3. Target structure

```text
<engine repo>/                      ← renamed from ai-video-editor (Git history kept)
├─ CLAUDE.md · README.md
├─ docs/                                      MASTER_CONTEXT, ARCHITECTURE, ROADMAP, PROGRESS, DECISIONS,
│                                             ASSET_LICENSING, audits/ (Brainy Bites audit lands here)
├─ src/video_editor/                          today's engine code — unchanged until the engine audit
│                                             (later becomes engine/ = VK Studio Engine)
├─ motion/                                    Remotion compositions (shared by every brand)
├─ apps/
│  └─ studio-pro/                             internal workspace app (today: brainy-bites-studio/)
├─ config/
│  ├─ brands/                                 brainy_bites · client_a · gyanz · reels · vkfotograf_invitations · photo_retouch
│  └─ styles/ frameworks/ templates.yaml fonts.yaml color_presets.yaml
│
├─ library/                                   ★ CENTRAL ASSET LIBRARY (media Git-ignored, registry in Git)
│  ├─ registry/                               assets.yaml + licences/<asset_id>.license.yaml
│  ├─ music/      original/ · licensed/
│  ├─ sfx/
│  ├─ fonts/
│  ├─ luts/       owned/ · licensed/
│  ├─ footage/    vkfotograf_originals/ · broll_licensed/
│  ├─ photos/     vkfotograf_originals/
│  ├─ illustrations/                          original + AI-generated (with provenance)
│  ├─ brand/      vkfotograf/ · brainy_bites/ · gyanz/ · client_a/
│  ├─ characters/ gyanz/                      approved references = identity source of truth
│  └─ quarantine/                             unreviewed third-party packs — never used commercially
│
├─ templates/                                 ★ ANIMATED TEMPLATES LIBRARY (template factory output)
│  ├─ _schema/                                template.schema.json · story.schema.json
│  ├─ invitations/
│  │  ├─ standard/                            free designs (exported from the in-browser engine)
│  │  └─ premium/
│  │     └─ wedding-telugu-kalyanam/          one story template package
│  │        ├─ template.json                  id, version, status (draft|review|published), slots,
│  │        │                                 scenes, languages, music cue, rights
│  │        ├─ story.md                       brief, ritual sequence, cultural do/don't, reviewer
│  │        ├─ storyboard/  plates/  composition/  music/  previews/  qa/
│  ├─ brainy_bites/                           episode, explainer, end cards (today: templates/episode)
│  ├─ gyanz/
│  ├─ client_a/                                 editorial titles, CLEAR framework
│  ├─ reels/                                  caption styles, transitions, covers
│  └─ photo_styles/                           Photo Studio finishing presets
│
├─ productions/                               ★ WORK PER BRAND (was projects/, Git-ignored, isolated)
│  ├─ brainy_bites/   goosebumps/ · dogshowl/
│  ├─ gyanz/
│  ├─ client_a/         project_a/
│  ├─ reels/          reel_project/
│  ├─ invitations/    template-factory work in progress (never customer orders)
│  ├─ photo_retouch/
│  └─ commercial/<client>/
│
├─ ai/                                        local AI stack (small files only; weights on external SSD)
│  ├─ comfyui/                                program + venv (internal SSD)
│  ├─ workflows/                              ComfyUI JSON workflows in Git (plate_still, parallax_depth, wan_loop)
│  ├─ models.yaml                             registry: model, version, licence, location, checksum
│  └─ benchmarks/
├─ scripts/ · tools/ · tests/ · .studio/

<VKStudio drive>/                 external SSD (exFAT — large plain files only)
├─ models/          checkpoints · diffusion_models · text_encoders · vae · loras · depth · (ollama)
├─ template_masters/
├─ archive/         productions_finished · exports
└─ backups/

<website repo>/                  separate Git repo: customer website (React), V7 prototype + docs
```

`MASTER_CONTEXT.md` lives in both repos as identical copies, updated together. Each repo must stand alone on GitHub.

## 4. Safe migration steps (needs approval; nothing done yet)

0. **Owner action:** commit or stash the 20 uncommitted changes on `client-work branch`. Claude will not commit someone's work in progress without being asked.
1. **Baseline:**
   - Run the test suite and note the result.
   - Render one known draft (e.g. a goosebumps review).
   - Start the Studio dashboard.
   - Record checksums.
2. **Backup:** `git bundle` of the repo plus an rsync copy of config/, docs/, src/, motion/src and the 7.3 GB of assets on the external SSD. The 53 GB of projects stays where it is; it is renamed, not copied.
3. **Branch:** `restructure/vk-studio`.
4. **Rename** `<engine repo (old name)>` → `<engine repo>`. On the same disk this is instant.
   Leave a temporary compatibility link `ai-video-editor → vk-studio` so Docker and scripts keep working.
5. **Content moves** with compatibility links (no engine code changes yet):
   - `assets/` → `library/`, with links `assets → library`.
   - `projects/` → `productions/`, with links `projects → productions`.
   - `templates/episode` → `templates/brainy_bites/episode`.
   - Third-party packs → `library/quarantine/`.
6. **Recreate `.venv`** from `requirements-lock.txt` (its baked-in path breaks on rename). `node_modules` is not affected.
7. **Update the five path references** (compose.yaml, test, docs, README) and add the new empty folders and schemas.
8. **Re-run step 1's baseline** and compare tests, render, dashboard and checksums. Merge only if everything matches.
9. **Remove the compatibility links** after a week of normal use, together with the engine code updates in the audit phase.

**Rollback:** delete the branch, rename the folder back and restore the `.venv`. Media is never deleted at any step.

## 5. Models to install after approval (weights on external SSD)
ComfyUI (program, internal SSD) · FLUX.1-schnell compressed (Apache-2.0) · SDXL base (OpenRAIL++-M) ·
Depth Anything V2 **Small** (Apache-2.0) · later Wan 2.2 5B (Apache-2.0). About 40–50 GB on the external SSD and
about 6 GB on the internal SSD. Each model gets an entry in `ai/models.yaml` and `docs/ASSET_LICENSING.md`.
