# VK Studio — V9 Plan: Regional Animated Invitations, Simpler Site, Domains (proposal, 28 Nov 2026)

Status: **decisions taken 28 Nov 2026 (§8). V9 prototype not built yet.**

## 1. What JoyInvite does for Telugu (checked in the browser)
- `?culture=andhra-telangana` lists **9 Telugu wedding templates**, all **Premium**, named after Telugu wedding
  moments (Pelli Pilupu, Muhurtham Moments, Kalyana Vaibhogam, Kanyadanam, Subhalekha…).
- Each preview is a **~48 s vertical video (9:16)** with music already baked in; the song name is not shown.
- The style that sells: a **3D-animated couple** (stylised characters) in regional attire, a decorated
  mandap/temple setting, and a **sacred opening** (Ganesha emblem + Sanskrit shloka), as printed Telugu cards do.
- Reel-style viewer: swipe, like, share, speed, download, "Use Template".
- **Not visible:** music licensing. Popular film songs need licences, so we cannot assume their music is cleared.

## 2. Regional music: what we can legally do

| Option | Example | Owned / safe? | Cost & effort | Verdict |
|---|---|---|---|---|
| **A. Commission original recordings** | Nadaswaram + dolu (Telugu/Tamil), shehnai (North), dhol (Punjabi), shehnai + dhak (Bengali), Gujarati wedding folk, Marathi mangal vadya; new recordings of **traditional, public-domain** wedding songs (each to be verified) | ✅ fully owned, reusable in every template and format | Studio musicians; quotes needed per track | **Core library.** This is our moat: "real regional wedding music". |
| B. Licensed stock library (Indian music) | Library tracks with sync + redistribution rights | ✅ if the licence allows use inside **customer-generated** videos (many stock licences forbid this) | Subscription or per track | Supplement only, after reading each licence |
| **C. Popular film songs** ("top Telugu wedding songs") | Hit film songs | ❌ needs a **sync licence** from the record label **and** the publisher, per song | Expensive, slow, label by label | Only via a future label deal. Never use without a licence. |
| **D. "Add your own song"** | Customer picks a song from their phone | Customer's responsibility; personal use; we don't distribute it as a product | Free | ✅ Offer it, with a clear notice; plays in their invite and video |
| E. AI-generated music | ACE-Step etc. | ⚠️ unclear copyright status; record provenance | Low | Fill gaps; label internally |

**Recommendation:** A as the default soundtrack of every regional template, plus D so families can add their favourite
film song themselves. Start with **6–8 commissioned tracks** (Telugu, Tamil, North Indian, Punjabi, Bengali, Gujarati,
Marathi, Christian/Muslim). Revisit C only when volume justifies a label agreement.

## 3. Regional animated story templates (premium)
- **First wave (~24):** 2–3 per culture. Order: **Telugu → Tamil → North Indian → Punjabi → Bengali → Gujarati →
  Marathi → Kannada → Malayalam → Christian → Muslim**. Each is a 40–50 s story: invocation → families → rituals (from the
  human-reviewed culture library) → couple → events and venue → RSVP. Regional music cue and script throughout.
- **Visual styles** (one per template, to be chosen):
  1. **Cinematic scenes**: FLUX/SDXL plates plus VKFOTOGRAF footage, the couple's own photo placed in. Available now.
  2. **3D-animated couple** (the JoyInvite look): needs consistent characters across scenes. This means a character pipeline
     (reference images, LoRA or reference adapters; licence review) and image-to-video (Wan) for motion. The Mac can make
     stills; smooth character animation needs the NVIDIA workstation. Feasible as Phase 6 work; worth a pilot.
  3. **Photo caricature of the actual couple**: a premium add-on later. Identity rules apply, with the couple's consent.
- **Sacred openings** (Ganesha, Om, Kalash, Cross, Crescent, Khanda): **commissioned human artwork**, reviewed by the
  community and optional per invite. **Never AI-generated deities** (unchanged rule).
- One template = one package (scenes, slots, music cue, rights). Customers only type names/dates/venue and add a photo.

## 4. Site structure: two separate products, fewer clicks
**Agreed:** invitations and photo editing are different jobs, so they get **separate pages and journeys**.

| Page | Purpose | Taps to finish |
|---|---|---|
| `/` | Two big doors: **Invitations**, **Photo Studio** (3D invite ring kept as the visual) | 1 |
| `/invitations` | Pick culture once (regional script chips; remembered), then a **reel feed** of animated templates with their music (swipe) | — |
| `/invitations/telugu` etc. | Culture landing pages (good for Google: "Telugu wedding invitation video") | — |
| `/invitations/t/<template>` | **One-screen form**: names, date, venue, photo. Ceremonies prefilled for the culture; music preselected | — |
| `/i/<code>` | Guest invite link (seal → story → schedule → RSVP) | — |
| `/photo-studio` | Upload → pick a look → before/after → download | 3 |

Invitation journey target: **culture → swipe → Use → fill one screen → Share on WhatsApp = 5 taps.**
Removed from the customer journey:
- Style/vibe tabs move into a "Change design" sheet.
- Events become a collapsible section in the form.
- Music is a single "Change music" row.
- "My designs" lives in a mobile bottom bar (Home · Invitations · Photo · My designs).

## 5. Domain plan: ChatGPT's table, validated

| Address | Use | Comment |
|---|---|---|
| `vkfotograf.com` | Customer site home | ✅ **Check first:** is this domain also meant for the VKFOTOGRAF photography portfolio? If so, keep the portfolio there and make Invitations / Photo Studio prominent entries, or use a dedicated product domain. |
| `vkfotograf.com/invitations` | Invitation Studio | ✅ Paths (not subdomains) are better for SEO and one login |
| `vkfotograf.com/photo-studio` | Photo Studio | ✅ |
| `studio.vkfotograf.com` | Internal workspace | ⚠️ Rename. "Studio" is the **customer** product name, so this would confuse staff and customers. Suggest `pro.` or `work.vkfotograf.com`, protected by **Cloudflare Access** plus app login (real authorisation, not a hidden link) |
| `api.vkfotograf.com` | Shared backend | ✅ Cloudflare Workers; only authorised app requests |
| GPU worker | Private | ✅ No inbound access; the worker **pulls** jobs from the queue over outbound HTTPS |
| **Add** `media.vkfotograf.com` | Template previews, music, published invite media (R2) | Needed for fast video/music delivery |
| **Add** short guest links | `vkfotograf.com/i/<code>` (or a short domain) | WhatsApp-friendly invite links |

Cloudflare mapping: Pages (website) · Workers (API) · R2 (media) · D1/Postgres (data) · Queues (render jobs) ·
Access (internal workspace). The site stays up when the Mac/GPU is off; renders show "in queue".

## 6. Proposed order
1. **V9 prototype (HTML):**
   - Separate Invitations and Photo pages.
   - Culture-first reel feed.
   - One-screen form.
   - Bottom navigation.
   - Simpler home with two doors.
2. **One premium Telugu story template pilot (cinematic style):** FLUX plates plus a placeholder regional track.
   Then commission the first real nadaswaram recording.
3. **Music:** get quotes from 2–3 musicians/studios for the first 6–8 regional tracks (owned, with written assignment of rights).
4. **3D-couple style pilot:** character consistency test on the Mac. Decide on the GPU purchase with the results.
5. **React + Cloudflare** with the domain plan above, after the V9 design is approved.

## 7. Decisions needed
1. Is `vkfotograf.com` the VK Studio customer site, or the photography portfolio (or both)?
2. Internal workspace subdomain: `pro.` or `work.`?
3. Approve commissioning original regional music (budget/quotes), and the "add your own song" option.
4. Visual style priority for premium templates: cinematic scenes first, or the 3D-animated couple pilot first?
5. Sacred openings: commission artwork for Ganesha and the other symbols (optional per invite)?

## 8. Founder decisions (28 Nov 2026)
| # | Decision |
|---|---|
| 1 | **`vkfotograf.com` = the VK Studio customer site** (Invitations + Photo Studio). The photography portfolio becomes a section (e.g. `/portfolio`). |
| 2 | Internal workspace at **`pro.vkfotograf.com`**, behind Cloudflare Access plus an app login. |
| 3 | First premium style: **cinematic scenes** (FLUX/SDXL + VKFOTOGRAF footage + the couple's photo). |
| 4 | ✅ **Add-your-own-song** approved: personal use, clear notice, we never supply film songs. |
| 5 | ✅ **Sacred artwork** approved: commission human-made openings (Ganesha, Om, Kalash, Cross, Crescent, Khanda), optional per invite, community-reviewed. |
| 6 | ✅ **3D-couple test** approved: small character-consistency test on the Mac, licence-checked tools only. |
| 7 | ⏸ **Music quotes not approved yet.** Templates keep our original synthesised tracks plus add-your-own-song until commissioned regional recordings are approved. |
