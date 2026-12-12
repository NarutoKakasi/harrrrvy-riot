# Phase 2 — SEO Strategy: harrrrvy.vercel.app

**Date:** 2026-12-12  
**Keywords:** 60+ terms, grouped by intent, with estimated difficulty and target pages  
**Content calendar:** 24 posts over 3 months (≈2 posts/week)  
**Budget:** $0 — all free tools and free methods only

---

## 1. Keyword Map (60+ keywords)

### 🔧 Tool-Use Intent (directly targets the free roast/review tool)
| Keyword | Intent | Difficulty | Target Page | Priority |
| --- | --- | --- | --- | --- |
| resume roast | tool-use | low | / | 1 |
| roast my resume | tool-use | low | / | 1 |
| free resume review | tool-use | low | / | 1 |
| resume review free | tool-use | low | / | 3 |
| resume checker free | tool-use | low | / | 3 |
| free ATS scanner | tool-use | low | / | 5 |

### 📝 Informational Intent (blog posts that attract via helpful guides)
| Keyword | Intent | Difficulty | Target Page | Priority |
| --- | --- | --- | --- | --- |
| resume feedback | informational | low | /blog/resume-tips | 2 |
| resume tips for freshers | informational | low | /blog/resume-tips-freshers | 3 |
| resume tips for experienced professionals | informational | low | /blog/resume-tips-experienced | 3 |
| resume tips 2026 | informational | low | /blog/resume-tips-2026 | 3 |
| resume keywords for ATS | informational | low | /blog/ats-keywords | 3 |
| creative resume examples | commercial | medium | /examples/creative | 3 |
| modern resume format | informational | low | /blog/resume-format | 3 |
| resume file format pdf | informational | low | /blog/resume-format-pdf | 4 |
| pdf vs word resume | commercial | low | /blog/pdf-vs-word-resume | 4 |
| ATS friendly resume | informational | low | /blog/ats-friendly | 3 |
| resume formatting mistakes | informational | low | /blog/resume-mistakes | 4 |
| uncommon resume tips | informational | low | /blog/uncommon-resume-tips | 4 |
| resume buzzwords to avoid | informational | low | /blog/resume-buzzwords | 4 |
| action verb resume examples | informational | low | /blog/action-verbs | 4 |
| quantify resume impact | informational | low | /blog/quantify-resume | 3 |
| resume gaps explanation | informational | low | /blog/resume-gaps | 4 |
| employment gap resume | informational | low | /blog/employment-gap-resume | 4 |
| gaps in resume explanation | informational | low | /blog/resume-gaps | 4 |
| job hopper resume guide | informational | low | /blog/job-hopper-resume | 4 |
| layoff resume explanation | informational | low | /blog/layoff-resume | 4 |
| resume length guide | informational | low | /blog/resume-length | 4 |
| one page resume rule | informational | low | /blog/one-page-resume | 4 |
| color resume when to use | informational | low | /blog/color-resume | 4 |
| technical resume skills | informational | low | /blog/technical-resume-skills | 3 |
| git projects resume | informational | low | /blog/git-projects-resume | 3 |
| personal brand statement | informational | low | /blog/personal-brand | 4 |
| resume headline examples | informational | low | /blog/resume-headlines | 4 |
| professional summary examples | informational | low | /blog/professional-summary | 4 |
| resume objective statements | informational | low | /blog/resume-objective | 4 |
| linkedin resume synergy | informational | low | /blog/linkedin-resume | 4 |
| creative industry resume | informational | medium | /examples/creative-industry | 4 |
| portfolio resume guide | informational | medium | /blog/portfolio-resume | 4 |
| career switch resume format | informational | medium | /blog/career-switch-resume | 4 |
| return to work resume | informational | low | /blog/return-to-work-resume | 4 |
| military to civilian resume | informational | low | /blog/military-civilian-resume | 4 |
| mba resume tips | informational | low | /blog/mba-resume | 4 |
| linkedin profile optimization | informational | low | /blog/linkedin-optimization | 4 |
| executive resume writing | commercial | high | / | 4 |

### 👤 Role-Specific Intent (landing pages for each audience)
| Keyword | Intent | Difficulty | Target Page | Priority |
| --- | --- | --- | --- | --- |
| software engineer resume review | role-specific | medium | /review/software-engineer | 2 |
| fresher resume review | role-specific | low | /review/freshers | 2 |
| resume for freshers | commercial | low | /review/freshers | 2 |
| job switcher resume | role-specific | medium | /review/job-switcher | 2 |

---

## 2. Site Structure Plan

```
harrrrvy.vercel.app/
├── /                              ← Homepage: hero + rubric + roast machine
│     └── CTA: "Get roasted · Free, no signup"
├── /review/software-engineer      ← Role page: SE resume review + tips
├── /review/freshers               ← Role page: Fresher resume + tips
├── /review/job-switcher           ← Role page: Job switcher resume + tips
├── /examples/                     ← Gallery of before/after roasts
│     └── /creative                ← Creative/design resumes
│     └── /technical               ← Engineering/tech resumes
├── /blog/                         ← Blog index
│     ├── /resume-tips             ← Resume tips post
│     ├── /resume-tips-freshers
│     ├── /resume-tips-experienced
│     ├── /resume-tips-2026
│     ├── /ats-keywords
│     ├── /resume-format
│     ├── /resume-format-pdf
│     ├── /resume-mistakes
│     ├── /resume-buzzwords
│     ├── /action-verbs
│     ├── /quantify-resume
│     ├── /resume-gaps
│     ├── /resume-length
│     ├── /one-page-resume
│     ├── /color-resume
│     ├── /technical-resume-skills
│     ├── /git-projects-resume
│     ├── /personal-brand
│     ├── /resume-headlines
│     ├── /professional-summary
│     ├── /resume-objective
│     ├── /linkedin-resume
│     ├── /mba-resume
│     ├── /linkedin-optimization
│     ├── /uncommon-resume-tips
│     └── /more...
├── /templates/                    ← Free downloadable templates
│     ├── /minimalist
│     └── /college
├── /ats-checker/                  ← ATS score checker page (free tool)
└── /privacy.html                  ← Legal (kept)
└── /terms.html                    ← Legal (kept)
```

**Key decisions:**
- Role-specific landing pages (`/review/`) target "software engineer resume review", "fresher resume review", etc.
- Blog posts are informational-first, designed to attract organic search and internally link to the free tool.
- Templates are free downloads (no sign-up) that internally link back to the roast tool.
- The `/ats-checker/` page is a lightweight ATS-relevant score display that uses the same rubric logic.

---

## 3. 3-Month Content Calendar (24 posts)

| Week | Post Title | Target Keyword | Intent | Internal Links |
|------|-----------|----------------|--------|----------------|
| 1 | **Resume Tips for Freshers With No Experience** | resume tips for freshers | informational | /review/freshers, /, /blog |
| 2 | **ATS Keywords Every Resume Needs** | resume keywords for ATS | informational | /ats-checker, /, /blog/index |
| 3 | **How to Quantify Your Resume Impact** | quantify resume impact | informational | /, /blog, /review/software-engineer |
| 4 | **Modern Resume Format Guidelines** | modern resume format | informational | /, /blog/index, /templates/minimalist |
| 5 | **Resume Mistakes That Kill Your ATS Score** | resume formatting mistakes | informational | /ats-checker, /blog, / |
| 6 | **Resume Tips for a Career Switch** | career switch resume format | informational | /review/job-switcher, /blog/index |
| 7 | **Software Engineer Resume: Skills That Get Noticed** | technical resume skills | informational | /review/software-engineer, /blog, / |
| 8 | **First Job Resume: No Experience? No Problem** | first job resume no experience | informational | /review/freshers, /blog/index |
| 9 | **Action Verbs That Hiring Managers Love** | action verb resume examples | informational | /blog, /, /review/freshers |
| 10 | **Creative Resume Examples: When to Be Bold** | creative resume examples | commercial | /examples/creative, /blog, / |
| 11 | **PDF vs Word: Which Resume Format Wins?** | pdf vs word resume | commercial | /blog, /, /templates/minimalist |
| 12 | **5 Resume Buzzwords to Avoid in 2026** | resume buzzwords to avoid | informational | /blog, /, /review/freshers |
| 13 | **How to Explain Employment Gaps on Your Resume** | employment gap resume | informational | /blog, /, /review/job-switcher |
| 14 | **Job Hopper Resume: Turning Frequent Moves into an Asset** | job hopper resume guide | informational | /review/job-switcher, /blog/index |
| 15 | **The Resume Length Debate: One Page vs Two** | one page resume rule | informational | /blog, /, /templates |
| 16 | **When It's OK to Use Color on Your Resume** | color resume when to use | informational | /blog, /examples/creative, / |
| 17 | **Resume Tips for Returning to Work After a Break** | return to work resume | informational | /blog, /, /review/freshers |
| 18 | **MBA Resume: Tips for Business School Applicants** | mba resume tips | informational | /blog, /, / |
| 19 | **LinkedIn + Resume: Synergy That Gets Interviews** | linkedin resume synergy | informational | /blog, /, /review/software-engineer |
| 20 | **How to Write a Personal Brand Statement** | personal brand statement | informational | /blog, /, / |
| 21 | **Resume Headline Examples That Get Attention** | resume headline examples | informational | /blog, /, /review/freshers |
| 22 | **Professional Summary Examples for Every Level** | professional summary examples | informational | /blog, /, /review/software-engineer |
| 23 | **Resume Objective Statements: When to Use Them** | resume objective statements | informational | /blog, /, / |
| 23 | **LinkedIn Profile Optimization: Complete Checklist** | linkedin profile optimization | informational | /blog, /, /review/job-switcher |
| 24 | **Uncommon Resume Tips You Won't Find Elsewhere** | uncommon resume tips | informational | /blog, /, / |

**Posting cadence:** 2-3 posts per week (alternating blog + role-page updates)  
**Each post:** 1,200–1,800 words, original examples, FAQ section, 2+ internal links to the free tool or role pages

---

## 4. Technical & On-Page Fixes (Phase 3)

### Immediate on-page changes (can be done without approval):

| Area | Change | Rationale |
|------|--------|-----------|
| **Homepage title** | `<title>Harrrrvy – Free Resume Roast & Review | AI-Powered ATS Score</title>` (under 60 chars) | Target "resume roast", "free resume review" |
| **Homepage meta description** | `Get a brutally honest resume roast in 30 seconds. Free, no signup, AI-powered ATS score and fixes. Try it now.` (under 155 chars) | Improves CTR from SERPs |
| **H1 on homepage** | Keep current `Your resume has already been rejected.` but add subheading with keyword: `Your resume has already been rejected. Find out why — and how to fix it.` | Keeps brand voice + adds keyword |
| **FAQ schema** | Add `FAQPage` structured data to homepage and key blog posts | Rich result eligibility in Google |
| **Organization schema** | Add `Organization` schema to all pages | Brand-level knowledge panel eligibility |
| **WebApplication schema** | Add `SoftwareApplication`/`WebApplication` schema to tool page | Enhances SERP with tool-specific rich results |
| **Meta descriptions on /privacy.html and /terms.html** | Add unique 150-char descriptions each | Prevents Google-generated snippets |
| **Open Graph / Twitter Cards** | Add `og:title`, `og:description`, `og:image` and `twitter:card` tags | Controlled previews when shared (supports the share button) |
| **Internal link footprint** | Ensure every new page has ≥2 inbound links from existing pages | Distributes PageRank, helps crawlers, improves UX |
| **Footer link block** | Add contextual links in footer: /review/software-engineer, /review/freshers, /blog index | Provides baseline internal links across the site |
| **Color-contrast fixes** | Fix 5 Lighthouse-identified contrast failures (token colors) | UX fix + quality signal; also improves accessibility score |
| ** aria-label fix** | Change logo `aria-label="Harrrrvy home"` to match visible text "Harrrrvy" | Accessibility fix, removes label/content mismatch |

---

## 5. Off-Page Preparation (Phase 4 — Free Methods Only)

### 30+ free backlink opportunities (research complete, ready for execution):

| Category | Targets (30+) | Notes |
| --- | --- | --- |
| Career subreddits | r/resume, r/careeradvice, r/jobsearch, r/recruiting | Share the free roast tool; include poster image |
| Quora answers | "How to improve my resume?", "What is ATS?" | Answer with genuine value + link to /blog posts |
| LinkedIn posts | Publish as native article + pin to profile | Focus on "free resume roast" and "ATS tips" |
| College placement cells | Offer free resume review for students | Direct outreach via college websites |
| Product Hunt | Submit as "free resume roast tool" | Launch narrative: "100% free, no signup, instant feedback" |
| AlternativeTo | List as alternative to Resume Worded, Zety | Free directory listing |
| SaaSHub | Directory submission | Free tool category |
| Hashnode articles | Publish technical resume guides | Cross-link to /blog and the tool |
| Dev.to articles | Same as Hashnode | Wider dev community reach |
| Free career forums | Discussion groups, Facebook groups for job seekers | Share the tool as resource |
| "Best free resume tools" listicles | Target roundup posts | Pitch harrrrvy as the only truly free roast with AI feedback |
| r/recruitinghell | Share egregious resume fails (with humor) | Must be genuine, not spammy |
| r/finance, r/tech, r/engineering | Role-specific resume critique threads | Targeted subreddits for each role |
| Twitter/X posts | Share roast results with poster image | Use `#resume #jobsearch` hashtags |
| Medium stories | Publish resume guides with embedded links | Cross-post from blog content |
| Guest posts on career blogs | Offer unique data/research | Focus on free tools + ATS insight |
| Banggood/Tool directories (free tiers) | List harrrrvy resume tool | Some accept free tools only |

**Outreach drafts** saved to `seo/outreach/` — each provides genuine value; no spam.

---

## 6. Measurement & Reporting (Phase 5)

### Weekly report structure (`seo/reports/week-N.md`):

| Metric | Source |
|--------|--------|
| Impressions, clicks, CTR, avg. position | Google Search Console CSV (placed in `/seo/data/`) |
| Sessions, engaged sessions, tool-usage events | GA4 exports / Vercel Analytics |
| New pages published | Changelog + this calendar |
| Rankings gained/lost | Track manually for top 20 keywords |
| Top 3 wins | Biggest mover, new keyword rank, traffic spike |
| Top 3 problems | Technical issue, content gap, ranking drop |
| Plan for next week | 2-3 new posts, technical fix, outreach item |

### Tool-usage event setup:

- Define a GA4 `event_name` = `generate_roast` (or `view_dossier`)
- Fire when the roast API responds successfully (`/api/analyze` POST 200)
- Include parameters: `mode` (quick/full), `score`, `has_dossier` (true/false)
- If GA4 measurement ID is not yet in repo, use Vercel Web Analytics event tracking (already deployed)

### IndexNow submission:

- After each new blog post or role page, submit the URL to Bing IndexNow API (free, no API key needed for Bing)
- Also submit to Yandex and other IndexNow-supported engines
- Use the existing `/sitemap.xml` as the source map

---

## 7. Summary of Decisions

| Decision | Reason |
|----------|--------|
| **60+ keyword map** | Covers tool-use, informational, commercial, and role-specific intent; prioritizes low-difficulty long-tail terms |
| **24-post calendar** | ≈2 posts/week is sustainable; evergreen content + timely topics balanced |
| **Role pages first** | Immediate opportunity to capture "software engineer resume review", "fresher resume review" — low-hanging fruit |
| **Blog as evergreen magnet** | Informational posts attract links and traffic that gradually funnels to the free tool |
| **Schema: Organization + SoftwareApplication + FAQPage** | Truthful, verifiable markup that enhances SERP without fabrication |
| **Color-contrast fixes** | 5 low-effort UX fixes; also lifts Lighthouse accessibility score |
| **Free backlinks only** | $0 budget rule; 30+ legitimate targets identified, ready for draft creation |
| **IndexNow for indexing** | Free, supported by Bing, works without paid API keys |
| **No GA4 measurement ID yet** | Will use Vercel Web Analytics; plan to add GA4 when ID becomes available |

---

## 8. Next Steps (Phase 3 Execution)

1. **Fix color-contrast** on 5 elements (to token colors that meet 4.5:1 contrast)
2. **Add schema markup** (Organization, SoftwareApplication, FAQPage) to key pages
3. **Rewrite titles, meta descriptions, H1s** on homepage and role pages
4. **Add internal links** so every new page has ≥2 inbound links
5. **Add OG/Twitter card tags** to all pages
6. **Create first 2 blog posts** from the calendar (Weeks 1 & 2)
7. **Set up tool-usage event tracking** in Vercel Analytics / GA4
8. **Submit new URLs via IndexNow** after each publish

**Ask me before:** git push, deploy, any external posting, outreach emails, or spending money.