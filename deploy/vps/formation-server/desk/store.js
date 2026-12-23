/**
 * Market Memory Desk — JSON sous {dataDir}/desk/
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { defaultConfig } = require("./config");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

function safeEmail(email) {
  return String(email || "guest").replace(/[^a-z0-9@._-]/gi, "_");
}

function createDeskStore(dataDir) {
  const root = path.join(dataDir, "desk");
  ensureDir(root);
  ensureDir(path.join(root, "observations"));
  ensureDir(path.join(root, "reports"));
    ensureDir(path.join(root, "plans"));
    ensureDir(path.join(root, "scenarios"));
  ensureDir(path.join(root, "quotes"));
  ensureDir(path.join(root, "cache"));

  function loadConfig() {
    const over = readJson(path.join(root, "config.json"), {});
    const base = defaultConfig();
    return {
      ...base,
      ...over,
      watchlist: Object.assign({}, base.watchlist, over.watchlist || {}),
      providers: Object.assign({}, base.providers, over.providers || {}),
    };
  }

  function saveConfig(partial) {
    const next = Object.assign({}, readJson(path.join(root, "config.json"), {}), partial || {}, {
      updatedAt: new Date().toISOString(),
    });
    writeJson(path.join(root, "config.json"), next);
    return loadConfig();
  }

  function saveSnapshot(snapshot) {
    writeJson(path.join(root, "snapshot.json"), snapshot);
    return snapshot;
  }

  function loadSnapshot() {
    return readJson(path.join(root, "snapshot.json"), null);
  }

  function appendObservation(id, obs) {
    const file = path.join(root, "observations", String(id).replace(/[^a-z0-9._-]/gi, "_") + ".json");
    const prev = readJson(file, { id, history: [] });
    const history = Array.isArray(prev.history) ? prev.history.slice() : [];
    const last = history[history.length - 1];
    const stamp = String(obs.period || obs.publishedAt || "");
    const value = obs.value;
    if (!last || last.period !== stamp || last.value !== value) {
      history.push({
        value,
        period: obs.period || null,
        publishedAt: obs.publishedAt || null,
        retrievedAt: obs.retrievedAt,
        source: obs.source,
        validity: obs.validity,
        revision: last && last.period === stamp && last.value !== value,
      });
    }
    const trimmed = history.slice(-800);
    writeJson(file, {
      id,
      latest: obs,
      history: trimmed,
      updatedAt: new Date().toISOString(),
    });
  }

  function loadObservation(id) {
    return readJson(
      path.join(root, "observations", String(id).replace(/[^a-z0-9._-]/gi, "_") + ".json"),
      null
    );
  }

  function quoteFile(symbol) {
    return path.join(root, "quotes", String(symbol || "").replace(/[^a-z0-9._-]/gi, "_") + ".json");
  }

  function appendQuote(symbol, point) {
    const id = String(symbol || "").toUpperCase();
    const value = Number(point && point.value);
    const day = String((point && point.day) || "").slice(0, 10);
    if (!id || !day || !Number.isFinite(value) || value <= 0) return null;
    const prev = readJson(quoteFile(id), { symbol: id, history: [] });
    const history = Array.isArray(prev.history) ? prev.history.slice() : [];
    const row = {
      day,
      value,
      changePct: Number.isFinite(Number(point.changePct)) ? Number(point.changePct) : null,
      source: point.source || null,
      retrievedAt: point.retrievedAt || new Date().toISOString(),
      receivedAt: point.receivedAt || null,
    };
    const idx = history.findIndex((item) => item && item.day === day);
    if (idx >= 0) history[idx] = row;
    else history.push(row);
    history.sort((a, b) => String(a.day).localeCompare(String(b.day)));
    const trimmed = history.slice(-180);
    writeJson(quoteFile(id), {
      symbol: id,
      history: trimmed,
      updatedAt: new Date().toISOString(),
    });
    return trimmed;
  }

  function loadQuoteHistory(symbol) {
    const raw = readJson(quoteFile(symbol), { history: [] });
    return Array.isArray(raw.history) ? raw.history : [];
  }

  function saveNews(items) {
    writeJson(path.join(root, "news.json"), { updatedAt: new Date().toISOString(), items });
  }

  function loadNews() {
    return readJson(path.join(root, "news.json"), { items: [] });
  }

  function reportPath(dateKey) {
    return path.join(root, "reports", dateKey + ".json");
  }

  function saveReport(report) {
    writeJson(reportPath(report.dateKey), report);
    const idx = readJson(path.join(root, "reports", "index.json"), { dates: [] });
    if (!idx.dates.includes(report.dateKey)) idx.dates.push(report.dateKey);
    idx.dates.sort();
    idx.updatedAt = new Date().toISOString();
    writeJson(path.join(root, "reports", "index.json"), idx);
    return report;
  }

  function loadReport(dateKey) {
    return readJson(reportPath(dateKey), null);
  }

  function listReports() {
    const idx = readJson(path.join(root, "reports", "index.json"), { dates: [] });
    return (idx.dates || [])
      .slice()
      .reverse()
      .map((d) => {
        const r = loadReport(d);
        if (!r) return { dateKey: d, missing: true };
        return {
          dateKey: r.dateKey,
          title: r.title,
          status: r.status,
          weekend: !!r.weekend,
          generatedAt: r.generatedAt,
          mode: r.mode,
          needsReview: !!r.needsReview,
          aiError: (r.ai && r.ai.error) || null,
        };
      });
  }

  function saveJob(job) {
    writeJson(path.join(root, "jobs.json"), job);
  }

  function loadJob() {
    return readJson(path.join(root, "jobs.json"), { runs: {} });
  }

  function pushError(entry) {
    const file = path.join(root, "errors.json");
    const cur = readJson(file, { items: [] });
    cur.items = [{ at: new Date().toISOString(), ...entry }, ...(cur.items || [])].slice(0, 80);
    writeJson(file, cur);
  }

  function loadErrors() {
    return readJson(path.join(root, "errors.json"), { items: [] });
  }

  function bumpUsage(kind) {
    const file = path.join(root, "usage.json");
    const cur = readJson(file, { days: {} });
    const day = new Date().toISOString().slice(0, 10);
    cur.days[day] = cur.days[day] || { http: 0, ai: 0, collect: 0, report: 0 };
    cur.days[day][kind] = (cur.days[day][kind] || 0) + 1;
    const keys = Object.keys(cur.days).sort();
    while (keys.length > 40) {
      delete cur.days[keys.shift()];
    }
    writeJson(file, cur);
  }

  function loadUsage() {
    return readJson(path.join(root, "usage.json"), { days: {} });
  }

  function scenarioFile(email) {
    return path.join(root, "scenarios", safeEmail(email) + ".json");
  }

  function cleanScenario(item, email) {
    const status = item && item.status === "invalidated" ? "invalidated" : "open";
    return {
      id: String((item && item.id) || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 40),
      email: String(email || "").toLowerCase(),
      title: String((item && item.title) || "").slice(0, 180),
      facts: String((item && item.facts) || "").slice(0, 2000),
      invalidation: String((item && item.invalidation) || "").slice(0, 1000),
      status,
      baseline: item && item.baseline && typeof item.baseline === "object" ? item.baseline : null,
      createdAt: (item && item.createdAt) || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  function loadScenarios(email) {
    const raw = readJson(scenarioFile(email), { items: [] });
    return { items: Array.isArray(raw.items) ? raw.items : [] };
  }

  function saveScenarios(email, items) {
    const cleaned = (Array.isArray(items) ? items : [])
      .map((item) => cleanScenario(item, email))
      .filter((item) => item.id && item.title)
      .slice(0, 20);
    const payload = {
      email: String(email || "").toLowerCase(),
      items: cleaned,
      updatedAt: new Date().toISOString(),
    };
    writeJson(scenarioFile(email), payload);
    return payload;
  }

  function loadPlan(email) {
    return readJson(path.join(root, "plans", safeEmail(email) + ".json"), {
      email: String(email || "").toLowerCase(),
      dateKey: null,
      checklist: [],
      hypotheses: "",
      invalidation: "",
      notes: "",
    });
  }

  function savePlan(email, plan) {
    const payload = {
      email: String(email || "").toLowerCase(),
      dateKey: plan.dateKey || null,
      checklist: Array.isArray(plan.checklist) ? plan.checklist.slice(0, 20) : [],
      hypotheses: String(plan.hypotheses || "").slice(0, 4000),
      invalidation: String(plan.invalidation || "").slice(0, 2000),
      notes: String(plan.notes || "").slice(0, 4000),
      updatedAt: new Date().toISOString(),
    };
    writeJson(path.join(root, "plans", safeEmail(email) + ".json"), payload);
    return payload;
  }

  return {
    root,
    loadConfig,
    saveConfig,
    saveSnapshot,
    loadSnapshot,
    appendObservation,
    loadObservation,
    appendQuote,
    loadQuoteHistory,
    saveNews,
    loadNews,
    saveReport,
    loadReport,
    listReports,
    saveJob,
    loadJob,
    pushError,
    loadErrors,
    bumpUsage,
    loadUsage,
    loadPlan,
    savePlan,
    loadScenarios,
    saveScenarios,
  };
}

module.exports = { createDeskStore, readJson, writeJson };
