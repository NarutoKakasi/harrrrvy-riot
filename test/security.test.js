"use strict";

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const security = require("../lib/security");
const handler = require("../api/analyze");

const realFetch = global.fetch;

function clearEnv() {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.ALLOWED_ORIGINS;
  delete process.env.DAILY_ROAST_CAP;
  delete process.env.GEMINI_API_KEY;
}

function mockRes() {
  return {
    statusCode: 0,
    headers: {},
    body: "",
    setHeader(name, value) {
      this.headers[String(name).toLowerCase()] = value;
    },
    end(chunk) {
      this.body = chunk === undefined ? "" : String(chunk);
    }
  };
}

async function call(options) {
  const opts = options || {};
  const req = {
    method: opts.method || "POST",
    headers: Object.assign(
      { host: "harrrrvy.vercel.app", "content-type": "application/json" },
      opts.headers || {}
    ),
    body:
      opts.body === undefined
        ? { resume: "x".repeat(60), mode: "quick" }
        : opts.body
  };
  const res = mockRes();
  await handler(req, res);

  let json = null;
  try {
    json = res.body ? JSON.parse(res.body) : null;
  } catch (err) {
    json = null;
  }
  return { status: res.statusCode, headers: res.headers, json: json };
}

beforeEach(() => {
  clearEnv();
  process.env.GEMINI_API_KEY = "test-key";
  security.resetMemory();

  global.fetch = async () => ({
    ok: true,
    status: 200,
    text: async () =>
      JSON.stringify({
        output_text: JSON.stringify({
          dimensions: {
            impact: 70,
            technical: 60,
            projects: 50,
            ats: 80,
            readability: 75,
            originality: 40
          },
          verdict: "Your bullets are doing cardio without going anywhere.",
          fixes: ["Add numbers.", "Cut filler.", "Lead with outcomes."]
        })
      })
  });
});

afterEach(() => {
  global.fetch = realFetch;
  clearEnv();
});

test("rejects non-JSON bodies", async () => {
  const res = await call({ headers: { "content-type": "text/plain" } });
  assert.equal(res.status, 415);
  assert.equal(res.json.error, "unsupported_media_type");
});

test("rejects foreign origins", async () => {
  const res = await call({ headers: { origin: "https://evil.example" } });
  assert.equal(res.status, 403);
  assert.equal(res.json.error, "forbidden_origin");
});

test("allows same-host origins and echoes CORS", async () => {
  const res = await call({
    headers: { origin: "https://harrrrvy.vercel.app" }
  });
  assert.equal(res.status, 200);
  assert.equal(
    res.headers["access-control-allow-origin"],
    "https://harrrrvy.vercel.app"
  );
  assert.equal(res.headers.vary, "Origin");
});

test("rejects short resumes", async () => {
  const res = await call({ body: { resume: "too short", mode: "quick" } });
  assert.equal(res.status, 400);
  assert.equal(res.json.error, "too_short");
});

test("returns a normalised roast without leaking the model name", async () => {
  const res = await call();
  assert.equal(res.status, 200);
  assert.equal(typeof res.json.score, "number");
  assert.equal(res.json.dimensions.impact, 70);
  assert.equal(res.json.fixes.length, 3);
  assert.equal(res.headers["x-roast-model"], undefined);
});

test("rate limits after 15 requests", async () => {
  for (let i = 0; i < 15; i += 1) {
    const res = await call();
    assert.equal(res.status, 200);
  }
  const blocked = await call();
  assert.equal(blocked.status, 429);
  assert.equal(blocked.json.error, "rate_limited");
  assert.ok(Number(blocked.headers["retry-after"]) > 0);
});

test("enforces the global daily cap", async () => {
  process.env.DAILY_ROAST_CAP = "1";
  const first = await call();
  assert.equal(first.status, 200);

  const second = await call();
  assert.equal(second.status, 429);
  assert.equal(second.json.error, "daily_limit");
  assert.ok(Number(second.headers["retry-after"]) > 0);
});

test("rejects unsupported methods", async () => {
  const res = await call({ method: "GET" });
  assert.equal(res.status, 405);
  assert.equal(res.json.error, "method_not_allowed");
});

test("handles OPTIONS for an allowed origin", async () => {
  const res = await call({
    method: "OPTIONS",
    headers: { origin: "https://harrrrvy.vercel.app" }
  });
  assert.equal(res.status, 204);
  assert.equal(
    res.headers["access-control-allow-origin"],
    "https://harrrrvy.vercel.app"
  );
});

test("allows localhost for vercel dev", async () => {
  const res = await call({
    headers: { host: "localhost:3000", origin: "http://localhost:3000" }
  });
  assert.equal(res.status, 200);
});

test("returns 503 when the API key is missing", async () => {
  delete process.env.GEMINI_API_KEY;
  const res = await call();
  assert.equal(res.status, 503);
  assert.equal(res.json.error, "missing_key");
});

test("uses the durable KV limiter when configured", async () => {
  process.env.KV_REST_API_URL = "https://example.upstash.io";
  process.env.KV_REST_API_TOKEN = "test-token";

  let calls = 0;
  global.fetch = async () => {
    calls += 1;
    return { ok: true, json: async () => [{ result: 1 }, { result: 1 }] };
  };

  const result = await security.checkRateLimit("203.0.113.9");
  assert.equal(result.allowed, true);
  assert.equal(calls, 1);
});

test("falls back to memory when KV fails", async () => {
  process.env.KV_REST_API_URL = "https://example.upstash.io";
  process.env.KV_REST_API_TOKEN = "test-token";

  global.fetch = async () => {
    throw new Error("network down");
  };

  const result = await security.checkRateLimit("203.0.113.10");
  assert.equal(result.allowed, true);
});
