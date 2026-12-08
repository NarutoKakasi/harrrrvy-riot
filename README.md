# Harrrrvy

**Your resume, roasted.** A no-build, no-signup resume roaster that scores your
resume against six recruiter rubrics, roasts the weak parts, and tells you the
exact fixes — then exports the result as a poster or a PDF.

<p align="center">
  <img src="docs/preview.jpg" width="420" alt="Harrrrvy landing page: 'Your resume has already been rejected.'" />
</p>

**Live:** <https://harrrrvy.vercel.app/>

## Features

- **Two modes.** *Quick roast* gives a score, a verdict and three fixes in a few
  seconds. *Full dossier* adds a codename, first-glance read, interview verdict,
  a long roast, strengths, weaknesses and fixes.
- **Deterministic scoring.** Temperature `0`, explicit rubric anchors and
  `thinking_level: "minimal"`, so the same resume lands on a stable score.
- **PDF or paste.** Text-based PDFs are parsed **in the browser**; the file
  never leaves your machine. Only the extracted text is posted to the API.
- **Exportable results.** Download a 1080×1350 poster (PNG) or a multi-page A4
  dossier (PDF) with a clickable link back to the site.
- **One-tap share.** Send the generated poster with a score message and site
  link via the browser's native share sheet; falls back to clipboard plus a
  poster download. The payload never includes resume text.
- **Nothing stored.** No accounts, no database, no resume logging. The API key
  stays server-side.
- **Zero build step.** Static HTML/CSS/JS plus one serverless function. No
  framework, no bundler, no `node_modules`.

## How it works

1. `index.html` is served from the repo root — plain static files.
2. `js/demo.js` extracts text from a PDF with **pdf.js** in a worker, enforcing
   a 10 MB / 20-page ceiling. Scanned PDFs are rejected with a "paste the text"
   hint (no OCR).
3. The resume text and mode are posted to `/api/analyze` as JSON.
4. `api/analyze.js` validates the request, applies rate limits, and calls
   **Google Gemini** through the Interactions API with `store: false` and a
   structured-output schema.
5. The function normalises the reply into
   `{ score, dimensions, verdict, fixes, dossier }` and returns it. Nothing is
   persisted.
6. `js/demo.js` renders the result and caches it in `localStorage` for 30 days;
   `js/download.js` builds the PNG poster and the PDF dossier client-side.

## Tech stack

| Layer | Choice |
| --- | --- |
| Front end | Plain HTML, CSS and ES modules — no framework |
| PDF parsing | [pdf.js](https://mozilla.github.io/pdf.js/) 6.5.438 (vendored) |
| PDF export | [jsPDF](https://github.com/parallax/jsPDF) 4.2.1 (vendored) |
| AI | Google Gemini via the Interactions API |
| Hosting | Vercel — static assets + one Node serverless function |
| Tests | Node's built-in test runner (`node --test`) |

Vendored libraries live in `vendor/` and are served from the same origin, so the
site makes **no third-party script requests**. Version and licence details are
in [`vendor/README.md`](vendor/README.md).

## Project structure

```text
.
├── api/analyze.js          # POST /api/analyze — validation, Gemini call, shaping
├── lib/security.js         # client IP, origin allowlist, JSON check, rate limits
├── js/
│   ├── demo.js             # PDF extraction, API call, cache, result rendering
│   ├── download.js         # poster PNG + dossier PDF export
│   ├── share.js            # native poster share with link fallback
│   └── fx.js               # particles, cursor field, scroll effects
├── css/
│   ├── base.css            # tokens, theme, nav, buttons
│   ├── riot.css            # hero, receipt card, glitch animations
│   ├── riot-sections.css   # rubric, machine, stats, manifesto, CTA, footer
│   └── breaks.css          # receipt-printer reveal
├── vendor/
│   ├── pdfjs/              # pdf.js 6.5.438 (main + worker)
│   └── jspdf/              # jsPDF 4.2.1
├── test/security.test.js   # API and rate-limit tests
├── index.html              # landing page and roast machine
├── privacy.html
├── terms.html
├── robots.txt
├── sitemap.xml
├── vercel.json             # function timeout + security headers
├── docs/preview.jpg        # README screenshot
└── .env.example            # environment template
```

## Run locally

The static pages open on their own, but roasting needs the serverless function.
Vercel CLI runs both:

```sh
npx vercel dev
```

Create `.env.local` first:

```sh
cp .env.example .env.local   # then fill in GEMINI_API_KEY
```

Get a key from [Google AI Studio](https://aistudio.google.com/apikey).

## Configuration

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | **yes** | — | Gemini API key. Server-side only. |
| `GEMINI_MODEL` | no | fallback chain | Force one model instead of trying the list below. |
| `DAILY_ROAST_CAP` | no | `1000` | Global roasts per UTC day. `0` disables it. |
| `ALLOWED_ORIGINS` | no | — | Comma-separated extra browser origins allowed to call the API. |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | no | — | Vercel KV for durable rate-limit counters. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | no | — | Upstash Redis alternative to Vercel KV. |

**Model fallback chain** (most reliable first): `gemini-3.5-flash-lite` →
`gemini-flash-lite-latest` → `gemini-3.1-flash-lite` → `gemini-3-flash-preview`
→ `gemini-3.6-flash`. The 3.8 and 4.x models are stronger but often return
`503`/`404` on the Interactions API, so they are not defaults.

Same-host origins (production, preview deployments and `localhost`) are always
allowed. A foreign `Origin` header is rejected with `403`.

## API

```http
POST /api/analyze
Content-Type: application/json

{ "resume": "…resume text…", "mode": "quick" }
```

`mode` is `"quick"` (default) or `"full"`.

```json
{
  "score": 42,
  "dimensions": {
    "impact": 35,
    "technical": 15,
    "projects": 10,
    "ats": 25,
    "readability": 40,
    "originality": 20
  },
  "verdict": "Your resume reads like a job description wrote it about itself.",
  "fixes": ["Lead with outcomes, not duties", "…", "…"],
  "dossier": null
}
```

In `full` mode, `dossier` is an object with `title`, `firstGlance`, `interview`
(boolean), `interviewReason`, `roast`, `strengths`, `weaknesses` and `fixes`.

### Responses

| Status | `error` | Meaning |
| --- | --- | --- |
| `200` | — | Roast returned. |
| `204` | — | `OPTIONS` preflight succeeded. |
| `400` | `bad_body` | The request body could not be read. |
| `400` | `too_short` | Resume is under 40 characters. |
| `403` | `forbidden_origin` | `Origin` is not on the allowlist. |
| `405` | `method_not_allowed` | Anything other than `POST`/`OPTIONS`. |
| `415` | `unsupported_media_type` | Missing or non-JSON `Content-Type`. |
| `429` | `rate_limited` | Per-IP limit hit. `Retry-After` is set. |
| `429` | `daily_limit` | Global daily cap hit. `Retry-After` is set. |
| `502` | `upstream_auth` | Gemini rejected the API key. |
| `502` | `upstream_error` | Gemini failed or returned an unusable reply. |
| `503` | `missing_key` | `GEMINI_API_KEY` is not configured. |
| `504` | `timeout` | The roast exceeded the function budget. |

Error bodies are always `{ "error": "code", "message": "human-readable text" }`.
Internal details such as the model name are never returned.

## Limits

| Limit | Value |
| --- | --- |
| Resume length | 40 – 15,000 characters |
| Request body | 200,000 characters (server safety net) |
| PDF size | 10 MB |
| PDF pages parsed | 20 |
| Roasts per IP | 15 per 10 minutes |
| Global roasts | 1,000 per day (configurable) |
| Client cache | 30 days in `localStorage` (`hrv:roast:v1:`) |

## Security

- **Strict CSP** in `vercel.json`: `script-src 'self'` (no CDN, no inline
  scripts), `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'none'`.
- **Hardening headers:** `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
  a restrictive `Permissions-Policy`, COOP/CORP and HSTS.
- **Origin allowlist + JSON-only bodies** block the usual `no-cors` CSRF tricks.
- **Rate limiting** is keyed on a SHA-256 hash of the client IP, never the raw
  address. With KV/Upstash configured the counters are global; without it the
  limiter falls back to per-instance memory.
- **Edge protection:** a Vercel Firewall rule limits `POST /api/analyze` to 10
  requests per minute per IP before the function runs.
- **No secrets in the client.** `GEMINI_API_KEY` exists only as a Vercel
  environment variable.
- **Vendored dependencies** remove the third-party script supply chain.

## Tests

```sh
node --test test
```

Requires Node 20+. The suite covers origin and content-type rejection, rate
limiting, the daily cap, method handling, missing keys, response normalisation
(including not leaking the model name), and the KV limiter with its
memory fallback.

## Deploy on Vercel

1. Push this folder to GitHub.
2. **Add New → Project** and import the repo.
3. Framework preset **Other**, no build command, output directory `.`.
   Vercel auto-detects `api/` as serverless functions.
4. Add `GEMINI_API_KEY` under **Settings → Environment Variables**
   (Production, and Preview if you want preview deploys to work).
5. Redeploy so the function picks up the variable.
6. Optional but recommended:
   - Add Vercel KV or Upstash to make rate limiting global.
   - Set a spend cap on the Gemini key.

## Search and analytics

- **Vercel Web Analytics** is wired up via
  `<script defer src="/_vercel/insights/script.js">` on each page. It is
  first-party and cookieless, so it needs no CSP exceptions.
- `robots.txt` allows crawling and points at `/sitemap.xml`; `/api/` is
  disallowed.
- `sitemap.xml` lists the landing page and legal pages.
- **Google Search Console:** the property is verified with
  `googlee50aae9d1f7b2f4d.html` at the repo root (and a
  `google-site-verification` meta tag in `index.html`). Keep both — Google
  re-checks periodically and drops the property if they disappear.
- Pages declare canonical URLs pointing at `https://harrrrvy.vercel.app/`,
  because the deployment also answers on several `*.vercel.app` aliases.

## Privacy

Resume text is parsed locally, sent once to the API, forwarded to Gemini with
`store: false`, and never logged or persisted. The only client-side storage is
the 30-day roast cache. See [`privacy.html`](privacy.html) and
[`terms.html`](terms.html).

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| "The roast machine isn't configured yet" | `GEMINI_API_KEY` is missing for that environment. Add it and redeploy. |
| "Paste at least a few lines of your resume" | Resume is under 40 characters. |
| "Slow down. The machine needs a minute." | Per-IP rate limit. Wait, or raise `WINDOW_LIMIT` in `lib/security.js`. |
| "No readable text found - scanned PDF?" | Scanned/image PDF — no OCR. Paste the text instead. |
| `415 unsupported_media_type` from curl | Send `-H "Content-Type: application/json"`. |
| `403 forbidden_origin` from curl | Omit `Origin`, or test from the deployed host. |
| Roast repeats an old result | 30-day `localStorage` cache; clear `hrv:roast:*` or bump the cache prefix. |

## Notes

- The roast is blunt by design but never targets the person or a protected
  trait, and it never invents employers, numbers or skills.
- Scoring weights: impact 25, technical 20, projects 20, ATS 15, readability 10,
  originality 10.
- PDFs are parsed client-side with a page cap, and encrypted PDFs are rejected
  with a clear message.
- Respects `prefers-reduced-motion`.
- Tested at 390px, 768px and 1440px with no horizontal overflow.

## License

No open-source licence is included in this repository, so the default
"all rights reserved" applies. Add a `LICENSE` file if you want to permit reuse.
