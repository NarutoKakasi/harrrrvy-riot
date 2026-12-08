"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SHARE_CODE = fs.readFileSync(path.join(__dirname, "..", "js", "share.js"), "utf8");
const RESULT = { score: 42, verdict: "Needs work", fixes: ["Fix one"] };

function load(navOverrides) {
  const calls = { posterFile: 0, share: [], clipboard: [], saved: [] };
  const poster = { blob: { fake: "png" }, name: "harrrrvy-poster-42.png", score: 42 };
  const win = {
    navigator: Object.assign({}, navOverrides || {}),
    HRVDownload: {
      posterFile: async () => {
        calls.posterFile += 1;
        return poster;
      },
      save: (blob, name) => calls.saved.push({ blob, name })
    }
  };
  class FakeFile {
    constructor(parts, name, opts) {
      this.parts = parts;
      this.name = name;
      this.type = opts && opts.type;
    }
  }
  const sandbox = {
    window: win,
    File: FakeFile,
    Promise,
    Math,
    Number,
    Object,
    console
  };
  vm.runInNewContext(SHARE_CODE, sandbox);
  return { api: win.HRVShare, calls, nav: win.navigator };
}

test("share message includes the score and the site link, not resume text", () => {
  const { api } = load({});
  const text = api.message(RESULT.score);
  assert.match(text, /42\/100/);
  assert.match(text, /https:\/\/harrrrvy\.vercel\.app\//);
  assert.doesNotMatch(text, /Needs work/);
});

test("native file share sends the poster with the score message", async () => {
  let shared = null;
  const { api } = load({
    canShare: (payload) => payload.files && payload.files.length === 1,
    share: async (payload) => {
      shared = payload;
    }
  });
  const status = await api.share(RESULT);
  assert.equal(status, "Shared with poster.");
  assert.equal(shared.files.length, 1);
  assert.equal(shared.files[0].name, "harrrrvy-poster-42.png");
  assert.equal(shared.files[0].type, "image/png");
  assert.match(shared.text, /42\/100/);
  assert.equal(shared.url, "https://harrrrvy.vercel.app/");
});

test("falls back to text-only share and keeps the poster downloadable", async () => {
  let shared = null;
  const { api, calls } = load({
    canShare: () => false,
    share: async (payload) => {
      shared = payload;
    }
  });
  const status = await api.share(RESULT);
  assert.equal(status, "Link shared. Poster downloaded to attach.");
  assert.equal(shared.files, undefined);
  assert.match(shared.text, /42\/100/);
  assert.equal(calls.saved.length, 1);
});

test("falls back to clipboard when sharing is unavailable", async () => {
  const { api, calls } = load({
    clipboard: { writeText: async (text) => calls.clipboard.push(text) }
  });
  const status = await api.share(RESULT);
  assert.equal(status, "Link copied. Poster downloaded to attach.");
  assert.equal(calls.clipboard.length, 1);
  assert.match(calls.clipboard[0], /42\/100/);
  assert.equal(calls.saved.length, 1);
});

test("prepare renders the poster once per result", async () => {
  const { api, calls } = load({});
  const first = api.prepare(RESULT);
  const second = api.prepare(RESULT);
  assert.equal(first, second);
  await first.pending;
  assert.equal(calls.posterFile, 1);
});
