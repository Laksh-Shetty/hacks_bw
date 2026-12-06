# TSEC Hacks: Don't go to the village

One design for the whole project: a 1-bit Macintosh desktop (black, paper-white, dither dots) with **red only for danger**: the title, the creature's eyes, primary buttons, lit exits. One typeface everywhere: Pixelify Sans.

Two experiences in one React + Vite app:
1. **The website** (`Home.jsx`): hero window, a playable "note on the road" that explains the warning, steps, photographs (circular carousel), Get Info + warning windows.
2. **The village** (`Village.jsx`): a point-and-click adventure in the same style. Verbs, picture, compass exits, text window. Reached only through "Enter the village". Menu bar: File (Leave), Special (Sound, Scares). Arrow keys also move.

## Run
```bash
rm -rf node_modules package-lock.json   # if you had an older copy installed
npm install
npm run dev
```
Use Node 20 or 22 LTS.

## Edit content (search for TODO)
Everything is in `src/data.js`: dates and place (`EVENT`), registration link (`FORM`), rooms (`SC`), the road text and packing list (`ROAD`), `STEPS`, `STILLS`.

## About the pictures (the mobile glitch fix)
`public/img/mac-*.png` are Atkinson-dithered, two-colour PNGs with the paper colour baked in. The old version drew them with `mix-blend-mode` and pixel-exact scaling; phones flickered and showed moiré patterns. Now there is no blend mode and the browser smooths the scaling. To regenerate from the originals (`public/img/*.jpg`), run the dither with any Atkinson implementation at 640x363.

## Performance notes (low-end Android phones, e.g. Oppo A96 on Chrome)
- No per-frame work on touch screens (the eye-tracking loop is desktop-only and idle when the pointer is still).
- No `filter`, `mix-blend-mode`, `clip-path` masks or 3D transforms on moving layers; the doors are two plain boxes sliding with `translate3d`.
- Tiny repeating dot backgrounds are desktop-only (they shimmer at fractional pixel ratios like 2.75x).
- The jump-scare shake moves the village layer, never `<body>` (that makes fixed layers jump).
