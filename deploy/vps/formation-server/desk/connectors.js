/**
 * Connecteurs indépendants — une source = une fonction.
 * En cas d'échec : { ok:false, error } sans inventer de valeur.
 */
"use strict";

const { getCache, setCache, getText, getJson, sleep } = require("./http");
const { FRED_SERIES, CACHE_TTL_MS, COINGECKO_MAP } = require("./config");

function unavailable(source, reason) {
  return {
    ok: false,
    source,
    validity: "unavailable",
    error: String(reason || "indisponible"),
    retrievedAt: new Date().toISOString(),
  };
}

function obs(fields) {
  return {
    ok: true,
    validity: "ok",
    retrievedAt: new Date().toISOString(),
    ...fields,
  };
}

function workerBase() {
  return String(
    process.env.FORGE_WORKER_URL ||
      process.env.WORKER_URL ||
      "https://morning-hall-d8f6.onzerimes.workers.dev"
  )
    .trim()
    .replace(/\/$/, "");
}

async function fetchWorkerBlocks(dataDir) {
  const ttl = CACHE_TTL_MS.worker;
  const cached = getCache(dataDir, "worker-blocks", ttl);
  if (cached) return cached;
  try {
    const data = await getJson(workerBase() + "/market/blocks");
    if (!data || data.ok === false) throw new Error("worker payload invalid");
    const out = {
      ok: true,
      source: "worker",
      quoteType: "flux Worker TORINVEST (peut différer d'un fixing officiel)",
      updatedAt: data.updatedAt || new Date().toISOString(),
      blocks: data.blocks || {},
      retrievedAt: new Date().toISOString(),
    };
    setCache(dataDir, "worker-blocks", out);
    return out;
  } catch (e) {
    return unavailable("worker", e.message);
  }
}

function findWorkerQuote(blocksPayload, symbol) {
  if (!blocksPayload || !blocksPayload.ok) return null;
  const want = String(symbol || "").toUpperCase();
  const blocks = blocksPayload.blocks || {};
  for (const group of Object.keys(blocks)) {
    const g = blocks[group];
    if (g && g[want] && Number.isFinite(Number(g[want].price))) {
      return {
        symbol: want,
        price: Number(g[want].price),
        previousPrice: Number.isFinite(Number(g[want].previousPrice))
          ? Number(g[want].previousPrice)
          : null,
        changePct: Number.isFinite(Number(g[want].changePct)) ? Number(g[want].changePct) : null,
        receivedAt: g[want].receivedAt || null,
        group,
      };
    }
  }
  return null;
}

function parseFredCsv(csv) {
  const lines = String(csv || "")
    .trim()
    .split(/\r?\n/);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",");
    if (parts.length < 2) continue;
    const date = parts[0].trim();
    const v = parseFloat(parts[1]);
    if (!date || !Number.isFinite(v)) continue;
    rows.push({ date, value: v });
  }
  return rows;
}

async function fetchFredSeries(dataDir, meta) {
  const ttl = CACHE_TTL_MS.fred;
  const cacheKey = "fred-" + meta.series;
  const cached = getCache(dataDir, cacheKey, ttl);
  if (cached) return cached;
  const apiKey = String(process.env.FRED_API_KEY || "").trim();
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    let rows = [];
    let source = "fred-csv";
    if (apiKey) {
      const params = new URLSearchParams({
        series_id: meta.series,
        api_key: apiKey,
        file_type: "json",
        sort_order: "asc",
        observation_start: "2018-01-01",
      });
      const data = await getJson(
        "https://api.stlouisfed.org/fred/series/observations?" + params.toString()
      );
      rows = (data.observations || [])
        .map((o) => ({ date: o.date, value: parseFloat(o.value) }))
        .filter((r) => Number.isFinite(r.value));
      source = "fred-api";
    } else {
      const csv = await getText(
        "https://fred.stlouisfed.org/graph/fredgraph.csv?id=" + encodeURIComponent(meta.series)
      );
      if (/<html/i.test(csv)) throw new Error("FRED CSV blocked or HTML");
      rows = parseFredCsv(csv);
    }
    if (!rows.length) throw new Error("FRED empty " + meta.series);
    const last = rows[rows.length - 1];
    const prev = rows.length > 1 ? rows[rows.length - 2] : null;
    const out = obs({
      id: meta.id,
      label: meta.label,
      series: meta.series,
      value: last.value,
      previous: prev ? prev.value : null,
      unit: meta.unit,
      period: last.date,
      publishedAt: last.date,
      source,
      sourceUrl: "https://fred.stlouisfed.org/series/" + meta.series,
      quoteType: "série officielle / dernière observation publiée (pas un tick live)",
      history: rows.slice(-90),
      theme: meta.theme,
    });
    setCache(dataDir, cacheKey, out);
    return out;
  } catch (e) {
    lastErr = e;
    await sleep(700 * attempt);
  }
  }
  return unavailable("fred:" + meta.series, lastErr && lastErr.message);
}

async function fetchAllFred(dataDir, enabled) {
  if (!enabled) return { ok: false, items: [], error: "provider disabled" };
  const items = [];
  for (const meta of FRED_SERIES) {
    const row = await fetchFredSeries(dataDir, meta);
    items.push(row.ok ? row : { ...row, id: meta.id, label: meta.label, series: meta.series });
    await sleep(900);
  }
  const okCount = items.filter((x) => x.ok).length;
  return { ok: okCount > 0, source: "fred", items, okCount, total: items.length };
}

async function fetchNyFed(dataDir, enabled) {
  if (!enabled) return unavailable("nyfed", "provider disabled");
  const cached = getCache(dataDir, "nyfed", CACHE_TTL_MS.nyfed);
  if (cached) return cached;
  const out = { ok: true, source: "nyfed", items: [], retrievedAt: new Date().toISOString() };
  try {
    const sofr = await getJson("https://markets.newyorkfed.org/api/rates/secured/sofr/last/1.json");
    const row = sofr && sofr.refRates && sofr.refRates[0];
    if (row && Number.isFinite(Number(row.percentRate))) {
      out.items.push(
        obs({
          id: "sofr",
          label: "SOFR",
          value: Number(row.percentRate),
          unit: "%",
          period: row.effectiveDate,
          publishedAt: row.effectiveDate,
          source: "nyfed",
          sourceUrl: "https://markets.newyorkfed.org/",
          quoteType: "fixing officiel NY Fed",
        })
      );
    }
  } catch (e) {
    out.items.push({ ...unavailable("nyfed-sofr", e.message), id: "sofr", label: "SOFR" });
  }
  try {
    const rrp = await getJson(
      "https://markets.newyorkfed.org/api/rp/reverserepo/all/results/last/1.json"
    );
    const op = rrp && rrp.repo && rrp.repo.operations && rrp.repo.operations[0];
    const amt = op ? Number(op.totalAmtAccepted != null ? op.totalAmtAccepted : op.totalAmtSubmitted) : NaN;
    if (op && Number.isFinite(amt)) {
      out.items.push(
        obs({
          id: "rrp",
          label: "Reverse Repo NY Fed",
          value: amt / 1e9,
          unit: "Md USD",
          period: op.operationDate,
          publishedAt: op.operationDate,
          source: "nyfed",
          sourceUrl: "https://markets.newyorkfed.org/api/rp/reverserepo/all/results/last/1.json",
          quoteType: "résultat d'opération officiel",
        })
      );
    }
  } catch (e) {
    out.items.push({ ...unavailable("nyfed-rrp", e.message), id: "rrp", label: "Reverse Repo" });
  }
  out.ok = out.items.some((x) => x.ok);
  setCache(dataDir, "nyfed", out);
  return out;
}

async function fetchTreasury(dataDir, enabled) {
  if (!enabled) return unavailable("treasury", "provider disabled");
  const cached = getCache(dataDir, "treasury", CACHE_TTL_MS.treasury);
  if (cached) return cached;
  const items = [];
  try {
    const tga = await getJson(
      "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/dts/operating_cash_balance?sort=-record_date&page%5Bsize%5D=8"
    );
    const rows = Array.isArray(tga.data) ? tga.data : [];
    const open = rows.find((r) => /Opening Balance/i.test(String(r.account_type || "")));
    const close = rows.find((r) => /Closing Balance/i.test(String(r.account_type || "")));
    const pick = close || open || rows[0];
    const rawVal = pick
      ? pick.close_today_bal && pick.close_today_bal !== "null"
        ? pick.close_today_bal
        : pick.open_today_bal
      : null;
    const value = Number(rawVal);
    if (pick && Number.isFinite(value)) {
      items.push(
        obs({
          id: "tga",
          label: "TGA (Daily Treasury Statement)",
          value,
          unit: "M USD",
          period: pick.record_date,
          publishedAt: pick.record_date,
          source: "treasury-fiscaldata",
          sourceUrl: "https://fiscaldata.treasury.gov/",
          quoteType: "donnée officielle quotidienne Treasury",
        })
      );
    } else {
      items.push({ ...unavailable("treasury-tga", "solde TGA introuvable"), id: "tga", label: "TGA" });
    }
  } catch (e) {
    items.push({ ...unavailable("treasury-tga", e.message), id: "tga", label: "TGA" });
  }
  try {
    const debt = await getJson(
      "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page%5Bsize%5D=1"
    );
    const row = debt && debt.data && debt.data[0];
    const value = row ? Number(row.tot_pub_debt_out_amt) : NaN;
    if (row && Number.isFinite(value)) {
      items.push(
        obs({
          id: "usDebt",
          label: "Dette publique US",
          value,
          unit: "USD",
          period: row.record_date,
          publishedAt: row.record_date,
          source: "treasury-fiscaldata",
          sourceUrl: "https://fiscaldata.treasury.gov/",
          quoteType: "donnée officielle Treasury",
        })
      );
    }
  } catch (e) {
    items.push({ ...unavailable("treasury-debt", e.message), id: "usDebt", label: "Dette US" });
  }
  const out = {
    ok: items.some((x) => x.ok),
    source: "treasury",
    items,
    retrievedAt: new Date().toISOString(),
  };
  setCache(dataDir, "treasury", out);
  return out;
}

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      q = !q;
      continue;
    }
    if (ch === "," && !q) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function parseEcbCsv(csv) {
  const lines = String(csv || "")
    .trim()
    .split(/\r?\n/);
  if (lines.length < 2) return null;
  const header = splitCsvLine(lines[0]);
  const idxPeriod = header.indexOf("TIME_PERIOD");
  const idxVal = header.indexOf("OBS_VALUE");
  const last = splitCsvLine(lines[lines.length - 1]);
  const value = parseFloat(last[idxVal]);
  const period = last[idxPeriod];
  if (!period || !Number.isFinite(value)) return null;
  return { period, value };
}

function parseTreasuryCsv(csv) {
  const lines = String(csv || "")
    .trim()
    .split(/\r?\n/);
  if (lines.length < 2) return [];
  const header = splitCsvLine(lines[0]).map((h) => h.replace(/"/g, "").trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const rec = {};
    header.forEach((h, idx) => {
      rec[h] = cols[idx];
    });
    rows.push(rec);
  }
  return rows;
}

function mdyToIso(mdy) {
  const m = String(mdy || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return String(mdy || "");
  return m[3] + "-" + m[1].padStart(2, "0") + "-" + m[2].padStart(2, "0");
}

async function fetchTreasuryYields(dataDir, enabled) {
  if (!enabled) return unavailable("treasury-yields", "provider disabled");
  const cached = getCache(dataDir, "treasury-yields", CACHE_TTL_MS.treasury);
  if (cached) return cached;
  const year = new Date().getUTCFullYear();
  const items = [];
  try {
    const nom = await getText(
      "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/" +
        year +
        "/all?type=daily_treasury_yield_curve&field_tdr_date_value=" +
        year +
        "&page&_format=csv"
    );
    const rows = parseTreasuryCsv(nom);
    const last = rows[0];
    if (!last) throw new Error("yield curve empty");
    const period = mdyToIso(last.Date);
    const map = [
      ["us2y", "2 Yr", "US 2Y Treasury", "US02Y"],
      ["us5y", "5 Yr", "US 5Y Treasury", "US05Y"],
      ["us10y", "10 Yr", "US 10Y Treasury", "US10Y"],
      ["us30y", "30 Yr", "US 30Y Treasury", "US30Y"],
    ];
    for (const [id, col, label] of map) {
      const value = parseFloat(last[col]);
      if (Number.isFinite(value)) {
        items.push(
          obs({
            id,
            label,
            value,
            unit: "%",
            period,
            publishedAt: period,
            source: "us-treasury-yield-curve",
            sourceUrl: "https://home.treasury.gov/resource-center/data-chart-center/interest-rates",
            quoteType: "rendement quotidien officiel Treasury (pas un tick live)",
          })
        );
      }
    }
    const y2 = parseFloat(last["2 Yr"]);
    const y10 = parseFloat(last["10 Yr"]);
    if (Number.isFinite(y2) && Number.isFinite(y10)) {
      items.push(
        obs({
          id: "spread10y2y",
          label: "Spread 10Y-2Y (Treasury)",
          value: Number((y10 - y2).toFixed(3)),
          unit: "pp",
          period,
          publishedAt: period,
          source: "us-treasury-yield-curve",
          quoteType: "calcul déterministe sur courbe officielle",
        })
      );
    }
  } catch (e) {
    items.push({ ...unavailable("treasury-yields", e.message), id: "us10y", label: "US 10Y Treasury" });
  }
  try {
    const real = await getText(
      "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/" +
        year +
        "/all?type=daily_treasury_real_yield_curve&field_tdr_date_value=" +
        year +
        "&page&_format=csv"
    );
    const rows = parseTreasuryCsv(real);
    const last = rows[0];
    const value = last ? parseFloat(last["10 YR"]) : NaN;
    if (last && Number.isFinite(value)) {
      items.push(
        obs({
          id: "real10y",
          label: "US 10Y réel Treasury",
          value,
          unit: "%",
          period: mdyToIso(last.Date),
          publishedAt: mdyToIso(last.Date),
          source: "us-treasury-real-yield",
          sourceUrl: "https://home.treasury.gov/resource-center/data-chart-center/interest-rates",
          quoteType: "rendement réel quotidien officiel Treasury",
        })
      );
    }
  } catch (e) {
    items.push({ ...unavailable("treasury-real", e.message), id: "real10y", label: "US 10Y réel" });
  }
  const out = {
    ok: items.some((x) => x.ok),
    source: "treasury-yields",
    items,
    retrievedAt: new Date().toISOString(),
  };
  setCache(dataDir, "treasury-yields", out);
  return out;
}

async function fetchEcbFx(dataDir, enabled) {
  if (!enabled) return unavailable("ecb", "provider disabled");
  const cached = getCache(dataDir, "ecb-fx", CACHE_TTL_MS.ecb);
  if (cached) return cached;
  const pairs = [
    { id: "EURUSD", key: "D.USD.EUR.SP00.A", label: "EURUSD BCE (USD pour 1 EUR)" },
    { id: "EURJPY", key: "D.JPY.EUR.SP00.A", label: "EURJPY BCE" },
    { id: "EURGBP", key: "D.GBP.EUR.SP00.A", label: "EURGBP BCE" },
  ];
  const items = [];
  for (const p of pairs) {
    try {
      const csv = await getText(
        "https://data-api.ecb.europa.eu/service/data/EXR/" +
          p.key +
          "?lastNObservations=1&format=csvdata"
      );
      const parsed = parseEcbCsv(csv);
      if (!parsed) throw new Error("ECB parse");
      items.push(
        obs({
          id: "ecb-" + p.id,
          label: p.label,
          value: parsed.value,
          unit: "fx",
          period: parsed.period,
          publishedAt: parsed.period,
          source: "ecb",
          sourceUrl: "https://data.ecb.europa.eu/",
          quoteType: "taux de référence BCE 14h15 CET — pas un cours live",
        })
      );
    } catch (e) {
      items.push({ ...unavailable("ecb-" + p.id, e.message), id: "ecb-" + p.id, label: p.label });
    }
    await sleep(200);
  }
  const out = { ok: items.some((x) => x.ok), source: "ecb", items, retrievedAt: new Date().toISOString() };
  setCache(dataDir, "ecb-fx", out);
  return out;
}

async function fetchFrankfurter(dataDir, enabled) {
  if (!enabled) return unavailable("frankfurter", "provider disabled");
  const cached = getCache(dataDir, "frankfurter", CACHE_TTL_MS.frankfurter);
  if (cached) return cached;
  try {
    const data = await getJson(
      "https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,JPY,CHF,CAD,AUD,NZD"
    );
    const out = obs({
      id: "frankfurter-usd",
      source: "frankfurter",
      sourceUrl: "https://www.frankfurter.app/",
      period: data.date,
      publishedAt: data.date,
      quoteType: "taux de référence BCE via Frankfurter (quotidien)",
      rates: data.rates || {},
      value: data.rates && data.rates.EUR,
      unit: "EUR per USD",
      label: "Frankfurter USD",
    });
    setCache(dataDir, "frankfurter", out);
    return out;
  } catch (e) {
    return unavailable("frankfurter", e.message);
  }
}

async function fetchCoinGecko(dataDir, enabled, extraIds) {
  if (!enabled) return unavailable("coingecko", "provider disabled");
  const cached = getCache(dataDir, "coingecko", CACHE_TTL_MS.coingecko);
  if (cached) return cached;
  const map = Object.assign({}, COINGECKO_MAP);
  for (const id of extraIds || []) {
    if (id) map[String(id).toUpperCase()] = String(id).toLowerCase();
  }
  const ids = Array.from(new Set(Object.values(map)));
  try {
    const data = await getJson(
      "https://api.coingecko.com/api/v3/simple/price?ids=" +
        ids.join(",") +
        "&vs_currencies=usd&include_24hr_change=true"
    );
    const items = [];
    for (const [sym, geckoId] of Object.entries(map)) {
      const row = data[geckoId];
      if (row && Number.isFinite(Number(row.usd))) {
        items.push(
          obs({
            id: "cg-" + sym,
            symbol: sym,
            label: sym,
            value: Number(row.usd),
            changePct: Number.isFinite(Number(row.usd_24h_change)) ? Number(row.usd_24h_change) : null,
            unit: "USD",
            period: new Date().toISOString().slice(0, 10),
            publishedAt: new Date().toISOString(),
            source: "coingecko",
            sourceUrl: "https://www.coingecko.com/",
            quoteType: "agrégateur retardé CoinGecko — pas un cours d'exchange unique",
          })
        );
      } else {
        items.push({
          ...unavailable("coingecko-" + sym, "actif absent de la réponse"),
          id: "cg-" + sym,
          symbol: sym,
          label: sym,
        });
      }
    }
    const out = { ok: items.some((x) => x.ok), source: "coingecko", items, retrievedAt: new Date().toISOString() };
    setCache(dataDir, "coingecko", out);
    return out;
  } catch (e) {
    return unavailable("coingecko", e.message);
  }
}

function parseRss(xml, sourceName, limit) {
  const items = [];
  const blocks = String(xml || "").split(/<item[\s>]/i).slice(1);
  for (const block of blocks) {
    const title = ((block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i) || [])[1] || "")
      .replace(/<[^>]+>/g, "")
      .trim();
    const link = ((block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i) || [])[1] || "").trim();
    const date = ((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || "").trim();
    if (!title) continue;
    items.push({
      title,
      url: link,
      publishedAt: date || null,
      source: sourceName,
      country: sourceName === "ecb" ? "EA" : "US",
    });
    if (items.length >= (limit || 8)) break;
  }
  return items;
}

async function fetchRss(dataDir, enabled) {
  if (!enabled) return unavailable("rss", "provider disabled");
  const cached = getCache(dataDir, "rss", CACHE_TTL_MS.rss);
  if (cached) return cached;
  const feeds = [
    { id: "fed", url: "https://www.federalreserve.gov/feeds/press_all.xml" },
    { id: "ecb", url: "https://www.ecb.europa.eu/rss/press.html" },
    { id: "bea", url: "https://apps.bea.gov/rss/rss.xml" },
  ];
  const items = [];
  const status = [];
  for (const f of feeds) {
    try {
      const xml = await getText(f.url, { accept: "application/rss+xml, application/xml, text/xml" });
      const parsed = parseRss(xml, f.id, 8);
      items.push(...parsed);
      status.push({ id: f.id, ok: parsed.length > 0, count: parsed.length });
    } catch (e) {
      status.push({ id: f.id, ok: false, error: e.message });
    }
  }
  const seen = new Set();
  const deduped = [];
  for (const it of items) {
    const key = (it.title || "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push({
      ...it,
      theme: classifyTheme(it.title),
      importance: classifyImportance(it.title),
    });
  }
  const out = {
    ok: deduped.length > 0,
    source: "rss",
    items: deduped.slice(0, 24),
    feeds: status,
    retrievedAt: new Date().toISOString(),
    note: "Titres et liens uniquement — pas de reproduction d'articles.",
  };
  setCache(dataDir, "rss", out);
  return out;
}

function classifyTheme(title) {
  const t = String(title || "").toLowerCase();
  if (/inflat|cpi|pce|price/.test(t)) return "inflation";
  if (/employ|job|wage|chômage|payroll/.test(t)) return "labor";
  if (/rate|fomc|monetary|governing council|interest/.test(t)) return "policy";
  if (/gdp|growth|pib/.test(t)) return "growth";
  if (/bank|capital|liquidity/.test(t)) return "financial-stability";
  return "macro";
}

const EIA_SERIES = [
  { id: "eiaCrude", series: "WCESTUS1", label: "Stocks commerciaux de brut US", theme: "energy" },
  { id: "eiaGasoline", series: "WGTSTUS1", label: "Stocks d'essence US", theme: "energy" },
  { id: "eiaDistillate", series: "WDISTUS1", label: "Stocks de distillats US", theme: "energy" },
  { id: "eiaCushing", series: "W_EPC0_SAX_YCUOK_MBBL", label: "Stocks de brut à Cushing", theme: "energy" },
];

function eiaApiBase() {
  return String(process.env.FORGE_EIA_API_URL || "https://api.eia.gov/v2/petroleum/stoc/wstk/data/")
    .trim()
    .replace(/\/?$/, "/");
}

function safeEiaError(err) {
  return String((err && err.message) || err || "EIA indisponible")
    .replace(/api_key=[^&\s]+/gi, "api_key=redacted")
    .slice(0, 180);
}

function parseEiaRows(payload) {
  const rows = payload && payload.response && Array.isArray(payload.response.data) ? payload.response.data : [];
  const bySeries = {};
  for (const row of rows) {
    const series = String((row && row.series) || "");
    const value = Number(row && row.value);
    const period = String((row && row.period) || "");
    if (!series || !period || !Number.isFinite(value)) continue;
    if (!bySeries[series]) bySeries[series] = [];
    bySeries[series].push({ period, value, units: row.units || row.unit || "MBBL" });
  }
  for (const series of Object.keys(bySeries)) {
    bySeries[series].sort((a, b) => String(a.period).localeCompare(String(b.period)));
  }
  return bySeries;
}

async function fetchEia(dataDir, enabled) {
  if (!enabled) return { ok: false, disabled: true, items: [], error: "provider disabled" };
  const apiKey = String(process.env.EIA_API_KEY || "").trim();
  if (!apiKey) return { ok: false, disabled: true, items: [], error: "clé EIA non configurée" };
  const ttl = CACHE_TTL_MS.eia || 6 * 60 * 60 * 1000;
  const cached = getCache(dataDir, "eia-stocks", ttl);
  if (cached) return cached;
  const params = new URLSearchParams();
  params.set("api_key", apiKey);
  params.set("frequency", "weekly");
  params.set("data[0]", "value");
  for (const meta of EIA_SERIES) params.append("facets[series][]", meta.series);
  params.set("sort[0][column]", "period");
  params.set("sort[0][direction]", "desc");
  params.set("length", "16");
  try {
    const payload = await getJson(eiaApiBase() + "?" + params.toString());
    const bySeries = parseEiaRows(payload);
    const items = EIA_SERIES.map((meta) => {
      const rows = bySeries[meta.series] || [];
      const last = rows[rows.length - 1];
      const prev = rows.length > 1 ? rows[rows.length - 2] : null;
      if (!last) {
        return { ok: false, id: meta.id, label: meta.label, series: meta.series, error: "série absente de la réponse EIA" };
      }
      return obs({
        id: meta.id,
        label: meta.label,
        series: meta.series,
        value: last.value,
        previous: prev ? prev.value : null,
        change: prev ? last.value - prev.value : null,
        unit: "milliers de barils",
        period: last.period,
        publishedAt: last.period,
        source: "eia-api",
        sourceUrl: "https://www.eia.gov/petroleum/supply/weekly/",
        quoteType: "stock hebdomadaire EIA, semaine close le vendredi",
        theme: meta.theme,
      });
    });
    const okCount = items.filter((x) => x.ok).length;
    const out = {
      ok: okCount > 0,
      source: "eia",
      items,
      okCount,
      total: items.length,
      error: okCount ? null : "aucune série EIA lisible",
      retrievedAt: new Date().toISOString(),
    };
    if (out.ok) setCache(dataDir, "eia-stocks", out);
    return out;
  } catch (e) {
    return { ok: false, items: [], error: safeEiaError(e) };
  }
}

function classifyImportance(title) {
  const t = String(title || "").toLowerCase();
  if (/fomc|monetary policy decision|governing council|cpi|payroll|gdp/.test(t)) return "high";
  if (/speech|discours|minutes|outlook/.test(t)) return "medium";
  return "low";
}

module.exports = {
  fetchWorkerBlocks,
  findWorkerQuote,
  fetchAllFred,
  fetchFredSeries,
  fetchNyFed,
  fetchTreasury,
  fetchTreasuryYields,
  fetchEcbFx,
  fetchFrankfurter,
  fetchCoinGecko,
  fetchRss,
  fetchEia,
  parseEiaRows,
  parseFredCsv,
  parseEcbCsv,
  parseRss,
  workerBase,
};
