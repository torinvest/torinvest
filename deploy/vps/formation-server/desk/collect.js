/**
 * Orchestration de collecte Desk V1.
 */
"use strict";

const {
  WORKER_MAP,
  WATCHLIST,
  PHILOSOPHY,
} = require("./config");
const { marketSessions } = require("./sessions");
const connectors = require("./connectors");
const { dxyQuote, recordChartQuotes } = require("./charts");
const { collectEconomicCalendar } = require("./economic-calendar");

function missingQuote(symbol, reason) {
  return {
    symbol,
    ok: false,
    value: null,
    display: "Donnée indisponible",
    reason: reason || "Aucun fournisseur gratuit autorisé actif pour cet actif.",
    quoteType: null,
    source: null,
  };
}

function buildWatchlist(cfg, worker, gecko, fredItems) {
  const groups = cfg.watchlist || WATCHLIST;
  const fredById = {};
  for (const row of fredItems || []) {
    if (row && row.id) fredById[row.id] = row;
  }
  const geckoBySym = {};
  if (gecko && gecko.ok) {
    for (const it of gecko.items || []) {
      if (it.symbol) geckoBySym[it.symbol] = it;
    }
  }
  const out = {};
  for (const [group, symbols] of Object.entries(groups)) {
    out[group] = [];
    for (const sym of symbols) {
      const workerSym = WORKER_MAP[sym];
      const wq = workerSym ? connectors.findWorkerQuote(worker, workerSym) : null;
      if (wq) {
        out[group].push({
          symbol: sym,
          ok: true,
          value: wq.price,
          previous: wq.previousPrice,
          changePct: wq.changePct,
          source: "worker",
          quoteType: "flux Worker TORINVEST — distinct d'un fixing officiel",
          retrievedAt: worker.retrievedAt,
        });
        continue;
      }
      if (group === "crypto" && geckoBySym[sym] && geckoBySym[sym].ok) {
        const g = geckoBySym[sym];
        out[group].push({
          symbol: sym,
          ok: true,
          value: g.value,
          changePct: g.changePct,
          source: "coingecko",
          quoteType: g.quoteType,
          retrievedAt: g.retrievedAt,
        });
        continue;
      }
      const rateMap = {
        US02Y: "us2y",
        US05Y: "us5y",
        US10Y: "us10y",
        US30Y: "us30y",
        REAL10Y: "real10y",
        T10Y2Y: "spread10y2y",
      };
      if (rateMap[sym] && fredById[rateMap[sym]] && fredById[rateMap[sym]].ok) {
        const f = fredById[rateMap[sym]];
        out[group].push({
          symbol: sym,
          ok: true,
          value: f.value,
          source: f.source,
          quoteType: f.quoteType,
          period: f.period,
          retrievedAt: f.retrievedAt,
        });
        continue;
      }
      let reason = "Connecteur désactivé ou actif absent du Worker.";
      if (sym === "GBPJPY" || sym === "AUDJPY") {
        reason = "Pas dans le Worker actuel. Option : croiser BCE/Frankfurter ou activer un fournisseur FX autorisé.";
      } else if (sym === "COPPER") {
        reason = "Cuivre absent du Worker. Options : FRED PCOPPUSDM (mensuel) ou contrat COMEX via fournisseur autorisé.";
      } else if (sym === "TTF") {
        reason = "TTF européen : pas de source gratuite stable branchée. EIA/ICE nécessitent licence ou clé.";
      } else if (group === "crypto") {
        reason = "Hors Worker et CoinGecko n'a pas renvoyé de prix.";
      }
      out[group].push(missingQuote(sym, reason));
    }
  }
  return out;
}

function collectMissing(snapshot) {
  const missing = [];
  for (const row of snapshot.macro || []) {
    if (!row.ok) missing.push({ id: row.id || row.series, label: row.label, reason: row.error });
  }
  for (const group of Object.values(snapshot.quotes || {})) {
    for (const q of group) {
      if (!q.ok) missing.push({ id: q.symbol, label: q.symbol, reason: q.reason });
    }
  }
  return missing;
}

function parisDateKey(now) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(now || new Date());
}

function shiftDateKey(dateKey, days) {
  const stamp = Date.parse(dateKey + "T12:00:00Z") + days * 86400000;
  return new Date(stamp).toISOString().slice(0, 10);
}

async function collectChronosEvents(dataDir, now) {
  try {
    const { createChronosStore } = require("../chronos/store");
    const store = createChronosStore(dataDir);
    if (typeof store.loadEventsForYear !== "function") {
      return { ok: false, source: "chronos", items: [], error: "API Chronos non listable depuis le Desk" };
    }
    const today = parisDateKey(now);
    const from = shiftDateKey(today, -1);
    const to = shiftDateKey(today, 7);
    const years = Array.from(new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))]));
    const events = [];
    years.forEach((year) => {
      (store.loadEventsForYear(year) || []).forEach((event) => {
        const date = String((event && event.date) || "").slice(0, 10);
        if (date >= from && date <= to) {
          events.push({
            id: event.id,
            title: event.title,
            date,
            region: event.region || null,
            source: "chronos",
          });
        }
      });
    });
    events.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    return { ok: true, source: "chronos", items: events.slice(0, 12), today };
  } catch (e) {
    return { ok: false, source: "chronos", items: [], error: e.message };
  }
}

async function refreshQuotes(options) {
  const dataDir = options.dataDir;
  const store = options.store;
  const snapshot = store.loadSnapshot();
  if (!snapshot) return null;
  const cfg = store.loadConfig();
  const providers = cfg.providers || {};
  const worker = providers.worker && providers.worker.enabled !== false
    ? await connectors.fetchWorkerBlocks(dataDir)
    : { ok: false, error: "worker disabled" };
  const gecko = await connectors.fetchCoinGecko(
    dataDir,
    !providers.coingecko || providers.coingecko.enabled !== false,
    cfg.extraCrypto || []
  );
  snapshot.quotes = buildWatchlist(cfg, worker, gecko, snapshot.macro || []);
  const goldQuote = (snapshot.quotes.metals || []).find((q) => q && q.symbol === "XAUUSD") || null;
  snapshot.chartQuotes = {
    XAUUSD: goldQuote,
    DXY: worker && worker.ok ? dxyQuote(worker, worker.retrievedAt) : dxyQuote(null),
  };
  snapshot.sessions = marketSessions(new Date());
  snapshot.quotesAt = new Date().toISOString();
  snapshot.missing = collectMissing(snapshot);
  recordChartQuotes(store, snapshot, worker);
  store.saveSnapshot(snapshot);
  return snapshot;
}

async function runCollect(options) {
  const dataDir = options.dataDir;
  const store = options.store;
  const cfg = store.loadConfig();
  const providers = cfg.providers || {};
  const started = new Date().toISOString();
  store.bumpUsage("collect");

  const sessions = marketSessions(new Date());
  const worker = providers.worker && providers.worker.enabled !== false
    ? await connectors.fetchWorkerBlocks(dataDir)
    : { ok: false, error: "worker disabled" };
  const fred = await connectors.fetchAllFred(
    dataDir,
    (!providers.fredCsv || providers.fredCsv.enabled !== false) ||
      (!providers.fredApi || providers.fredApi.enabled !== false)
  );
  const nyfed = await connectors.fetchNyFed(dataDir, !providers.nyfed || providers.nyfed.enabled !== false);
  const treasury = await connectors.fetchTreasury(
    dataDir,
    !providers.treasury || providers.treasury.enabled !== false
  );
  const yields = await connectors.fetchTreasuryYields(
    dataDir,
    !providers.treasury || providers.treasury.enabled !== false
  );
  const ecb = await connectors.fetchEcbFx(dataDir, !providers.ecb || providers.ecb.enabled !== false);
  const frankfurter = await connectors.fetchFrankfurter(
    dataDir,
    !providers.frankfurter || providers.frankfurter.enabled !== false
  );
  const gecko = await connectors.fetchCoinGecko(
    dataDir,
    !providers.coingecko || providers.coingecko.enabled !== false,
    cfg.extraCrypto || []
  );
  const rss = await connectors.fetchRss(dataDir, !providers.rss || providers.rss.enabled !== false);
  const chronos = await collectChronosEvents(dataDir);
  const economic = await collectEconomicCalendar(dataDir);
  const eiaKey = String(process.env.EIA_API_KEY || "").trim();
  const eia = await connectors.fetchEia(
    dataDir,
    !!eiaKey || !providers.eia || providers.eia.enabled !== false
  );

  const macro = [];
  for (const row of fred.items || []) macro.push(row);
  for (const row of nyfed.items || []) macro.push(row);
  for (const row of treasury.items || []) macro.push(row);
  for (const row of yields.items || []) {
    const idx = macro.findIndex((m) => m && m.id === row.id);
    if (idx >= 0) {
      if (row.ok) macro[idx] = row;
    } else {
      macro.push(row);
    }
  }
  for (const row of ecb.items || []) macro.push(row);
  for (const row of eia.items || []) macro.push(row);

  for (const row of macro) {
    if (row && row.ok && row.id) store.appendObservation(row.id, row);
  }

  if (rss.ok) store.saveNews(rss.items || []);

  const quotes = buildWatchlist(cfg, worker, gecko, macro);
  const goldQuote = (quotes.metals || []).find((q) => q && q.symbol === "XAUUSD") || null;
  const chartQuotes = {
    XAUUSD: goldQuote,
    DXY: worker && worker.ok ? dxyQuote(worker, worker.retrievedAt) : dxyQuote(null),
  };
  const providerStatus = [
    { id: "worker", ok: !!worker.ok, error: worker.error || null, updatedAt: worker.updatedAt || worker.retrievedAt },
    { id: "fred", ok: !!fred.ok, error: fred.error || null, okCount: fred.okCount, total: fred.total },
    { id: "nyfed", ok: !!nyfed.ok, error: nyfed.error || null },
    { id: "treasury", ok: !!treasury.ok, error: treasury.error || null },
    { id: "treasury-yields", ok: !!yields.ok, error: yields.error || null },
    { id: "ecb", ok: !!ecb.ok, error: ecb.error || null },
    { id: "frankfurter", ok: !!frankfurter.ok, error: frankfurter.error || null },
    { id: "coingecko", ok: !!gecko.ok, error: gecko.error || null },
    { id: "rss", ok: !!rss.ok, error: rss.error || null, feeds: rss.feeds || [] },
    { id: "chronos", ok: !!chronos.ok, error: chronos.error || null },
    {
      id: "calendar",
      ok: !!economic.ok,
      error: economic.ok ? null : "calendrier économique indisponible",
      sources: economic.sources || [],
    },
    { id: "yahoo", ok: false, disabled: true, error: "désactivé (ToS)" },
    {
      id: "eia",
      ok: !!eia.ok,
      disabled: !!eia.disabled,
      error: eia.error || null,
      okCount: eia.okCount,
      total: eia.total,
    },
    { id: "cftc", ok: false, disabled: true, error: "COT non activé (challenge / licence)" },
    { id: "bls", ok: false, disabled: true, error: "BLS souvent 403 — CPI via FRED" },
  ];

  const snapshot = {
    generatedAt: new Date().toISOString(),
    startedAt: started,
    philosophy: PHILOSOPHY,
    sessions,
    quotes,
    chartQuotes,
    macro,
    news: rss.items || [],
    calendar: (economic.items || []).concat(chronos.items || []),
    calendarSources: economic.sources || [],
    frankfurter: frankfurter.ok ? { date: frankfurter.period, rates: frankfurter.rates } : null,
    providers: providerStatus,
    sources: {
      worker: worker.ok,
      fred: fred.okCount || 0,
      news: (rss.items || []).length,
    },
  };
  snapshot.missing = collectMissing(snapshot);
  snapshot.ok = providerStatus.some((p) => p.ok);
  recordChartQuotes(store, snapshot, worker);
  try {
    const japan = require("./japan-intel");
    const raw = await japan.collectJapan(dataDir);
    snapshot.japanCollectedAt = raw.collectedAt;
    snapshot.japanGaps = raw.gaps || [];
  } catch (e) {
    snapshot.japanCollectedAt = null;
    snapshot.japanGaps = [String(e && e.message ? e.message : e)];
  }
  store.saveSnapshot(snapshot);
  if (!snapshot.ok) {
    store.pushError({ kind: "collect", message: "Aucun fournisseur OK", providers: providerStatus });
  }
  return snapshot;
}

module.exports = { runCollect, refreshQuotes, buildWatchlist, collectMissing, collectChronosEvents, collectEconomicCalendar };
