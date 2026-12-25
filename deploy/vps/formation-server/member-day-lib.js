/**
 * Agrégat membre : journée, semaine, fiche coaching des 5 derniers trades.
 * Lit uniquement les fichiers du compte demandé.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const REVIEW_LABELS = [
  "Setup / plan respecté ?",
  "Erreur de process (si oui) ?",
  "Correctif pour la prochaine fois ?",
];

function parisDateKey(now) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now || new Date());
}

function parisWeekday(now) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", weekday: "short" }).format(now || new Date());
}

function shiftDateKey(dateKey, days) {
  const stamp = Date.parse(dateKey + "T12:00:00Z") + days * 86400000;
  return new Date(stamp).toISOString().slice(0, 10);
}

function weekBounds(dateKey) {
  const noon = new Date(dateKey + "T12:00:00Z");
  const day = noon.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = shiftDateKey(dateKey, mondayOffset);
  return { from: monday, to: shiftDateKey(monday, 6) };
}

function safeEmailFile(email) {
  return String(email || "guest").replace(/[^a-z0-9@._-]/gi, "_");
}

function emailSlug(email) {
  return String(email || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9@._+-]/g, "_");
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (_) {
    return fallback;
  }
}

function loadModuleOrder() {
  const candidates = [
    path.join(__dirname, "course-module-order.json"),
    path.join(__dirname, "..", "formation-server", "course-module-order.json"),
  ];
  for (const file of candidates) {
    const rows = readJson(file, null);
    if (Array.isArray(rows) && rows.length) return rows;
  }
  return [];
}

function readProgress(dataDir, email) {
  const raw = readJson(path.join(dataDir, "progress", safeEmailFile(email) + ".json"), {});
  return raw.modules || raw || {};
}

function readTrades(dataDir, email) {
  const raw = readJson(path.join(dataDir, "journal-trades", emailSlug(email), "trades.json"), { trades: [] });
  return Array.isArray(raw.trades) ? raw.trades : [];
}

function isoToParisDate(iso) {
  if (!iso) return "";
  const text = String(iso);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text.slice(0, 10);
  return parisDateKey(date);
}

function tradeDate(trade) {
  return isoToParisDate(trade.openedAt) || isoToParisDate(trade.createdAt) || isoToParisDate(trade.updatedAt);
}

function moduleHref(entry) {
  if (!entry || !entry.file) return "/course/index.html";
  return "/course/" + entry.file;
}

function nextModule(progress) {
  const order = loadModuleOrder();
  for (const entry of order) {
    const row = progress[entry.id];
    if (!row || row.completed !== true) {
      return {
        id: entry.id,
        file: entry.file,
        href: moduleHref(entry),
        started: !!(row && (Number(row.stepsDone) || 0) > 0),
        stepsDone: row ? Number(row.stepsDone) || 0 : 0,
        totalSteps: row ? Number(row.totalSteps) || 0 : 0,
      };
    }
  }
  return null;
}

function journalToday(trades, dateKey) {
  const todays = trades.filter((trade) => tradeDate(trade) === dateKey || isoToParisDate(trade.updatedAt) === dateKey);
  return {
    done: todays.length > 0,
    count: todays.length,
    last: todays[0]
      ? { id: todays[0].id, symbol: todays[0].symbol, setup: todays[0].setup || "", moduleId: todays[0].moduleId || "" }
      : null,
  };
}

function inRange(dateKey, from, to) {
  return dateKey && dateKey >= from && dateKey <= to;
}

function countPhrases(values) {
  const counts = new Map();
  values.forEach((value) => {
    const text = String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    if (text.length < 8) return;
    const key = text.slice(0, 80);
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return Array.from(counts.entries())
    .filter((entry) => entry[1] >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map((entry) => ({ text: entry[0], count: entry[1] }));
}

function weeklyReview(dataDir, email, now) {
  const dateKey = parisDateKey(now);
  const bounds = weekBounds(dateKey);
  const progress = readProgress(dataDir, email);
  const trades = readTrades(dataDir, email);
  const validated = [];
  Object.keys(progress).forEach((id) => {
    const row = progress[id];
    if (!row || row.completed !== true) return;
    const updated = isoToParisDate(row.updated);
    if (inRange(updated, bounds.from, bounds.to)) validated.push({ id, updated });
  });
  validated.sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
  const weekTrades = trades.filter((trade) => inRange(tradeDate(trade), bounds.from, bounds.to));
  const errors = countPhrases(weekTrades.map((trade) => trade.review && trade.review.q2));
  const tagCounts = new Map();
  weekTrades.forEach((trade) => {
    (trade.tags || []).forEach((tag) => {
      const key = String(tag || "").trim().toLowerCase();
      if (!key) return;
      tagCounts.set(key, (tagCounts.get(key) || 0) + 1);
    });
  });
  const repeatedTags = Array.from(tagCounts.entries())
    .filter((entry) => entry[1] >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map((entry) => ({ text: entry[0], count: entry[1] }));
  const losing = weekTrades.filter((trade) => Number(trade.pnl) < 0 && trade.moduleId);
  const moduleCounts = new Map();
  losing.forEach((trade) => {
    moduleCounts.set(trade.moduleId, (moduleCounts.get(trade.moduleId) || 0) + 1);
  });
  const resumeFromLoss = Array.from(moduleCounts.entries()).sort((a, b) => b[1] - a[1])[0];
  const upcoming = nextModule(progress);
  const resume = resumeFromLoss
    ? { id: resumeFromLoss[0], reason: "Module lié aux trades négatifs de la semaine." }
    : upcoming
      ? { id: upcoming.id, reason: "Prochain module pas encore validé." }
      : { id: "", reason: "Parcours ÉLITE validé. Reprends le module le moins solide de la semaine." };
  return {
    sunday: parisWeekday(now) === "Sun",
    from: bounds.from,
    to: bounds.to,
    validated,
    trades: weekTrades.map((trade) => ({
      id: trade.id,
      symbol: trade.symbol,
      setup: trade.setup || "",
      pnl: trade.pnl,
      moduleId: trade.moduleId || "",
      date: tradeDate(trade),
    })),
    tradeCount: weekTrades.length,
    errors,
    repeatedTags,
    resume,
  };
}

function coachingPrep(dataDir, email) {
  const trades = readTrades(dataDir, email)
    .slice()
    .sort((a, b) => String(b.openedAt || b.updatedAt || "").localeCompare(String(a.openedAt || a.updatedAt || "")))
    .slice(0, 5)
    .map((trade) => ({
      id: trade.id,
      symbol: trade.symbol,
      side: trade.side,
      status: trade.status,
      setup: trade.setup || "",
      timeframe: trade.timeframe || "",
      moduleId: trade.moduleId || "",
      openedAt: trade.openedAt || "",
      pnl: trade.pnl,
      pnlUnit: trade.pnlUnit || "",
      notes: trade.notes || "",
      review: [
        { label: REVIEW_LABELS[0], answer: (trade.review && trade.review.q1) || "" },
        { label: REVIEW_LABELS[1], answer: (trade.review && trade.review.q2) || "" },
        { label: REVIEW_LABELS[2], answer: (trade.review && trade.review.q3) || "" },
      ],
      images: (trade.images || []).map((img) => ({
        id: img.id,
        file: img.file,
        caption: img.caption || "",
        url: "/api/journal-trades/" + encodeURIComponent(trade.id) + "/media/" + encodeURIComponent(img.file),
      })),
    }));
  return { trades, count: trades.length };
}

function dayBrief(dataDir, email, now) {
  const dateKey = parisDateKey(now);
  const progress = readProgress(dataDir, email);
  const trades = readTrades(dataDir, email);
  return {
    dateKey,
    nextModule: nextModule(progress),
    journal: journalToday(trades, dateKey),
    week: weeklyReview(dataDir, email, now),
  };
}

module.exports = {
  parisDateKey,
  weekBounds,
  dayBrief,
  weeklyReview,
  coachingPrep,
  nextModule,
  REVIEW_LABELS,
};
