#!/usr/bin/env node
/* Free keyword idea collector: Google autocomplete, no key, no paid tool. */
"use strict";
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "..", "data", "autocomplete.json");
const SEEDS = [
  "resume roast", "roast my resume", "free resume review", "resume feedback",
  "ats resume checker", "resume score", "software engineer resume review",
  "fresher resume review", "resume for freshers", "job switcher resume",
  "resume review free", "resume checker free", "resume tips"
];
(async () => {
  const out = {};
  for (const seed of SEEDS) {
    const url = "https://suggestqueries.google.com/complete/search?client=firefox&q=" + encodeURIComponent(seed);
    try {
      const res = await fetch(url);
      const json = await res.json();
      out[seed] = (json[1] || []).slice(0, 10);
    } catch (err) {
      out[seed] = ["ERROR: " + err.message];
    }
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log("Saved " + Object.keys(out).length + " seed sets -> seo/data/autocomplete.json");
})();
