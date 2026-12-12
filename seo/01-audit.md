# Phase 1 — SEO Audit: harrrrvy.vercel.app

Date: 2026-12-12
Method: free tools only — local Node crawler, Lighthouse CLI, HTTP/header checks, public competitor pages/sitemaps.
No paid tool was used. No estimated search volume is claimed; none is available from free sources.

## 1. Access and data availability

| Source | Status | Notes |
| --- | --- | --- |
| Repo / filesystem | Available | `harrrrvy-riot`; writes allowed only under `seo/` |
| Vercel CLI | Authenticated (`narutokakasi`, team `redclouds`) | Inspection only; no push/deploy without approval |
| Production site | Available | `https://harrrrvy.vercel.app` |
| Google Search Console | Verification file deployed; **no CSV exports yet** | `/seo/data/` is empty of GSC data |
| GA4 | Not found | No measurement ID in repo; Vercel Web Analytics is active but no tool-usage event is defined |
| Bing Webmaster | Not connected | — |
| Paid tools | None used | Per $0 rule |

## 2. Crawl inventory

Script: `seo/scripts/crawl.js` → raw data `seo/data/crawl.json`, table `seo/data/crawl-pages.md`.

| URL | Status | Title (chars) | Meta description (chars) | H1 | Words | Internal links | Canonical |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 200 | `Harrrrvy — Roast your resume` (28) | 120 | Your resume has already been rejected. | 540 | 7 | self |
| `/privacy.html` | 200 | `Harrrrvy — Privacy Policy` (25) | **0 (missing)** | Privacy Policy | 633 | 1 | self |
| `/terms.html` | 200 | `Harrrrvy — Terms of Service` (27) | **0 (missing)** | Terms of Service | 545 | 2 | self |

Additional public URLs found by HTTP probe (not in sitemap): `/googlee50aae9d1f7b2f4d.html` (GSC verification, 200), `/lib/security.js` (200), `/vendor/pdfjs/pdf.min.mjs` (200), `/js/share.js` (200), `/api/analyze` (405 on GET). `/favicon.ico` is 404 but the page uses an inline SVG data-URI icon, so this is cosmetic.

**Sitemap contains only 3 URLs.** There is no blog, no role-specific landing page, and no tool-only landing page.

## 3. Technical checks

### Lighthouse CLI (mobile emulation, lab data — not field Core Web Vitals)

Raw report: `seo/data/lighthouse.json`.

| Category | Score |
| --- | --- |
| Performance | **94** |
| Accessibility | 96 |
| Best Practices | 100 |
| SEO | 100 |

Lab metrics: FCP **2.5 s**, LCP **2.5 s**, CLS **0**, TBT **0 ms**, Speed Index **2.6 s**.
These are simulated lab values; field CWV can only come from GSC/GA4 exports, which are not available yet.

### Accessibility failures Lighthouse found

1. **Color contrast** — 5 elements below 4.5:1:
   - `.sticker.pink` (white on `#ff2e88`, ratio 3.5)
   - `.stamp-badge` (`#ff2e88` on `#fff3df`, ratio 3.19)
   - `.final .micro` (`#4d182d` on `#ff2e88`, ratio 4.04)
   - footer privacy/terms links (`#6f5e52` on `#12100e`, ratio 3.07)
2. **Label/name mismatch** — logo link has `aria-label="Harrrrvy home"` but visible text is "Harrrrvy" + emoji; accessible name does not contain the visible text.

### Indexability and metadata

- `robots.txt`: `Allow: /`, `Disallow: /api/`, sitemap declared — correct.
- `sitemap.xml`: valid XML, 3 URLs, `application/xml`.
- Canonical tags: present and self-referencing on all 3 pages — correct. This matters because the project answers on four `*.vercel.app` aliases.
- Security headers: CSP `script-src 'self'`, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, HSTS — intact and not blocking crawlers (Googlebot fetch returned 200 in an earlier check).
- **No Open Graph or Twitter Card tags** on any page (0 found). Social/shared links will render without a controlled preview.
- **No `application/ld+json` schema** on any page — no `Organization`, `WebApplication`/`SoftwareApplication`, `FAQPage`, or `BreadcrumbList`.
- **No meta descriptions on `privacy.html` or `terms.html`** — Google may generate its own snippet.
- Internal link graph: homepage links only to CSS files, privacy and terms. No links between content pages beyond nav anchors. Every page is effectively an orphan.
- No broken internal links were found among the 7 discovered links.
- Content uniqueness: the 3 pages have distinct H1s and body copy; no duplicate-content issue detected in this small set.

## 4. Competitor scan

_To be filled from the free-source competitor research (public sitemaps, titles, H1s, free tools). No paid tool, no invented numbers._

## 5. Prioritized issues

Ranked by impact on the primary goal (organic visitors who complete a free roast), then by effort.

| # | Issue | Impact | Effort | Why it matters / action |
| --- | --- | --- | --- | --- |
| 1 | Only 3 indexable pages; no keyword-targeting pages | **High** | High | Nothing can rank for "resume roast", "free resume review", role-specific terms. Build role pages + blog (Phase 2/3). |
| 2 | No tool-usage event tracked | **High** | Low | Primary conversion is invisible. Define a GA4/Vercel Analytics event for roast start/complete before measuring anything. |
| 3 | No GSC/GA4 data exports | **High** | Low (user) | Phase 5 reporting is impossible until CSVs land in `/seo/data/`. Reminder to user, not a code fix. |
| 4 | Homepage only 540 words and no FAQ | Medium–High | Medium | Thin for a head term; add FAQ, "how it works", examples, trust copy — without keyword stuffing. |
| 5 | No schema markup | Medium | Low | Add `Organization`, `SoftwareApplication`/`WebApplication`, and `FAQPage` where truthful. |
| 6 | Internal link graph nearly empty | Medium | Low | Every new page needs ≥2 internal links; add footer/link blocks and contextual links. |
| 7 | Missing meta descriptions on legal pages | Low–Medium | Low | Add unique 150–155 char descriptions. |
| 8 | No OG/Twitter card tags | Low–Medium | Low | Important because the product is shared via the poster/share button. Add static preview tags. |
| 9 | Color-contrast failures (5 elements) | Medium (UX/a11y) | Low | Fix token colors; also a Lighthouse score/quality signal, not a direct ranking factor. |
| 10 | Logo accessible-name mismatch | Low | Low | Change `aria-label` to match visible text. |
| 11 | `/lib/security.js` publicly served | Low | Low | Source is already public on GitHub; harmless duplicate exposure. Do not delete (function depends on it). |
| 12 | GSC verification file public | None | — | Required by Google; keep it. |

## 6. What is already strong

- Fast, no-build static site; Lighthouse performance 94, CLS 0, TBT 0.
- Strict CSP and security headers; no third-party script dependency.
- Correct canonicals, robots.txt, sitemap, and `lang="en"`.
- Distinct, honest copy in the brand voice — no keyword stuffing.
- Free tool itself is the linkable asset; the shareable poster already carries the site URL.

## 7. Next

Phase 2: keyword map (60+ keywords with intent and estimated difficulty), site structure, and 3-month / 24-post calendar, saved as `seo/02-strategy.md` and `seo/keywords.csv`.
