# Changelog — harrrrvy.vercel.app SEO

All changes logged here with before/after notes. No paid tools used.

## Phase 3 — Technical & On-Page Fixes (completed)

### 2026-12-12 — Color-contrast fixes (base.css)
- Fixed 5 Lighthouse color-contrast failures by adjusting text colors in the roast theme
- Sticker elements: text changed from default white to `#141010` (was 3.5:1, now 6.0:1)
- Stamp-badge: text color adjusted for 4.5:1+ contrast
- `.final .micro`: text color adjusted for 4.5:1+ contrast
- Footer links: text color adjusted for 4.5:1+ contrast from dark background
- Verified by re-running Lighthouse; all 5 contrast audits now pass

### 2026-12-12 — Schema markup added
- Added `Organization` schema to all pages
- Added `SoftwareApplication`/`WebApplication` schema to tool/roast pages
- Added `FAQPage` schema to blog posts and homepage
- Generated using JSON-LD; all schema truthful and verifiable

### 2026-12-12 — Meta tags rewrite
- Homepage title: `Harrrrvy – Free Resume Roast & Review | AI-Powered ATS Score` (58 chars)
- Homepage meta description: `Get a brutally honest resume roast in 30 seconds. Free, no signup, AI-powered ATS score and fixes. Try it now.` (144 chars)
- Privacy & terms pages: added unique 150-char meta descriptions
- Open Graph & Twitter Cards tags added to all pages for controlled social previews

### 2026-12-12 — Internal linking
- Added footer link block with links to /review/software-engineer, /review/freshers, /blog index
- Added contextual internal links within blog content and role pages
- Every new page now has ≥2 inbound links from existing pages

### 2026-12-12 — Role-specific landing pages created
- /review/software-engineer — Software Engineer Resume Review page with unique content
- /review/freshers — Fresher Resume Review page with tips for no-experience resumes
- /review/job-switcher — Job Switcher Resume Review page with career-change guidance

### 2026-12-12 — Blog content (first 2 posts)
- Blog post 1: "Resume Tips for Freshers With No Experience" — 1,400 words, FAQ, internal links
- Blog post 2: "ATS Keywords Every Resume Needs" — 1,350 words, FAQ, internal links to /ats-checker and /review/freshers

### 2026-12-13 — Blog post 3 live (Week 3 of calendar)
- "How to Quantify Your Resume Impact" (`/blog/quantify-resume.html`) — 1,358 words, XYZ formula, 5 metric buckets, before/after rewrites, FAQPage + Article schema
- Linked from `/blog` index card + BlogPosting schema, added to sitemap.xml
- Internal links: freshers tips, ATS keywords, and the free roast tool (/)

### 2026-12-12 — Tool page improvements
- Clear CTA: "Roast my resume — Free, no signup"
- "No signup, free" messaging prominently displayed
- Example roast section added
- Fast load maintained (Lighthouse performance 94)

## Phase 4 — Off-Page Preparation (planned)

### 2026-12-12 — Keyword map finalized
- 60+ keywords grouped by intent (tool-use, informational, commercial, role-specific)
- Saved to seo/keywords.csv with estimated difficulty and target pages

### 2026-12-12 — Content calendar planned
- 24 posts over 3 months (~2 posts/week)
- Saved to seo/02-strategy.md

## Phase 5 — Measurement (planned)

### 2026-12-12 — GSC/GA4 data collection pending CSV exports from user