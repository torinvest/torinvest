/**
 * Graphiques du rapport du matin — or XAUUSD et dollar DXY.
 * Uniquement des cours déjà collectés. Aucune valeur inventée.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { findWorkerQuote } = require("./connectors");

const CHART_SYMBOLS = [
  { id: "XAUUSD", title: "Or", unit: "USD", group: "metals" },
  { id: "DXY", title: "Dollar", unit: "indice", group: "forex" },
];

function parisDay(iso) {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function quoteFromSnapshot(snapshot, symbol) {
  const groups = (snapshot && snapshot.quotes) || {};
  for (const list of Object.values(groups)) {
    const hit = (list || []).find((q) => q && q.symbol === symbol);
    if (hit) return hit;
  }
  const chartQuotes = (snapshot && snapshot.chartQuotes) || {};
  return chartQuotes[symbol] || null;
}

function dxyQuote(worker, retrievedAt) {
  const wq = findWorkerQuote(worker, "DXY");
  if (!wq) {
    return {
      symbol: "DXY",
      ok: false,
      value: null,
      reason: "DXY absent du Worker au moment de la collecte.",
      source: null,
      quoteType: null,
    };
  }
  return {
    symbol: "DXY",
    ok: true,
    value: wq.price,
    previous: wq.previousPrice,
    changePct: wq.changePct,
    source: "worker",
    quoteType: "flux Worker TORINVEST — distinct d'un fixing officiel",
    retrievedAt: retrievedAt || (worker && worker.retrievedAt) || new Date().toISOString(),
    receivedAt: wq.receivedAt || null,
  };
}

function recordChartQuotes(store, snapshot, worker) {
  const gold = quoteFromSnapshot(snapshot, "XAUUSD");
  const dxy = (snapshot && snapshot.chartQuotes && snapshot.chartQuotes.DXY) || dxyQuote(worker);
  const saved = {};
  for (const quote of [gold, dxy]) {
    if (!quote || !quote.ok || !Number.isFinite(Number(quote.value))) continue;
    const day = parisDay(quote.receivedAt || quote.retrievedAt || (snapshot && snapshot.generatedAt));
    store.appendQuote(quote.symbol, {
      day,
      value: Number(quote.value),
      changePct: quote.changePct,
      source: quote.source,
      retrievedAt: quote.retrievedAt,
      receivedAt: quote.receivedAt || null,
    });
    saved[quote.symbol] = quote;
  }
  return saved;
}

function readMacroEdgeCloses(dataDir, symbol) {
  if (!dataDir) return [];
  const file = path.join(dataDir, "macro-edge", "ohlc", String(symbol).toUpperCase() + ".json");
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const bars = Array.isArray(raw.bars) ? raw.bars : [];
    return bars
      .map((bar) => {
        const value = Number(bar && bar.c);
        const day = String((bar && bar.t) || "").slice(0, 10);
        if (!day || !Number.isFinite(value) || value <= 0) return null;
        return { day, value, source: "macro-edge" };
      })
      .filter(Boolean);
  } catch (_) {
    return [];
  }
}

function mergePoints(macroBars, deskHistory) {
  const map = new Map();
  for (const bar of macroBars || []) {
    map.set(bar.day, { day: bar.day, value: bar.value, source: bar.source || "macro-edge" });
  }
  for (const row of deskHistory || []) {
    const value = Number(row && row.value);
    const day = String((row && row.day) || "").slice(0, 10);
    if (!day || !Number.isFinite(value) || value <= 0) continue;
    map.set(day, { day, value, source: row.source || "desk" });
  }
  return Array.from(map.values())
    .sort((a, b) => String(a.day).localeCompare(String(b.day)))
    .slice(-60);
}

function fredDollarPoints(snapshot) {
  const row = ((snapshot && snapshot.macro) || []).find((item) => item && item.id === "dxyFred" && item.ok);
  if (!row || !Array.isArray(row.history)) return [];
  return row.history
    .map((item) => {
      const value = Number(item && item.value);
      const day = String((item && item.date) || "").slice(0, 10);
      if (!day || !Number.isFinite(value)) return null;
      return { day, value, source: row.source || "fred" };
    })
    .filter(Boolean)
    .slice(-60);
}

function buildOneChart(meta, quote, points, extra) {
  const last = quote && quote.ok && Number.isFinite(Number(quote.value)) ? Number(quote.value) : null;
  const drawable = points.length >= 2;
  const chart = {
    id: meta.id,
    title: meta.title,
    symbol: meta.id,
    unit: meta.unit,
    ok: last != null || points.length > 0,
    value: last,
    changePct: quote && Number.isFinite(Number(quote.changePct)) ? Number(quote.changePct) : null,
    source: (quote && quote.source) || (points[points.length - 1] && points[points.length - 1].source) || null,
    quoteType: (quote && quote.quoteType) || null,
    asOf: (quote && (quote.receivedAt || quote.retrievedAt)) || null,
    points,
    drawable,
    seriesLabel: extra.seriesLabel,
    note: extra.note,
    reason: null,
  };
  if (!chart.ok) {
    chart.reason = (quote && quote.reason) || "Donnée indisponible";
  } else if (!drawable) {
    chart.reason = "Historique encore trop court pour tracer la courbe. Le cours du jour reste affiché.";
  }
  return chart;
}

function buildReportCharts(options) {
  const store = options.store;
  const snapshot = options.snapshot || {};
  const dataDir = options.dataDir || (store && store.root ? path.dirname(store.root) : null);
  const charts = [];

  for (const meta of CHART_SYMBOLS) {
    const quote = quoteFromSnapshot(snapshot, meta.id);
    const deskHistory = store && typeof store.loadQuoteHistory === "function" ? store.loadQuoteHistory(meta.id) : [];
    const macroBars = readMacroEdgeCloses(dataDir, meta.id);
    let points = mergePoints(macroBars, deskHistory);
    let seriesLabel =
      meta.id === "XAUUSD"
        ? "Cours XAUUSD collectés par le Desk"
        : "Cours DXY collectés par le Desk";
    let note =
      "Courbe des cours déjà enregistrés. Lecture de contexte, pas un signal de trading.";

    if (macroBars.length && deskHistory.length) {
      seriesLabel += " · historique local Macro Edge complété par le Desk";
    } else if (macroBars.length) {
      seriesLabel = meta.id === "XAUUSD"
        ? "Clôtures XAUUSD déjà stockées par Macro Edge"
        : "Clôtures DXY déjà stockées par Macro Edge";
    }

    if (meta.id === "DXY" && points.length < 2) {
      const fredPoints = fredDollarPoints(snapshot);
      if (fredPoints.length >= 2) {
        points = fredPoints;
        seriesLabel = "Indice dollar FRED DTWEXBGS — distinct du DXY";
        note =
          "Le DXY n’a pas encore assez de cours enregistrés. Cette courbe montre l’indice dollar officiel FRED, déjà collecté. Ce n’est pas le DXY.";
      }
    }

    charts.push(buildOneChart(meta, quote, points, { seriesLabel, note }));
  }
  return charts;
}

module.exports = {
  CHART_SYMBOLS,
  parisDay,
  dxyQuote,
  recordChartQuotes,
  readMacroEdgeCloses,
  mergePoints,
  buildReportCharts,
};
