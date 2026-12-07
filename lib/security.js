/* ============================================================
   lib/security.js : request guards + rate limiting
   ============================================================
   Used by api/analyze.js. The rate limiter uses Vercel KV /
   Upstash Redis when configured, and falls back to an
   in-memory map so local development and unconfigured
   deployments still work.
   ============================================================ */

"use strict";

const net = require("node:net");
const crypto = require("node:crypto");

const WINDOW_MS = 10 * 60 * 1000;
const WINDOW_LIMIT = 8;
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAILY_CAP = 1000;

const buckets = new Map();
let kvWarned = false;

function resetMemory() {
  buckets.clear();
  kvWarned = false;
}

/* ---------------- client identity ---------------- */

function clientIp(req) {
  const headers = (req && req.headers) || {};

  const real = headers["x-real-ip"];
  if (typeof real === "string") {
    const value = real.split(",")[0].trim();
    if (net.isIP(value)) return value;
  }

  const forwarded = headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded) {
    const parts = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    for (const part of parts) {
      if (net.isIP(part)) return part;
    }
  }

  const socket = req && req.socket && req.socket.remoteAddress;
  if (typeof socket === "string" && net.isIP(socket)) return socket;

  return "unknown";
}

function ipKey(ip) {
  return crypto.createHash("sha256").update(String(ip)).digest("hex").slice(0, 32);
}

/* ---------------- origin / content type ---------------- */

function allowedOrigin(req) {
  const headers = (req && req.headers) || {};
  const raw = headers.origin;
  if (typeof raw !== "string" || !raw) return "";

  let parsed;
  try {
    parsed = new URL(raw);
  } catch (err) {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;

  const forwardedHost =
    typeof headers["x-forwarded-host"] === "string"
      ? headers["x-forwarded-host"].split(",")[0].trim()
      : "";
  const host = (
    forwardedHost || (typeof headers.host === "string" ? headers.host : "")
  ).toLowerCase();

  // Same host covers production, preview deployments and vercel dev.
  if (host && parsed.host.toLowerCase() === host) return parsed.origin;

  const defaults = [
    "https://harrrrvy.vercel.app",
    "https://harrrrvy-riot.vercel.app"
  ];
  const extra = String(process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  for (const entry of defaults.concat(extra)) {
    try {
      if (new URL(entry).origin === parsed.origin) return parsed.origin;
    } catch (err) {
      // Ignore malformed allowlist entries.
    }
  }

  if (
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "[::1]"
  ) {
    return parsed.origin;
  }

  return null;
}

function isJsonRequest(req) {
  const headers = (req && req.headers) || {};
  const value = headers["content-type"];
  if (typeof value !== "string") return false;
  return /^application\/(?:[\w.+-]*\+)?json(?:\s*;|$)/i.test(value.trim());
}

/* ---------------- durable store (optional) ---------------- */

function kvConfig() {
  const url = String(
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || ""
  ).trim();
  const token = String(
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ""
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token: token };
}

async function kvPipeline(commands) {
  const config = kvConfig();
  if (!config) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);

  try {
    const response = await fetch(config.url + "/pipeline", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + config.token
      },
      body: JSON.stringify(commands),
      signal: controller.signal
    });
    if (!response.ok) throw new Error("kv_http_" + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("kv_shape");
    for (const item of data) {
      if (item && item.error) throw new Error("kv_command");
    }
    return data.map((item) =>
      item && item.result !== undefined ? item.result : null
    );
  } catch (err) {
    if (!kvWarned) {
      kvWarned = true;
      console.warn(
        "[security] durable rate limit unavailable; using in-memory fallback"
      );
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function memoryIncr(key, ttlMs) {
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [name, value] of buckets) {
      if (now > value.reset) buckets.delete(name);
    }
  }

  const current = buckets.get(key);
  if (!current || now > current.reset) {
    const next = { count: 1, reset: now + ttlMs };
    buckets.set(key, next);
    return next;
  }

  current.count += 1;
  return current;
}

/* ---------------- public checks ---------------- */

async function checkRateLimit(ip) {
  const now = Date.now();
  const bucket = Math.floor(now / WINDOW_MS);
  const key = "hrv:rl:" + bucket + ":" + ipKey(ip);
  const ttlSec = Math.ceil(WINDOW_MS / 1000) + 60;

  const results = await kvPipeline([["INCR", key], ["EXPIRE", key, ttlSec]]);
  let count;
  if (results) {
    count = Number(results[0]);
  } else {
    count = memoryIncr(key, WINDOW_MS).count;
  }
  if (!Number.isFinite(count)) count = 0;

  if (count > WINDOW_LIMIT) {
    return {
      allowed: false,
      retryAfter: Math.max(
        1,
        Math.ceil((WINDOW_MS - (now % WINDOW_MS)) / 1000)
      )
    };
  }

  return { allowed: true, remaining: Math.max(0, WINDOW_LIMIT - count) };
}

function dailyCap() {
  const raw = process.env.DAILY_ROAST_CAP;
  if (raw === undefined || raw === "") return DEFAULT_DAILY_CAP;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value);
}

async function checkDailyCap() {
  const cap = dailyCap();
  if (!cap) return { allowed: true };

  const now = new Date();
  const key = "hrv:daily:" + now.toISOString().slice(0, 10);
  const ttlSec = 90000;

  const results = await kvPipeline([["INCR", key], ["EXPIRE", key, ttlSec]]);
  let count;
  if (results) {
    count = Number(results[0]);
  } else {
    count = memoryIncr(key, DAY_MS).count;
  }
  if (!Number.isFinite(count)) count = 0;

  if (count > cap) {
    const tomorrow = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1
    );
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((tomorrow - Date.now()) / 1000))
    };
  }

  return { allowed: true, remaining: Math.max(0, cap - count) };
}

module.exports = {
  WINDOW_LIMIT,
  clientIp,
  allowedOrigin,
  isJsonRequest,
  checkRateLimit,
  checkDailyCap,
  resetMemory
};
