# VK Studio — Decision Log

Format: ID · date · status (Accepted / Proposed / Superseded) · decision · why.
Never delete entries; supersede them.

| ID | Date | Status | Decision | Why |
|---|---|---|---|---|
| D-001 | 2026-11-28 | Accepted | V5 wireframe is the approved visual baseline; V6 refines it, no redesign. | Founder approval of V5. |
| D-002 | 2026-11-28 | Accepted | Public portal shows only two products: invitations and photo editing. | Customer simplicity. |
| D-003 | 2026-11-28 | Accepted | Internal tools are protected by backend authorisation; the public "Studio access" link is cosmetic. | Hidden links are not security. |
| D-004 | 2026-11-28 | Accepted | Brainy Bites Studio 2.0 is not modified until a Phase 5 audit. | Protect working investment. |
| D-005 | 2026-11-28 | Accepted | Theme = tiny boot script in `<head>` + self-contained control script + native radio inputs + CSS `:has()` no-JS fallback. Storage key `vk-studio-theme`, shared by both pages; default follows OS setting. | Earlier prototypes broke on mobile; this isolates theme from app code. Verified in V6 tests. |
| D-006 | 2026-11-28 | Accepted | Invitation templates are JSON data + a small set of reusable canvas layouts; one renderer for thumbnails, preview and exports. | Add designs without engine changes; WYSIWYG exports. |
| D-007 | 2026-11-28 | Accepted | Prototype PDF = dependency-free writer embedding a JPEG page (5 × 6.67 in, full bleed). | No third-party code; real PDF. Print-grade vector PDF deferred to Phase 2. |
| D-008 | 2026-11-28 | Accepted | Photo Studio prototype offers only labelled colour/tone finishes processed locally; AI finishes listed as "Planned". | Honesty requirement; identity preserved by construction (no geometry ops). |
| D-009 | 2026-11-28 | Accepted | Regional language support = Noto Serif fonts (Telugu, Devanagari, Tamil, Kannada) + translated heading/message + localised dates. UI stays English for now. | Real multilingual output now; full UI localisation in Phase 2. Strings need native review. |
| D-010 | 2026-11-28 | Accepted | Prototype pages are built from `prototype/src/*.src.html` by `tools/build_prototype.py`, which inlines the logo. Output files are standalone. | Single-file deliverables without a hand-pasted 35 KB base64 blob in the source. |
| D-011 | 2026-11-28 | Proposed | Production web stack to be chosen at start of Phase 2 (framework, hosting, auth/DB provider, queue). | Needs cost/ops discussion; not required for prototype. |
| D-012 | 2026-11-28 | Proposed | Engine = modules + provider adapters + per-genre workflow configs; StorageProvider with AssetIds. | See ARCHITECTURE §2–3. Confirm after Brainy Bites audit. |
| D-013 | 2026-11-28 | Accepted | No AGPL / non-commercial-licensed code or model weights in the commercial platform without licence review and founder approval. | Commercial use. |
| D-014 | 2026-11-28 | Accepted | No purchased third-party template kits (e.g. reseller Canva/After Effects/caricature packs) in the product. All invitation designs come from our own engine; premium illustration is commissioned with full rights assigned to VKFOTOGRAF. | Licences of such kits do not cover redistribution inside our platform; originality is our differentiator. |
| D-015 | 2026-11-28 | Accepted | V6 invitation look superseded by V7 after founder feedback; V5/V6 design language kept only for site chrome (wordmark, theme switch, tokens). | Founder: "looks like old model". |
| D-016 | 2026-11-28 | Accepted | Positioning "one design, every format": live invite page + 9:16 video + PNG/PDF from the same renderer. | Beats Ecovite's link-only offer; matches WhatsApp-video trend. |
| D-017 | 2026-11-28 | Accepted | Invitation engine = animated canvas renderers per vibe (collection) + palettes as data; frame function `R[vibe](ctx, W, H, template, data, t)`. | Same code for thumbnails, live preview, guest page, PNG, PDF and video. |
| D-018 | 2026-11-28 | Accepted | Video export recorded in-browser with MediaRecorder (MP4 preferred, WebM fallback); server-side render planned for guaranteed MP4. | No server needed for prototype; WhatsApp compatibility needs MP4. |
| D-019 | 2026-11-28 | Proposed | Price per event (all formats) instead of per template. | Differentiates from Ecovite; to validate with customers. |
| D-020 | 2026-11-28 | Accepted | Background "music" in prototype is a synthesized original chime (Web Audio); real music only with licensed tracks. | Avoids copyright issues. |
| D-021 | 2026-11-28 | Accepted | Design filters are Occasion / Culture / Language dropdowns plus vibe chips (wrap on desktop, scroll on phones). | Founder request; chip row could not be scrolled with a mouse. |
| D-022 | 2026-11-28 | Accepted | Culture is data: ceremonies, default language, sample names, host and city per culture; palettes/collections carry `cult` tags for ranking. | Region-wise experience like JoyInvite without per-region code. |
| D-023 | 2026-11-28 | Accepted | Prototype music = original compositions synthesised with Web Audio + user upload. No third-party or competitor audio. Licensed studio recordings to be sourced before launch. | Copyright safety; still gives every design a soundtrack. |
| D-024 | 2026-11-28 | Accepted | React + Cloudflare migration starts only after the founder signs off the HTML prototype. | Founder instruction. |
| D-025 | 2026-11-28 | Proposed | Two template tiers: Free/Standard (in-browser canvas engine) and Premium (template package: master scene plates + data slots, rendered per order by a Remotion + FFmpeg worker), plus a bespoke Signature tier. | Founder wants paid premium templates; "build one template, personalise for all". See PREMIUM_TEMPLATES.md. |
| D-026 | 2026-11-28 | Proposed | Reuse Brainy Bites' stack (Remotion, FFmpeg finishing/QA, licensed music library, facetrack) for premium rendering, without modifying that repository before the Phase 5 audit. | Read-only survey showed it is an editing/finishing engine with the right building blocks but no generative models. |
| D-027 | 2026-11-28 | Proposed | Master scene art from VKFOTOGRAF original footage/photos first, plus local FLUX.1-schnell (Apache-2.0) stills with 2.5D parallax; never generate per customer. | Ownership, cost and quality; M2 Max is too slow for per-order video generation. |
| D-028 | 2026-11-28 | Accepted | VKFOTOGRAF external NVMe SSD is dedicated to VK Studio, formatted APFS; holds AI models, ComfyUI, template masters, archives and backups. SanDisk drive stays a personal archive. | Founder decision; APFS supports venvs/symlinks; ~1 GB/s; no effect on inference speed. |
| D-029 | 2026-11-28 | Accepted | Engine repo renamed `ai-video-editor` → `vk-studio` (compatibility link kept). `assets/` = central asset library, `projects/` = productions, `templates/` = animated templates library, `ai/` = model register and workflows. | Founder request; `assets/`/`projects/` names kept until the engine audit because code and security checks use them. |
| D-030 | 2026-11-28 | Accepted | Ollama and Hugging Face model stores live on the drive, linked from their default locations. | Frees Mac space with no configuration changes in tools. |
| D-031 | 2026-11-28 | Accepted | Premium invitations are pre-made animated story templates per region/tradition; no per-customer video generation. | Founder direction. |
| D-032 | 2026-11-28 | Accepted | vk-studio lives on the VKFOTOGRAF drive, with shortcuts at the old internal paths. | Founder request; verified copy and tests. |
| D-033 | 2026-11-28 | Accepted | ComfyUI is the internal image engine (template plates + Photo Studio processing), local-only, never exposed publicly. | GPL tool used as an internal service; no login, so never internet-facing. |
| D-034 | 2026-11-28 | Accepted | Background removal uses our own ComfyUI node restricted to BiRefNet (MIT). Third-party nodes that also offer RMBG-2.0 (non-commercial) are not used. | Prevents accidental non-commercial model use. |
| D-035 | 2026-11-28 | Accepted | LLMs never author ritual sequences; they format and draft wording from the human-reviewed culture library. | Qwen test produced incorrect Telugu ritual details. |
| D-036 | 2026-11-28 | Accepted | Homepage = simple app-style page with a 3D carousel of real designs (Three.js, MIT) instead of marketing sections. | Founder: too much like a marketing site; wants a simple, 3D, attractive experience. Carries to React as react-three-fiber. |
| D-037 | 2026-11-28 | Accepted | Website project lives at `<VKStudio drive>/vkfotograf_ui`, pushed to github.com/vkfotograf093-lab/vkfotograf_ui (private). | Founder decision; replaces the temporary session folder. |
