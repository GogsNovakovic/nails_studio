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

## Rights
Record AI-generated images and video in `docs/image-credits.md` as "AI generated (tool, date)". Check each tool's terms for commercial / portfolio use on your plan.
