# Gopuram template plates: provenance

| File | What | Source | Licence |
|---|---|---|---|
| `s1_courtyard.jpg` | Temple courtyard at dusk, lamps | FLUX.1-schnell (Q8 GGUF), seed 101, 768x1344, 4 steps, upscaled RealESRGAN x4plus, resized to 1080x1890 | Generated output; FLUX.1-schnell is Apache-2.0, RealESRGAN BSD-3 |
| `s2_signboard.jpg` | Blank marigold-framed board in front of a gopuram | same pipeline, seed 202 | as above |
| `s3_golden.jpg` | Gopuram at golden hour | same pipeline, seed 303 | as above |
| `s4_mandap.jpg` | Wedding mandap with toran and lamp | same pipeline, seed 404 | as above |
| `s5_arch.jpg` | Carved stone arch with diyas | same pipeline, seed 505 | as above |
| `*_depth.png` | Depth maps for the camera motion (540x945, near = bright) | Depth-Anything-V2-Small (Apache-2.0) | as above |

- Generated locally by VKFOTOGRAF in ComfyUI. No people, no deities, no third-party artwork.
- Sanctums stay empty or the doors closed (rule: no AI-generated idols).
- Board text area on `s2_signboard.jpg`: x 0.20–0.78, y 0.37–0.61 of the image (used by the renderer).
