# Harrrrvy — Riot

**Live:** https://harrrrvy.vercel.app/ — the old
`harrrrvy-riot.vercel.app` address redirects here.

Standalone, no-build resume roaster in the neo-brutalist **Riot** direction.
Paste a resume or upload a text-based PDF, get a real AI score, a quick roast,
or a full dossier with a title, interview verdict, long roast, strengths,
weaknesses and fixes.

## How it works

- `index.html` is a static page served from the repo root.
- `js/demo.js` extracts text from a PDF in the browser (pdf.js) and posts the
  resume to `/api/analyze`.
- `api/analyze.js` is a Vercel serverless function. It calls Google Gemini with
  structured output and returns `{ score, dimensions, verdict, fixes, dossier }`.
  Quick roast returns `dossier: null`; full dossier returns the extended report.
- The API key lives only in Vercel as `GEMINI_API_KEY`. It is never sent to the
  browser.
- Requests use `store: false`, and the function does not log resume content.

## Local preview

Static files can be opened directly, but the roast needs the serverless
function. Use the Vercel CLI to run both together:

```sh
npx vercel dev
```

Then create `.env.local` (or set the variable in your shell) with:

```sh
GEMINI_API_KEY=your-key-here
```

Get a key from [Google AI Studio](https://aistudio.google.com/apikey).

Optional overrides:

```sh
GEMINI_MODEL=gemini-4-hydrogen
```

If unset, the function tries `gemini-3.5-flash-lite`, then
`gemini-flash-lite-latest`, then `gemini-3.1-flash-lite`, then
`gemini-3-flash-preview`, then `gemini-3.6-flash`.
The order is reliability-first and keeps the fallback scoring close to the
primary model. The 3.8 and 4.x models often return `503` or `404` on the
Interactions API, so they are not used as defaults.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Framework preset: **Other**. Build command: none. Output directory: `.`
   (repo root). Vercel auto-detects `api/` as serverless functions.
4. Add an environment variable:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** your Gemini API key
   - Environment: Production (and Preview if you want preview deploys to work)
5. Redeploy so the function picks up the variable.
6. Open the site and roast a resume. If the key is missing, the machine returns
   a clear "not configured" error instead of a fake score.

## Files

- `index.html` — the Riot landing page and roast machine
- `api/analyze.js` — Gemini serverless endpoint, validation and rate limiting
- `vercel.json` — gives the analyze function a 30-second timeout
- `.env.example` — local environment template (`GEMINI_API_KEY`)
- `css/base.css` — tokens, theme, nav, buttons, page chrome
- `css/riot.css` — Riot hero, receipt card, glitch animations, cursor field
- `css/riot-sections.css` — rubric, machine, stats, manifesto, CTA, footer
- `css/breaks.css` — receipt-printer reveal
- `js/fx.js` — particles, cursor-reactive halftone field, scroll FX, tilt, receipt reveal
- `js/demo.js` — PDF extraction and the interactive roast flow

## Notes

- PDFs must contain selectable text. Scanned/image-only PDFs are rejected with a
  hint to paste the text (no OCR).
- PDFs are read in the browser; only the extracted text is sent to the API.
- Limits: 15,000 characters per resume, 10 MB per PDF, and 8 roasts per IP per
  10 minutes (best effort on serverless).
- The roast is blunt by design but never targets the person or protected traits.
- Scoring runs at temperature `0` with explicit rubric anchors and
  `thinking_level: "minimal"` so the same resume lands on a stable score. A
  model fallback can still move it by a point or two.
- Roasting the exact same text again reuses the saved verdict in
  `localStorage` for 30 days, so repeat scores stay identical without another
  API call. Edit the resume or bump the cache prefix in `js/demo.js` to reset it.
- Respects `prefers-reduced-motion`.
- Tested at 390px, 768px and 1440px with no horizontal overflow.
