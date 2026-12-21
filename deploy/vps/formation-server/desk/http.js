/**
 * HTTP + cache disque/mémoire pour le Desk. Aucune clé n'est loggée.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");

const mem = new Map();

function cacheFile(dataDir, key) {
  const safe = String(key).replace(/[^a-z0-9._-]/gi, "_");
  return path.join(dataDir, "desk", "cache", safe + ".json");
}

function getCache(dataDir, key, ttlMs) {
  const now = Date.now();
  const hit = mem.get(key);
  if (hit && now - hit.at < ttlMs) return hit.value;
  if (!dataDir) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(cacheFile(dataDir, key), "utf8"));
    if (raw && now - Number(raw.at) < ttlMs) {
      mem.set(key, raw);
      return raw.value;
    }
  } catch (_) {}
  return null;
}

function setCache(dataDir, key, value) {
  const payload = { at: Date.now(), value };
  mem.set(key, payload);
  if (!dataDir) return;
  try {
    const file = cacheFile(dataDir, key);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(payload), "utf8");
  } catch (_) {}
}

async function request(url, options) {
  const opts = options || {};
  const timeoutMs = opts.timeoutMs || 18000;
  const headers = Object.assign(
    {
      "User-Agent": "TORINVEST-Desk/1.0 (research; +https://app.torinvest-trading.com)",
      Accept: opts.accept || "*/*",
    },
    opts.headers || {}
  );
  if (typeof fetch === "function") {
    const res = await fetch(url, {
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await res.text();
    if (!res.ok) {
      const err = new Error("HTTP " + res.status + " " + String(url).split("?")[0]);
      err.statusCode = res.status;
      err.body = text.slice(0, 180);
      throw err;
    }
    return { status: res.status, text, headers: res.headers };
  }
  return new Promise((resolve, reject) => {
    const lib = String(url).startsWith("http://") ? http : https;
    const req = lib.get(url, { timeout: timeoutMs, headers }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        request(res.headers.location, opts).then(resolve, reject);
        return;
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const buf = Buffer.concat(chunks);
        const text = buf.toString("utf8");
        if (res.statusCode && res.statusCode >= 400) {
          const err = new Error("HTTP " + res.statusCode + " " + String(url).split("?")[0]);
          err.statusCode = res.statusCode;
          err.body = text.slice(0, 180);
          reject(err);
          return;
        }
        resolve({ status: res.statusCode, text, headers: res.headers });
      });
    });
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("timeout " + String(url).split("?")[0]));
    });
  });
}

async function getText(url, options) {
  const res = await request(url, options);
  return res.text;
}

async function getJson(url, options) {
  const text = await getText(url, Object.assign({ accept: "application/json" }, options || {}));
  return JSON.parse(text);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

module.exports = { getCache, setCache, getText, getJson, sleep, request };
