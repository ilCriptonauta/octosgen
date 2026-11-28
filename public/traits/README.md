# Octos Generator - Trait Image Upload Guide

This directory is ready to host all PNG trait artwork for the Octos Generator.

## Folder Structure:
- `public/traits/background/` -> Background scene images (e.g., `pastel_sunrise.png`, `coral_lagoon.png`, etc.)
- `public/traits/back/` -> Back accessories, wings, tanks (e.g., `pastel_wings.png`, `aqua_tank.png`, `star_buddy.png`, etc.)
- `public/traits/body/` -> Octo body color & tentacle style (e.g., `coral_blush.png`, `lilac_dream.png`, etc.)
- `public/traits/accessories/` -> Necklaces, pendants, scarves (e.g., `pearl_necklace.png`, `golden_anchor.png`, etc.)
- `public/traits/eyeglasses/` -> Sunglasses, monocles, goggles (e.g., `star_sunglasses.png`, `retro_roundies.png`, etc.)
- `public/traits/head/` -> Crowns, hats, berets (e.g., `royal_ocean_crown.png`, `sailor_cap.png`, etc.)
- `public/traits/front/` -> Foreground bubbles, sparkles, jellyfish (e.g., `rising_bubbles.png`, `magic_sparkles.png`, etc.)

## Artwork Recommendations:
- **Format:** Transparent PNG (with alpha channel) for all traits except background.
- **Dimensions:** Square resolution (e.g., 1000x1000 px or 2000x2000 px). All layers should share identical dimensions and alignment for seamless stacking.
- **Automatic Fallback:** Until PNG files are placed into these folders, the application automatically displays dynamic vector SVG illustrations so the generator remains 100% interactive!
