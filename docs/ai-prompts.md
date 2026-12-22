# AI prompts: 3D hero video and images

> For Higgsfield or Dreamina. Best results: **generate the image first (prompt A), then animate it (prompt B2, image-to-video).**
> **Status:** the hero video is done (see `docs/Tech.md` §7). The final start frame used a blush-pink cap instead of rose gold.
> Export: 16:9 for desktop and 9:16 for mobile, 1080p, 6 s (5–8 s max), no audio. Generate 3–4 variants and keep the best, then run `pnpm video`.

## A. Start image (text-to-image)

```
A single elegant nail polish bottle in deep magenta, glossy glass with a soft blush-pink cap,
standing on a polished pink-and-white marble surface with fine rose veins. The brush is lifted
out of the bottle and rests diagonally across the top, one glossy drop of magenta polish about
to fall. Soft diffused studio light from the upper left, gentle reflections on the marble,
creamy blush background with a subtle gradient, lots of empty space on the right side for text.
Photorealistic 3D product render, high-end beauty campaign, shallow depth of field, 85mm lens,
minimal, luxurious, calm. No text, no logos, no hands, no people.
```

Negative prompt (if the tool supports it): `text, letters, logo, watermark, hands, fingers, people, clutter, harsh shadows, neon, cartoon`

## B. Animation, short version (image-to-video)

```
Slow, seamless cinematic loop. The camera orbits very slowly around the polish bottle, about 15 degrees,
then eases back. The single magenta drop forms at the tip of the brush, falls in slow motion and lands
on the marble, spreading into a small glossy circle. Soft light glints travel across the glass.
Tiny dust particles float in the light. Calm, elegant, luxurious beauty product commercial.
Static background, no cuts, no text, no hands. The last frame matches the first frame for a perfect loop.
```

Settings: camera "slow orbit" or "dolly", low to medium motion strength, 6 s.

## B2. Animation, detailed version (used for the final video)

```
6-second seamless looping product shot, photorealistic, premium beauty commercial.
Subject: the same magenta nail polish bottle with blush-pink cap on pink-and-white marble, brush resting across the top.

0-2s: almost still. The camera begins a very slow orbit to the left, soft light glints glide across the glass.
2-4s: a single glossy magenta drop slowly forms at the tip of the brush, stretches, and falls in slow motion.
4-5s: the drop lands on the marble and spreads into a small, perfectly round glossy pool with a gentle ripple.
5-6s: the camera eases back to its exact starting position, the light settles, calm stillness.

Camera: slow smooth orbit, max 15 degrees, no zoom, no shake, no cuts.
Lighting: soft diffused studio light from upper left, subtle rim light on the glass, creamy blush background.
Motion: slow, elegant, weighty liquid physics, tiny dust particles drifting in the light.
Keep the empty space on the right side of the frame clear for text.
The final frame must match the first frame for a seamless loop.
No text, no logos, no hands, no people, no extra bottles, no colour changes.
```

Mobile version: append to prompt A `Vertical 9:16 composition, bottle in the lower half of the frame, empty blush space in the upper half for text.`

## C. Alternative: abstract loop (if the bottle does not look right)

```
Abstract 3D close-up of liquid magenta nail polish and pearly blush polish slowly swirling together
on a pink marble surface, glossy, viscous, silky folds, soft studio light, macro lens, shallow depth
of field. Slow hypnotic motion, seamless loop, luxurious beauty commercial, no text, no objects.
```

## D. Extra images for sections (as needed)

**Marble texture (background):**
```
Seamless tileable texture of white Calacatta marble with delicate dusty-rose veins, soft and subtle,
low contrast, flat even lighting, top-down, high resolution. No objects.
```

**"The studio" atmosphere:**
```
Interior of a small, calm, modern nail salon at soft daylight, a single manicure station with a white
marble tabletop, folded warm towel, a hand cream jar and three nail polish bottles in blush and magenta tones,
a small vase with dried pink flowers, blush walls, shallow depth of field, editorial photography. No people, no text.
```

**Lashes (Lashes category):**
```
Extreme macro close-up of a closed eye with soft, natural-looking volume eyelash extensions, clean skin,
soft blush light, calm and elegant, editorial beauty photography, shallow depth of field. No makeup glitter, no text.
```

## E. Gallery and studio plate (T3.1, Goran, PRD §10, 21 Dec, W1, W4 to W6): superseded, not used

> **Superseded by stock photos (Goran, 21 Dec 2026, PRD §10, Z1, replacing W1, W4 and W5).** G1, G3, G4, G5, G8 and the studio plate are free Pexels photos (`docs/image-credits.md`, brief §5.7 and §6), so none of the prompts below was run and nothing in this site is credited "AI generated: ChatGPT" for these slots. The text stays for the record only; do not generate from it.

G2, G6 and G7 are Pexels photos (`docs/image-credits.md`). The five AI gallery slots share one base prompt so they look like one set. Build each prompt as: **slot line, then the shared base, then the ratio line.** Captions and alt text are in `docs/design-brief.md` §5.7; the image must show exactly what they say.

**Shared base (every gallery slot):**
```
Close-up beauty photograph of a woman's hands only, no face, no arms above the wrist. Natural skin with
fine texture and knuckle creases, five fingers on each hand, relaxed realistic joints, every nail sitting
straight on its nail bed. Nails pin-sharp, background soft. Plain warm blush-pink backdrop (matte paper or
soft linen), soft diffused daylight from the upper left, gentle shadow, 100 mm macro lens, shallow depth of
field, editorial nail portfolio photo, true-to-life colour. No text, no logos, no brand names, no rings or
bracelets, no props, no watermark.
```

**Ratio lines:**
- 3:2 slots (G3, G4): `Landscape 3:2 composition. Keep every nail inside the central half of the frame width, so a 4:5 crop from the centre still shows all of them.`
- 4:5 slots (G1, G5, G8): `Portrait 4:5 composition, the hand filling about two thirds of the frame.`

**Negative prompt** (if the tool supports it):
`extra fingers, missing fingers, fused fingers, twisted or broken joints, distorted nails, nails off the nail bed, uneven nail lengths, text, letters, logo, watermark, face, jewellery, glitter background, neon lighting, plastic skin, CGI look, oversaturated`

**Slot lines:**
- **G1** (4:5), Teal cat-eye, almond: `One relaxed hand, fingers gently curved towards the camera, medium-length almond nails in deep teal cat-eye gel polish: a narrow, bright band of shimmering light runs down the middle of each nail over a dark glossy teal. All five nails the same.`
- **G3** (3:2), Black and white French, almond: `One hand, fingers slightly fanned, medium almond nails on a sheer nude-pink base with crisp white French tips, and one or two very fine black hand-painted lines following the smile line on each nail. Minimal and graphic.`
- **G4** (3:2), Neon V French, coffin: `One hand, fingers slightly fanned, long coffin-shaped nails on a sheer nude base with deep V-shaped French tips, each tip a different neon: hot pink, lime green, bright yellow and orange. High gloss.`
- **G5** (4:5), Lilac and sky French with 3D flowers, square: `One hand, fingers together, short to medium square nails on a sheer nude base with French tips alternating soft lilac and pale sky blue. Two of the nails carry a small raised 3D gel flower in pastel pink and white, five petals with a tiny centre. High gloss.`
- **G8** (4:5), Magenta gloss, almond, nails only (W6): `One relaxed hand, fingers gently curved, medium almond nails in a glossy deep magenta polish (a berry magenta, between raspberry and plum), with a soft highlight running down each nail. All five nails the same.`

**The studio plate (W4):** §D "The studio" verbatim, then this add-on:
```
Close crop on the tabletop, eye level, the objects grouped in the middle band of the frame so both a 4:5
and a 3:2 crop keep them. The three polish bottles have square glass bodies and plain blush-pink caps, no
labels, like the bottle in the hero. Portrait 4:5. Leave out the vase, so the picture matches the alt text.
```
The studio plate does not use the shared gallery base.

**How to generate**
- Tool: ChatGPT (W5). Generate 3 to 4 variants per slot and keep the best one.
- Reject any variant with a wrong finger count, a bent or doubled joint, a nail off its nail bed, uneven nail lengths, text, a logo, or a look that differs from the caption and alt text (brief §5.7, §6). For the studio plate, also reject labels on the bottles or a vase.
- Export at least 1920 px on the long side. If the tool's largest size is smaller, export the largest it offers and tell FE, so `pnpm images` stops at that width instead of upscaling. If the tool has no 4:5 option, use portrait 2:3 with the hand centred; the 4:5 crop is made in the FE half of T3.1.
- Save as PNG, named by slot, in `assets-src/images/` (gitignored): `g1.png`, `g3.png`, `g4.png`, `g5.png`, `g8.png`, `studio.png`. Note the date; design-lead adds the `docs/image-credits.md` rows ("AI generated: ChatGPT", date, prompt reference "ai-prompts.md §E") once the files exist.

## Rights
Record AI-generated images and video in `docs/image-credits.md` as "AI generated (tool, date)". Check each tool's terms for commercial / portfolio use on your plan.
