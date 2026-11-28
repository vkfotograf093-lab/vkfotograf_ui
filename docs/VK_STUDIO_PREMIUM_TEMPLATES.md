# VK Studio — Premium Animated Templates (proposal, 28 Nov 2026)

Status: **proposal for founder decision**. Nothing installed, nothing in Brainy Bites modified.

## 1. What we found (read-only checks)

### Brainy Bites Studio 2.0 (`<engine repo (old name)>`)
An **editing and finishing** engine for real footage, not a generator. Reusable parts:

| Capability | Where | Reuse for invitations |
|---|---|---|
| Remotion 4.0.538 compositions (React) | `motion/src/templates`, `scenes`, `worlds` | ✅ Ideal: a template = React composition + data props → MP4 |
| FFmpeg render + verification (H.264, AAC, frame/AV checks) | `src/video_editor` | ✅ Final encode, WhatsApp-safe MP4, QA |
| Loudness mastering (−14 LUFS, true-peak limiter), music ducking | `src/video_editor` | ✅ Music + voice mixing |
| Music/SFX library with per-file licence records | `assets/library`, `library init-license` | ✅ Premium music catalogue with proof of rights |
| Face tracking binary | `.cache/bin/facetrack` | ✅ Face-safe photo cropping |
| Local LLM director (Ollama `qwen3.5`, JSON schema) | `plan` command | ✅ Wording suggestions, scene ordering |
| Whisper transcription | ingest | Optional: couple's voice message → captions |

**Conclusion:** yes, we should reuse its *stack* (Remotion + FFmpeg + licence library + QA). Do **not** fork or edit the
repository now. CLAUDE.md requires the Phase 5 audit first. Build an `invite-render` worker that uses the same tools and
conventions. After the audit, extract shared modules into the common VK Studio Engine.

### Local AI on this Mac (M2 Max, 32 GB RAM, 101 GB free on <internal data disk>)
- **Installed:**
  - Ollama — `qwen3.5` (6.6 GB) and `llama3.2` (2 GB): text only.
  - Whisper — small.en and large-v3-turbo: speech to text.
  - FFmpeg 9 and Remotion.
- **Not installed:** any image or video generation model (no ComfyUI, FLUX, SDXL or Wan). We need these for the
  cinematic scene art that premium templates rely on (JoyInvite-style palaces, mandaps, skies).

## 2. Core idea — "build one template, personalise for everyone"

```text
PREMIUM TEMPLATE PACKAGE (made once by VK Studio)
 ├─ plates/      cinematic background scenes (video loops or stills + depth for 2.5D parallax)
 ├─ template.json  slots + timing + rules  (data, no code)
 │    text slots:  names, date, events[], venue, family, message  (+ per-language fonts)
 │    photo slots: shape/mask, face-safe crop, colour-match grade, optional
 │    scenes:      intro → couple → events (one per ceremony) → venue/map → RSVP/outro
 │    music:       default track id + allowed moods; beat markers for cuts
 │    variants:    palettes, 9:16 / 1:1 / 16:9, 15 s / 30 s / 60 s cuts
 └─ composition.tsx  Remotion component that reads the slots

PERSONALISATION (per customer, cheap)
 customer data + photos + music choice ──► render worker (Remotion + FFmpeg) ──► MP4 + live page + PNG/PDF
```

The expensive creative work (scene art, motion design, music) happens **once per template**. Each order is just a
data render: about 1–3 minutes of CPU for a 30–60 s 1080×1920 video on the M2 Max (to be benchmarked). This is how
the model scales and how premium templates make money.

## 3. Tiers

| Tier | What the customer gets | How it is made |
|---|---|---|
| **Free / Standard** (today's 33 designs) | Animated invite, live page, 8 s story video, PNG/PDF | In-browser canvas engine (instant, no server) |
| **Premium** (paid) | 30–60 s cinematic video with scenes per ceremony, photo slots, licensed music, guest-name versions, live page + RSVP collection | Template package + render worker |
| **Signature** (high-ticket) | Bespoke film with the couple's real photos or footage, shot or edited by VKFOTOGRAF | Brainy Bites finishing pipeline + human editor |

VKFOTOGRAF's photography and video team is the moat. Real, owned cinematic footage (venues, décor, florals,
temples, palaces) is more premium and legally cleaner than generic AI art. It can be mixed with AI plates.

## 4. Where cinematic scene art comes from (decision needed)

| Option | Quality | Cost / speed on M2 Max | Licence |
|---|---|---|---|
| A. VKFOTOGRAF original footage and photos | Highest, unique | Shoot time | Fully owned ✅ |
| B. Local still-image generation (ComfyUI + **FLUX.1-schnell**) + 2.5D parallax in Remotion | Very good | ~30–90 s per 1024 px image; ~25 GB install | Apache-2.0 ✅ (verify) |
| C. Local image-to-video (**Wan 2.x**) for short master loops | Good, slow | Many minutes per 5 s low-res clip; once per template only | Apache-2.0 ✅ (verify) |
| D. Cloud GPU for master plates | Best AI quality, fast | Paid, needs approval | Per provider |
| ✗ FLUX.1-dev, non-commercial checkpoints, scraped or stock-site art without licence | — | — | Not allowed (D-013) |

Recommendation: **A + B first.** Wan (C) only for a few hero loops after B is proven. Never generate per
customer. Plates are made once and reviewed by a person.

## 5. Photos (customer)
- Reuse Photo Studio's identity-safe colour finishing; never reshape faces.
- Face-safe auto-crop per slot shape (facetrack). The customer can drag to reposition.
- Optional background cut-out to place the couple inside a scene. This needs a segmentation model (licence
  review); until then, use framed photo slots (arch window, polaroid, frame) that need no cut-out.
- Photos stay private: stored per order, deleted on schedule, never used for training (MASTER_CONTEXT §11).

## 6. Music
- Premium catalogue = licensed tracks with licence records (reuse Brainy Bites' `library` system), mood tags
  (Shehnai, Nadaswaram, Sufi, Bollywood-style instrumental, Western romantic, Party), beat markers for cuts.
- Free tier keeps our original synthesised tracks (D-023). Customer uploads stay allowed with a rights notice.
- No commercial film songs unless licensed. Public "trending" film music is the main legal risk in this market.

## 7. "Trending"
- After launch: rank by real orders and completions, never invented counts.
- Before launch: curated seasonal collections (wedding season Nov–Feb, Sankranti/Pongal, Ugadi, Onam, Diwali, Eid,
  Christmas, Durga Puja). Each premium template is tagged with culture, occasion, season and language.

## 8. Fit with the planned React + Cloudflare build
- Remotion compositions are React. The same component can preview live in the browser (`@remotion/player`) and
  render MP4 on the worker. One template codebase for web and video.
- Cloudflare hosts the site, data and storage (Pages/Workers, D1, R2). Rendering runs on our render worker
  (MacBook now, cloud later), which pulls jobs. This matches ARCHITECTURE §1.
- **Licence check:** Remotion is free for individuals and small companies (currently up to 3 employees);
  larger companies need a company licence. Confirm VKFOTOGRAF's status before commercial use.

## 9. Proposed next steps (each needs a go-ahead)
1. **Premium template v0 in the HTML prototype.** One wedding template, multi-scene (intro → couple photo →
   each ceremony → venue → RSVP), 30 s, music, rendered in the browser. It uses one VKFOTOGRAF photo as the scene plate, so it
   needs no model install.
2. **Approve the local image stack** (ComfyUI + FLUX.1-schnell, ~25 GB on <internal data disk>) to produce master plates.
3. **Brainy Bites Phase 5 audit (read-only report)**, then extract the Remotion + FFmpeg finishing into the shared engine.
4. **Homepage and branding pass.** Make the site feel like an app (templates feed first, trending and culture
   rails, premium badges, mobile bottom navigation) rather than a marketing page. Also a VK Studio brand identity
   distinct from the VKFOTOGRAF camera mark.
