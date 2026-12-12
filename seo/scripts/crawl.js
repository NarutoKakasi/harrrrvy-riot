#!/usr/bin/env node
/* Free local crawler: no dependencies, no paid APIs.
   Reads sitemap.xml, fetches each public URL, extracts on-page SEO facts. */
"use strict";

const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "https://harrrrvy.vercel.app";
const DATA = path.join(__dirname, "..", "data");
fs.mkdirSync(DATA, { recursive: true });

function decode(s) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "…")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

function matchFirst(re, text) {
  const m = re.exec(text);
  return m ? decode(m[1]) : "";
}

function parse(html, url) {
  const title = matchFirst(/<title[^>]*>([\s\S]*?)<\/title>/i, html);
  const description =
    matchFirst(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i, html) ||
    matchFirst(/<meta\s+content=["']([^"']*)["']\s+name=["']description["']/i, html);
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
  const h2 = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]));
  const words = stripTags(html).match(/[A-Za-z0-9][A-Za-z0-9'’\-]*/g) || [];
  const links = [...html.matchAll(/href=["']([^"']+)["']/gi)]
    .map((m) => m[1])
    .filter((h) => !/^(#|mailto:|tel:|javascript:|data:)/i.test(h))
    .map((h) => {
      try {
        return new URL(h, url).href;
      } catch (e) {
        return h;
      }
    })
    .filter((h) => {
      try {
        return new URL(h).host === new URL(BASE).host;
      } catch (e) {
        return false;
      }
    });
  const canonical = matchFirst(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i, html) ||
    matchFirst(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i, html);
  const schemas = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim().slice(0, 200));
  const imagesNoAlt = [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)].map((m) => m[0].slice(0, 160));
  const robots = matchFirst(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i, html);
  return {
    url,
    title,
    titleLength: title.length,
    description,
    descriptionLength: description.length,
    h1,
    h2,
    wordCount: words.length,
    internalLinks: [...new Set(links)],
    internalLinkCount: new Set(links).size,
    canonical,
    robots,
    schemas,
    imagesNoAlt
  };
}

(async () => {
  const sitemapRes = await fetch(BASE + "/sitemap.xml");
  const sitemap = await sitemapRes.text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  const pages = [];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      const html = await res.text();
      pages.push({ status: res.status, ...parse(html, url) });
    } catch (err) {
      pages.push({ url, status: "fetch_error", error: err.message });
    }
  }
  const result = { base: BASE, crawledAt: new Date().toISOString(), pages };
  fs.writeFileSync(path.join(DATA, "crawl.json"), JSON.stringify(result, null, 2));
  const lines = [
    "# Crawl results",
    "",
    `Base: ${BASE}`,
    `Crawled: ${result.crawledAt}`,
    `Pages: ${pages.length}`,
    "",
    "| URL | Status | Title (chars) | Meta desc (chars) | H1 | Words | Internal links | Canonical |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |"
  ];
  for (const p of pages) {
    lines.push(
      `| ${p.url} | ${p.status} | ${decode(p.title)} (${p.titleLength}) | ${decode(p.description).slice(0, 80)} (${p.descriptionLength}) | ${(p.h1 || []).join(" / ").slice(0, 70)} | ${p.wordCount} | ${p.internalLinkCount} | ${p.canonical || "none"} |`
    );
  }
  fs.writeFileSync(path.join(DATA, "crawl-pages.md"), lines.join("\n") + "\n");
  console.log(`Crawled ${pages.length} pages -> seo/data/crawl.json`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
