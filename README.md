# Harrrrvy — Riot

Standalone, no-build static prototype of the Harrrrvy resume-roast landing page in the
neo-brutalist **Riot** direction.

## Local preview

Open `index.html` in a browser. No install, no build step, no dependencies beyond Google Fonts.

Optional local server (any static server works):

```sh
npx serve .
```

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Framework preset: **Other**. Build command: none. Output directory: `.` (repo root).
4. Deploy. Vercel serves `index.html` at `/`.

## Files

- `index.html` — the Riot landing page and roast machine
- `css/base.css` — tokens, theme, nav, buttons, page chrome
- `css/riot.css` — Riot hero, receipt card, glitch animations, cursor field
- `css/riot-sections.css` — rubric, machine, stats, manifesto, CTA, footer
- `css/breaks.css` — receipt-printer reveal
- `js/fx.js` — particles, cursor-reactive halftone field, scroll FX, tilt, receipt reveal
- `js/demo.js` — the interactive roast flow (simulated scoring)

## Notes

- The roast is simulated locally. Wire `js/demo.js` to the real AI endpoint before shipping.
- Respects `prefers-reduced-motion`.
- Tested at 390px, 768px and 1440px with no horizontal overflow.
