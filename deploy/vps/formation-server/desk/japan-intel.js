/**
 * Observatoire Japon — sources officielles vérifiées.
 * Une valeur absente reste null. Elle n'est jamais remplacée par zéro.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { getText, getCache, setCache } = require("./http");

const UA = "TORINVEST-Desk/1.0 (research; +https://app.torinvest-trading.com)";
const MOF_CURVE_ALL =
  "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/historical/jgbcme_all.csv";
const MOF_CURVE_MONTH =
  "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/jgbcme.csv";
const MOF_FLOWS =
  "https://www.mof.go.jp/policy/international_policy/reference/itn_transactions_in_securities/week.csv";
const TIC_HOLDERS =
  "https://ticdata.treasury.gov/Publish/slt_table5.txt";
const BOJ_RSS = "https://www.boj.or.jp/en/rss/whatsnew.xml";

const JAPAN_FRED = [
  { id: "jpCpi", series: "JPNCPIALLMINMEI", label: "IPC Japon", unit: "index" },
  { id: "jpCoreNote", series: "CPGRLE01JPM659N", label: "Inflation sous-jacente Japon", unit: "%" },
  { id: "jpUnemp", series: "LRHUTTTTJPM156S", label: "Chômage Japon", unit: "%" },
  { id: "jpGdp", series: "NAEXKP01JPQ661S", label: "PIB réel Japon", unit: "indice" },
  { id: "jpPolicy", series: "IRSTCI01JPM156N", label: "Taux court Japon (FRED)", unit: "%" },
];

function japanDir(dataDir) {
  const dir = path.join(dataDir, "desk", "japan");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

function finite(value) {
  if (value == null || value === "") return null;
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}

function spread(a, b) {
  if (a == null || b == null) return null;
  return Math.round((a - b) * 1000) / 1000;
}

function missing(id, label, reason, sourceUrl) {
  return {
    id,
    label,
    ok: false,
    value: null,
    display: "Donnée indisponible",
    reason: reason || "source absente",
    sourceUrl: sourceUrl || null,
    layer: "fait",
  };
}

function fact(fields) {
  return Object.assign(
    {
      ok: true,
      layer: "fait",
      display: null,
    },
    fields
  );
}

function parseMofCurve(csv) {
  const lines = String(csv || "").split(/\r?\n/);
  const headerIdx = lines.findIndex((line) => /^Date,/i.test(line));
  if (headerIdx < 0) return [];
  const header = lines[headerIdx].split(",").map((h) => h.trim());
  const rows = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const parts = lines[i].split(",");
    if (parts.length < 2) continue;
    const date = String(parts[0] || "").trim();
    if (!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(date)) continue;
    const point = { date };
    header.forEach((name, idx) => {
      if (idx === 0) return;
      point[name] = finite(parts[idx]);
    });
    rows.push(point);
  }
  return rows;
}

function mergeCurves(older, newer) {
  const map = new Map();
  for (const row of older || []) map.set(row.date, row);
  for (const row of newer || []) map.set(row.date, row);
  return Array.from(map.values()).sort((a, b) => curveTime(a.date) - curveTime(b.date));
}

function curveTime(date) {
  const p = String(date || "").split("/").map(Number);
  return Date.UTC(p[0] || 0, (p[1] || 1) - 1, p[2] || 1);
}

function isoFromMof(date) {
  const p = String(date || "").split("/");
  if (p.length !== 3) return null;
  return p[0] + "-" + String(p[1]).padStart(2, "0") + "-" + String(p[2]).padStart(2, "0");
}

function parseTicTable5(text) {
  const lines = String(text || "").split(/\r?\n/);
  const header = lines.find((line) => /^Country\t/.test(line));
  const japan = lines.find((line) => /^Japan\t/.test(line));
  if (!header || !japan) return null;
  const periods = header.split("\t").slice(1).map((x) => x.trim()).filter(Boolean);
  const values = japan.split("\t").slice(1).map(finite);
  const history = [];
  for (let i = 0; i < periods.length; i++) {
    if (values[i] == null) continue;
    history.push({ period: periods[i], value: values[i] });
  }
  if (!history.length) return null;
  return {
    unit: "milliards USD",
    latest: history[0],
    previous: history[1] || null,
    history,
    note: "Encours détenu, pas un flux d'achat ou de vente.",
  };
}

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  const text = String(line || "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      quoted = !quoted;
      continue;
    }
    if (ch === "," && !quoted) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function monthsOld(period, now) {
  const stamp = Date.parse(String(period || "").slice(0, 10));
  if (!Number.isFinite(stamp)) return null;
  return ((now || Date.now()) - stamp) / (30.44 * 86400000);
}

function parseMofWeek(text) {
  const lines = String(text || "").split(/\r?\n/);
  const rows = [];
  for (const line of lines) {
    const cells = splitCsvLine(line);
    const period = (cells[0] || "").trim();
    if (!/^\d{4}/.test(period)) continue;
    const cols = cells.map((c) => finite(c));
    rows.push({
      period,
      residentEquityNet: cols[3],
      residentLongDebtNet: cols[6],
      residentShortDebtNet: cols[10],
      residentTotalNet: cols[11],
      foreignEquityNet: cols[14],
      foreignLongDebtNet: cols[17],
      foreignShortDebtNet: cols[21],
      foreignTotalNet: cols[22],
    });
  }
  return rows;
}

function parseBojStatements(html, year) {
  const re = new RegExp(
    'href="(/en/mopo/mpmdeci/state_' + year + '/k(\\d{2})(\\d{2})(\\d{2})[^"]*)"[^>]*>([^<]+)',
    "g"
  );
  const items = [];
  let match;
  while ((match = re.exec(String(html || "")))) {
    const title = match[5].replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    items.push({
      id: "boj-" + match[2] + match[3] + match[4] + "-" + year,
      date: "20" + match[2] + "-" + match[3] + "-" + match[4],
      institution: "Banque du Japon",
      country: "JP",
      title,
      sourceUrl: "https://www.boj.or.jp" + match[1],
      kind: /guideline|framework|change/i.test(title) ? "décision publiée" : "déclaration de politique monétaire",
      layer: "fait",
    });
  }
  return items;
}

function parseBojRss(xml) {
  const items = [];
  const blocks = String(xml || "").match(/<item>[\s\S]*?<\/item>/g) || [];
  for (const block of blocks) {
    const title = ((block.match(/<title>([^<]+)/) || [])[1] || "").trim();
    const link = ((block.match(/<link>([^<]+)/) || [])[1] || "").trim();
    const date = ((block.match(/<pubDate>([^<]+)/) || [])[1] || "").trim();
    if (!title || !link) continue;
    items.push({ title, link, publishedAt: date || null });
  }
  return items;
}

function parseBojAccounts(html, sourceUrl) {
  const text = String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
  if (!/thousand yen/i.test(text)) return null;
  const jgb = text.match(/Japanese government securities\s+([\d,]+)/i);
  const total = text.match(/Total\s+([\d,]+)/i);
  const asOf = text.match(/Bank of Japan Accounts \(([^)]+)\)/i);
  if (!jgb && !total) return null;
  return {
    asOf: asOf ? asOf[1] : null,
    unit: "milliers de yens",
    jgbHoldings: jgb ? finite(jgb[1]) : null,
    totalAssets: total ? finite(total[1]) : null,
    sourceUrl,
  };
}

async function fetchText(url, timeoutMs) {
  return getText(url, { timeoutMs: timeoutMs || 20000, headers: { "User-Agent": UA } });
}

const CPI_CSV = "https://www.stat.go.jp/data/cpi/2025/csv/zmi2025aa.csv";

function yoyFromIndex(points) {
  const rows = (points || []).filter((row) => row && row.period && Number.isFinite(row.value) && row.value > 0);
  if (rows.length < 2) return null;
  const last = rows[rows.length - 1];
  const year = Number(String(last.period).slice(0, 4));
  const month = String(last.period).slice(4, 6);
  const prev = rows.find((row) => row.period === String(year - 1) + month);
  if (!prev) return null;
  return Math.round(((last.value / prev.value) - 1) * 1000) / 10;
}

function parseStatCpi(text) {
  const lines = String(text || "").split(/\r?\n/);
  const headerLine = lines.find((line) => /^Group\/Item,/.test(line));
  if (!headerLine) throw new Error("en-tête IPC introuvable");
  const header = splitCsvLine(headerLine);
  const allItems = header.indexOf("All items");
  const core = header.indexOf("All items, less fresh food");
  if (allItems < 1) throw new Error("colonne IPC introuvable");
  const headline = [];
  const coreRows = [];
  lines.forEach((line) => {
    if (!/^\d{6},/.test(line)) return;
    const cols = splitCsvLine(line);
    const period = cols[0];
    const value = finite(cols[allItems]);
    if (value != null) headline.push({ period, value });
    if (core > 0) {
      const coreValue = finite(cols[core]);
      if (coreValue != null) coreRows.push({ period, value: coreValue });
    }
  });
  if (!headline.length) throw new Error("aucune ligne IPC");
  const last = headline[headline.length - 1];
  return {
    period: last.period.slice(0, 4) + "-" + last.period.slice(4, 6),
    index: last.value,
    yoy: yoyFromIndex(headline),
    coreYoy: coreRows.length ? yoyFromIndex(coreRows) : null,
    history: headline.slice(-24),
  };
}

function parseGdpQoq(text) {
  const lines = String(text || "").split(/\r?\n/);
  let year = null;
  const rows = [];
  lines.forEach((line) => {
    const cols = splitCsvLine(line);
    const label = String(cols[0] || "").trim();
    const yearHit = label.match(/^(\d{4})\//);
    if (yearHit) year = yearHit[1];
    const quarter = label.match(/(\d{1,2})-\s*(\d{1,2})\.?$/);
    if (!year || !quarter) return;
    const raw = String(cols[1] || "").trim();
    if (!raw || raw === "***") return;
    const value = finite(raw);
    if (value == null) return;
    const endMonth = String(quarter[2]).padStart(2, "0");
    rows.push({ period: year + "-" + endMonth, value, label: year + " T" + Math.ceil(Number(quarter[2]) / 3) });
  });
  if (!rows.length) throw new Error("aucune variation de PIB lisible");
  return { latest: rows[rows.length - 1], history: rows.slice(-12) };
}

function classifyJapan(inflation, growth) {
  if (inflation == null || growth == null) {
    return {
      label: "Non classé",
      reason: "Une classification de régime exige croissance et inflation. Ces séries ne sont retenues que si la source répond. Aucun régime n'est affirmé ici.",
    };
  }
  const inflHigh = inflation >= 2;
  const growing = growth > 0;
  let label = "Ralentissement";
  if (growing && inflHigh) label = "Croissance avec inflation au-dessus de 2 %";
  else if (growing) label = "Croissance avec inflation sous 2 %";
  else if (inflHigh) label = "Croissance faible, inflation encore au-dessus de 2 %";
  return {
    label,
    reason:
      "Lecture conditionnelle : PIB réel " +
      growth +
      " % sur le trimestre, inflation " +
      inflation +
      " % sur un an. Le repère de 2 % sert à lire, ce n'est pas une décision de la Banque du Japon.",
  };
}

async function latestGdpCsv() {
  const yearNow = new Date().getUTCFullYear();
  let lastError = null;
  for (const year of [yearNow, yearNow - 1]) {
    try {
      const html = await fetchText(
        "https://www.esri.cao.go.jp/en/sna/data/sokuhou/files/" + year + "/toukei_" + year + ".html",
        15000
      );
      const ids = Array.from(html.matchAll(/qe\d{3}_\d/g)).map((hit) => hit[0]);
      if (!ids.length) throw new Error("aucune publication PIB");
      ids.sort();
      const id = ids[ids.length - 1];
      const code = id.replace("qe", "").replace("_", "");
      return {
        url:
          "https://www.esri.cao.go.jp/jp/sna/data/data_list/sokuhou/files/" +
          year +
          "/" +
          id +
          "/tables/ritu-jk" +
          code +
          ".csv",
        page: "https://www.esri.cao.go.jp/en/sna/data/sokuhou/files/" + year + "/" + id + "/gdemenuea.html",
      };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error("archive PIB introuvable");
}

async function fetchShiftJis(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "*/*" },
    redirect: "follow",
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  try {
    return new TextDecoder("shift_jis").decode(buf);
  } catch {
    return buf.toString("utf8");
  }
}

async function fredOnce(series) {
  const csv = await fetchText(
    "https://fred.stlouisfed.org/graph/fredgraph.csv?id=" + encodeURIComponent(series),
    5000
  );
  if (/<html/i.test(csv)) throw new Error("FRED a renvoyé une page HTML");
  const rows = [];
  const lines = csv.trim().split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",");
    const value = finite(parts[1]);
    if (!parts[0] || value == null) continue;
    rows.push({ date: parts[0].trim(), value });
  }
  if (!rows.length) throw new Error("série vide");
  return rows;
}

function quoteOf(snapshot, symbol) {
  const quotes = (snapshot && snapshot.quotes) || {};
  for (const group of Object.keys(quotes)) {
    const found = (quotes[group] || []).find((q) => q && q.symbol === symbol && q.ok);
    if (found) return found;
  }
  return null;
}

function macroOf(snapshot, id) {
  return ((snapshot && snapshot.macro) || []).find((row) => row && row.id === id && row.ok) || null;
}

function latestCurve(rows) {
  return rows && rows.length ? rows[rows.length - 1] : null;
}

function curveAgo(rows, days) {
  if (!rows || !rows.length) return null;
  const last = curveTime(rows[rows.length - 1].date);
  const target = last - days * 86400000;
  let best = null;
  for (const row of rows) {
    if (curveTime(row.date) <= target) best = row;
  }
  return best;
}

function buildSpreads(curve, snapshot) {
  const us2 = macroOf(snapshot, "us2y");
  const us10 = macroOf(snapshot, "us10y");
  const j2 = curve ? curve["2Y"] : null;
  const j10 = curve ? curve["10Y"] : null;
  const j30 = curve ? curve["30Y"] : null;
  return [
    { id: "jgb10_2", label: "JGB 10 ans − 2 ans", value: spread(j10, j2), unit: "points" },
    { id: "jgb30_10", label: "JGB 30 ans − 10 ans", value: spread(j30, j10), unit: "points" },
    { id: "jgb30_2", label: "JGB 30 ans − 2 ans", value: spread(j30, j2), unit: "points" },
    {
      id: "usjp2",
      label: "US 2 ans − Japon 2 ans",
      value: spread(us2 && us2.value, j2),
      unit: "points",
      note: "Écart de rendement, pas un flux.",
    },
    {
      id: "usjp10",
      label: "US 10 ans − Japon 10 ans",
      value: spread(us10 && us10.value, j10),
      unit: "points",
      note: "Écart de rendement, pas un flux.",
    },
  ].map((row) =>
    row.value == null
      ? Object.assign(row, { ok: false, display: "Donnée indisponible", layer: "calcul" })
      : Object.assign(row, { ok: true, layer: "calcul" })
  );
}

function scoreCard(id, label, required, compute) {
  const missingIds = required.filter((item) => item.value == null).map((item) => item.label);
  if (missingIds.length) {
    return {
      id,
      label,
      ok: false,
      value: null,
      display: "Non calculable",
      missing: missingIds,
      inputs: required,
      method: compute.method,
      weights: compute.weights,
      confidence: "nul — données insuffisantes",
      layer: "calcul",
    };
  }
  const value = compute.fn(required);
  return {
    id,
    label,
    ok: value != null,
    value,
    display: value == null ? "Non calculable" : String(value),
    missing: [],
    inputs: required,
    method: compute.method,
    weights: compute.weights,
    confidence: "expérimental — pondérations non validées scientifiquement",
    historyNote: "Le backtest n'est pas encore évalué. L'historique sert seulement à revoir la formule.",
    layer: "calcul",
  };
}

function buildScores(ctx) {
  const monetary = scoreCard(
    "monetary",
    "Monetary Pressure Score",
    [
      { label: "Taux directeur ou taux court Japon", value: ctx.policyRate },
      { label: "Inflation Japon", value: ctx.inflation },
    ],
    {
      method:
        "Écart entre inflation et taux court, borné ensuite entre 0 et 100. Formule expérimentale, pas un indicateur officiel.",
      weights: "Une seule composante pour l'instant : 100 % écart inflation − taux court.",
      fn: function (inputs) {
        const gap = inputs[1].value - inputs[0].value;
        return Math.max(0, Math.min(100, Math.round((gap + 2) * 20)));
      },
    }
  );
  const debt = scoreCard(
    "debt",
    "Sovereign Debt Stress Score",
    [
      { label: "JGB 10 ans", value: ctx.jgb10 },
      { label: "JGB 30 ans", value: ctx.jgb30 },
      { label: "Dette publique / PIB", value: ctx.debtGdp },
    ],
    {
      method: "Moyenne de composantes de taux long et de dette. Non calculé tant que la dette manque.",
      weights: "Prévu à parts égales. Non appliqué tant que le score est non calculable.",
      fn: function () {
        return null;
      },
    }
  );
  const carry = scoreCard(
    "carry",
    "Carry Trade Pressure Score",
    [
      { label: "Écart US 2 ans − JGB 2 ans", value: ctx.usjp2 },
      { label: "USDJPY", value: ctx.usdjpy },
      { label: "VIX", value: ctx.vix },
    ],
    {
      method:
        "Lecture indirecte : écart de taux court, niveau du dollar contre yen, nervosité VIX. Ce n'est pas l'encours réel du carry.",
      weights: "Parts égales expérimentales, 1/3 chacune, après mise à l'échelle documentée dans le code.",
      fn: function (inputs) {
        const rate = Math.max(0, Math.min(40, inputs[0].value * 8));
        const fx = Math.max(0, Math.min(30, (inputs[1].value - 100) * 0.4));
        const vol = Math.max(0, Math.min(30, (20 - inputs[2].value) * 1.5));
        return Math.round(rate + fx + vol);
      },
    }
  );
  const contagion = scoreCard(
    "contagion",
    "Global Liquidity Contagion Score",
    [
      { label: "VIX", value: ctx.vix },
      { label: "USDJPY", value: ctx.usdjpy },
      { label: "Nikkei ou S&P 500", value: ctx.equity },
    ],
    {
      method:
        "Mesure indirecte de tension : VIX élevé et yen qui bouge vite. Aucun seuil n'est présenté comme une règle de marché.",
      weights: "VIX 50 %, variation récente non utilisée tant que l'historique de cours est trop court.",
      fn: function (inputs) {
        return Math.max(0, Math.min(100, Math.round(inputs[0].value * 2.2)));
      },
    }
  );
  return [monetary, debt, carry, contagion];
}

function scenarioBook(ctx) {
  const now = ctx.collectedAt;
  return [
    {
      id: "jp-a",
      title: "Scénario A — transition maîtrisée",
      hypothesis:
        "Normalisation monétaire progressive, soutien budgétaire ciblé, financement stable et croissance qui tient.",
      reasoning:
        "Ce scénario reste une hypothèse. Il demande à la fois une courbe des taux lisible, une politique publiée et des données de croissance.",
      catalysts: ["Décision publiée de la Banque du Japon", "Courbe JGB sans tension extrême", "Croissance publiée"],
      horizon: "6 à 18 mois",
      confirming: ctx.jgb10 != null ? ["JGB 10 ans disponible : " + ctx.jgb10 + " %"] : [],
      contradictory: ctx.growth == null ? ["La croissance japonaise n'est pas encore collectée."] : [],
      invalidation: ["Hausse désordonnée des taux longs", "Rupture du financement de l'État", "Choc de liquidité mondiale"],
      markets: "Lecture seulement. Aucun ordre d'achat ou de vente.",
      createdAt: now,
      updatedAt: now,
      status: "hypothèse conditionnelle",
    },
    {
      id: "jp-b",
      title: "Scénario B — stress budgétaire",
      hypothesis:
        "Les rendements longs montent trop vite, la confiance se dégrade et le financement de l'État devient plus contraint.",
      reasoning:
        "Le niveau des JGB longs est un fait quand la courbe MOF est collectée. Le stress budgétaire, lui, n'est pas déduit automatiquement.",
      catalysts: ["JGB 30 ans", "Écart 30 ans − 10 ans", "Publications du ministère des Finances"],
      horizon: "3 à 12 mois",
      confirming: ctx.jgb30 != null ? ["JGB 30 ans disponible : " + ctx.jgb30 + " %"] : [],
      contradictory: ["La dette publique rapportée au PIB n'est pas encore collectée."],
      invalidation: ["Stabilisation durable des taux longs", "Demande solide aux adjudications, si elle est publiée"],
      markets: "Transmission possible vers le yen et les taux mondiaux. Pas une prédiction.",
      createdAt: now,
      updatedAt: now,
      status: "hypothèse conditionnelle",
    },
    {
      id: "jp-c",
      title: "Scénario C — choc de liquidité mondiale",
      hypothesis:
        "Une réallocation rapide des capitaux et un débouclement de positions financées en yen peuvent se propager.",
      reasoning:
        "USDJPY, les crosses en yen et le VIX sont des mesures indirectes. Ils ne donnent pas l'encours réel du carry.",
      catalysts: ["Hausse du VIX", "Mouvement rapide de USDJPY", "Flux hebdomadaires MOF"],
      horizon: "quelques semaines à quelques mois",
      confirming: ctx.vix != null ? ["VIX collecté : " + ctx.vix] : [],
      contradictory: ["L'encours total du carry trade n'est pas observable dans ces sources."],
      invalidation: ["Volatilité qui reflue", "Flux qui ne confirment pas un débouclement"],
      markets: "Actions, crédit, change. Jamais un signal d'exécution.",
      createdAt: now,
      updatedAt: now,
      status: "hypothèse conditionnelle",
    },
  ];
}

function transmission(ctx) {
  return [
    {
      asset: "Obligations souveraines",
      mechanism: "Une hausse des JGB peut réduire l'écart avec les Treasuries. Ce n'est pas automatique.",
      confirmation: ctx.jgb10 != null && ctx.us10 != null ? "Les deux taux 10 ans sont disponibles." : "Comparaison incomplète.",
    },
    {
      asset: "Devises",
      mechanism: "USDJPY réagit souvent à l'écart de taux et à l'aversion au risque. Le lien n'est pas mécanique.",
      confirmation: ctx.usdjpy != null ? "USDJPY collecté." : "USDJPY indisponible.",
    },
    {
      asset: "Indices actions",
      mechanism: "Un yen plus fort peut peser sur les valeurs exportatrices japonaises. D'autres forces jouent aussi.",
      confirmation: ctx.nikkei != null ? "Nikkei collecté." : "Nikkei indisponible.",
    },
    {
      asset: "Or",
      mechanism: "L'or se lit avec les taux réels et le dollar, pas avec le Japon seul.",
      confirmation: "Pas de conclusion Japon → or dans ce module.",
    },
    {
      asset: "Argent",
      mechanism: "Même prudence que pour l'or. Aucun ordre.",
      confirmation: "Donnée de transmission non calculée.",
    },
    {
      asset: "Pétrole",
      mechanism: "Le Japon est importateur. Un choc pétrolier passe par l'inflation et le compte courant, s'ils sont publiés.",
      confirmation: "Compte courant japonais non collecté.",
    },
    {
      asset: "Bitcoin",
      mechanism: "Actif de liquidité mondiale, lien indirect seulement.",
      confirmation: "Pas de mesure dédiée.",
    },
    {
      asset: "Crédit",
      mechanism: "Un choc de liquidité peut élargir les spreads. Le Desk n'a pas encore de série de crédit japonais.",
      confirmation: "Donnée indisponible.",
    },
  ];
}

function buildPayload(raw, snapshot) {
  const curveRows = raw.curveRows || [];
  const curve = latestCurve(curveRows);
  const yearAgo = curveAgo(curveRows, 365);
  const spreads = buildSpreads(curve, snapshot);
  const usdjpy = quoteOf(snapshot, "USDJPY");
  const nzdusd = quoteOf(snapshot, "NZDUSD");
  const vix = quoteOf(snapshot, "VIX");
  const nikkei = quoteOf(snapshot, "NIKKEI");
  const spx = quoteOf(snapshot, "SPX");
  const crosses = ["EURJPY", "GBPJPY", "AUDJPY"].map((symbol) => {
    const q = quoteOf(snapshot, symbol);
    return q
      ? fact({ id: symbol, label: symbol, value: q.value, period: q.receivedAt || null, source: "cours TORINVEST" })
      : missing(symbol, symbol, "cours absent de la dernière collecte");
  });
  let nzdjpy = missing("NZDJPY", "NZDJPY", "NZDUSD ou USDJPY absent");
  if (nzdusd && usdjpy && nzdusd.value != null && usdjpy.value != null) {
    nzdjpy = {
      id: "NZDJPY",
      label: "NZDJPY",
      ok: true,
      value: Math.round(nzdusd.value * usdjpy.value * 1000) / 1000,
      layer: "calcul",
      note: "Croix calculée à partir de NZDUSD et USDJPY. Ce n'est pas une cotation directe.",
      source: "calcul Desk",
    };
  }
  const fred = raw.fred || {};
  const official = raw.official || {};
  const policyRate = fred.jpPolicy && fred.jpPolicy.ok ? fred.jpPolicy.value : null;
  const inflation = official.cpi && official.cpi.yoy != null ? official.cpi.yoy : null;
  const growth = official.gdp && official.gdp.latest ? official.gdp.latest.value : null;
  const regimeRead = classifyJapan(inflation, growth);
  const us2 = macroOf(snapshot, "us2y");
  const us10 = macroOf(snapshot, "us10y");
  const usjp2 = spreads.find((s) => s.id === "usjp2");
  const ctx = {
    collectedAt: raw.collectedAt,
    jgb10: curve ? curve["10Y"] : null,
    jgb30: curve ? curve["30Y"] : null,
    policyRate,
    inflation,
    growth,
    debtGdp: null,
    usjp2: usjp2 && usjp2.ok ? usjp2.value : null,
    usdjpy: usdjpy ? usdjpy.value : null,
    vix: vix ? vix.value : null,
    nikkei: nikkei ? nikkei.value : null,
    equity: nikkei ? nikkei.value : spx ? spx.value : null,
    us10: us10 ? us10.value : null,
  };
  const scores = buildScores(ctx);
  return {
    ok: true,
    collectedAt: raw.collectedAt,
    inflation: official.cpi
      ? {
          ok: official.cpi.yoy != null,
          value: official.cpi.yoy,
          core: official.cpi.coreYoy,
          period: official.cpi.period,
          unit: "%",
          source: "Bureau des statistiques du Japon",
          sourceUrl: CPI_CSV,
          note: "Glissement calculé sur l’indice officiel. Le taux publié peut différer d’un dixième par arrondi.",
        }
      : missing("jp-cpi", "Inflation Japon", official.cpiError || "IPC officiel non lu", CPI_CSV),
    growth:
      official.gdp && official.gdp.latest
        ? {
            ok: true,
            value: official.gdp.latest.value,
            period: official.gdp.latest.label,
            unit: "%",
            source: "Cabinet Office",
            sourceUrl: official.gdp.sourceUrl,
            note: "PIB réel, variation sur le trimestre, série corrigée des variations saisonnières.",
          }
        : missing("jp-gdp", "PIB réel Japon", official.gdpError || "PIB officiel non lu"),
    philosophy: "Comprendre le marché avant d'agir.",
    zones: [
      { id: "JP", label: "Japon", status: "observatoire ouvert" },
      { id: "US", label: "États-Unis", status: "extension suivante — pas encore classé" },
      { id: "CN", label: "Chine", status: "extension suivante — pas encore classé" },
      { id: "EA", label: "Zone euro", status: "extension suivante — pas encore classé" },
    ],
    regime: {
      zone: "Japon",
      label: regimeRead.label,
      reason: regimeRead.reason,
      candidates: [
        "Expansion",
        "Ralentissement",
        "Récession",
        "Reflation",
        "Désinflation",
        "Stagflation",
        "Normalisation monétaire",
        "Transition structurelle",
      ],
      supporting: curve
        ? ["Courbe JGB du " + isoFromMof(curve.date) + " : 10 ans " + curve["10Y"] + " %."]
        : ["Courbe JGB indisponible."],
      contradictory: [
        inflation == null ? "Inflation Japon indisponible." : "Inflation sur un an : " + inflation + " % (" + official.cpi.period + ").",
        growth == null ? "PIB réel Japon indisponible." : "PIB réel : " + growth + " % sur le trimestre (" + official.gdp.latest.label + ").",
      ],
      layer: "interprétation",
    },
    curve: curve
      ? {
          ok: true,
          date: isoFromMof(curve.date),
          source: "Ministère japonais des Finances",
          sourceUrl: MOF_CURVE_MONTH,
          unit: "%",
          points: ["2Y", "5Y", "10Y", "20Y", "30Y", "40Y"].map((tenor) => ({
            tenor,
            value: curve[tenor],
          })),
          yearAgo: yearAgo
            ? {
                date: isoFromMof(yearAgo.date),
                points: ["2Y", "5Y", "10Y", "20Y", "30Y", "40Y"].map((tenor) => ({
                  tenor,
                  value: yearAgo[tenor],
                })),
              }
            : null,
          history: curveRows.slice(-260).map((row) => ({
            date: isoFromMof(row.date),
            y2: row["2Y"],
            y10: row["10Y"],
            y30: row["30Y"],
          })),
          layer: "fait",
        }
      : { ok: false, display: "Donnée indisponible", reason: raw.curveError || "courbe MOF absente" },
    spreads,
    boj: raw.accounts
      ? fact({
          id: "boj-accounts",
          label: "Bilan de la Banque du Japon",
          value: raw.accounts.totalAssets,
          jgbHoldings: raw.accounts.jgbHoldings,
          unit: raw.accounts.unit,
          period: raw.accounts.asOf,
          source: "Banque du Japon",
          sourceUrl: raw.accounts.sourceUrl,
        })
      : missing("boj-accounts", "Bilan de la Banque du Japon", raw.accountsError || "comptes non lus"),
    policyRate:
      policyRate == null
        ? missing(
            "jp-policy",
            "Taux directeur",
            "Le taux n'est retenu que si une série chiffrée est lue. Le PDF de décision est conservé comme publication, sans taux inventé.",
            "https://www.boj.or.jp/en/mopo/mpmdeci/index.htm"
          )
        : fact({
            id: "jp-policy",
            label: "Taux court Japon",
            value: policyRate,
            unit: "%",
            period: fred.jpPolicy.period,
            source: "FRED",
            sourceUrl: fred.jpPolicy.sourceUrl,
          }),
    fred: JAPAN_FRED.map((meta) => {
      const row = fred[meta.id];
      if (row && row.ok) return row;
      return missing(meta.id, meta.label, (row && row.error) || "FRED indisponible", "https://fred.stlouisfed.org/series/" + meta.series);
    }),
    fiscal: [
      missing("jp-budget", "Budget et impulsion budgétaire", "Pas de fichier officiel machine vérifié dans cette phase. Le budget initial ne sera pas confondu avec l'impulsion."),
      missing("jp-debt", "Dette publique / PIB", "Série non collectée."),
    ],
    flows: raw.flows
      ? {
          ok: true,
          source: "Ministère japonais des Finances",
          sourceUrl: MOF_FLOWS,
          unit: "100 millions de yens",
          latest: raw.flows,
          note: "Flux nets hebdomadaires déclarés. Un encours TIC n'est pas un flux.",
          layer: "fait",
        }
      : { ok: false, display: "Donnée indisponible", reason: raw.flowsError || "flux MOF absents" },
    tic: raw.tic
      ? {
          ok: true,
          source: "US Treasury TIC",
          sourceUrl: TIC_HOLDERS,
          unit: raw.tic.unit,
          latest: raw.tic.latest,
          previous: raw.tic.previous,
          history: raw.tic.history,
          note: raw.tic.note,
          layer: "fait",
        }
      : { ok: false, display: "Donnée indisponible", reason: raw.ticError || "TIC absent" },
    carry: {
      note: "Mesures indirectes. Elles ne représentent pas l'encours réel total du carry trade.",
      quotes: [
        usdjpy
          ? fact({ id: "USDJPY", label: "USDJPY", value: usdjpy.value, source: "cours TORINVEST", period: usdjpy.receivedAt || null })
          : missing("USDJPY", "USDJPY", "cours absent"),
        ...crosses,
        nzdjpy,
        vix ? fact({ id: "VIX", label: "VIX", value: vix.value, source: "cours TORINVEST" }) : missing("VIX", "VIX", "cours absent"),
        nikkei
          ? fact({ id: "NIKKEI", label: "Nikkei 225", value: nikkei.value, source: "cours TORINVEST" })
          : missing("NIKKEI", "Nikkei 225", "cours absent"),
        spx ? fact({ id: "SPX", label: "S&P 500", value: spx.value, source: "cours TORINVEST" }) : missing("SPX", "S&P 500", "cours absent"),
        missing("MOVE", "MOVE", "Pas de source légale gratuite vérifiée."),
        missing("JPY-index", "Indice de force du yen", "Pas de série officielle vérifiée dans cette phase."),
      ],
      layer: "interprétation",
    },
    policyMix: {
      zone: "Japon",
      monetaryFact: raw.latestStatement
        ? "Dernière publication monétaire retenue : " + raw.latestStatement.title + " (" + raw.latestStatement.date + ")."
        : "Aucune déclaration monétaire lue.",
      fiscalFact: "Orientation budgétaire chiffrée : donnée indisponible.",
      interpretation:
        "Une divergence apparente entre banque centrale et budget n'est pas automatiquement une contradiction. Elle peut être un relais ou une réponse à des contraintes différentes. Cette phrase est une règle de lecture, pas un constat sur le Japon d'aujourd'hui.",
      documented: raw.latestStatement ? [raw.latestStatement.sourceUrl] : [],
      invalidation: "Une nouvelle déclaration officielle remplace la lecture précédente.",
      layer: "interprétation",
    },
    scenarios: scenarioBook(ctx),
    scores,
    transmission: transmission(ctx),
    memory: raw.memory || [],
    gaps: raw.gaps || [],
    sources: raw.sources || [],
  };
}

let collectInflight = null;

async function collectJapan(dataDir) {
  if (collectInflight) return collectInflight;
  collectInflight = collectJapanNow(dataDir).finally(function () {
    collectInflight = null;
  });
  return collectInflight;
}

async function collectJapanNow(dataDir) {
  const collectedAt = new Date().toISOString();
  const gaps = [];
  const sources = [];
  let curveRows = [];
  let curveError = null;
  let flows = null;
  let flowsError = null;
  let tic = null;
  let ticError = null;

  const curveJob = (async function () {
    const all = parseMofCurve(await fetchText(MOF_CURVE_ALL, 12000));
    let month = [];
    try {
      month = parseMofCurve(await fetchText(MOF_CURVE_MONTH, 8000));
    } catch (e) {
      gaps.push("Courbe du mois en cours : " + e.message);
    }
    const rows = mergeCurves(all, month);
    if (!rows.length) throw new Error("courbe vide");
    return rows;
  })();
  const flowsJob = fetchShiftJis(MOF_FLOWS).then(function (text) {
    const rows = parseMofWeek(text);
    if (!rows.length) throw new Error("aucune semaine lisible");
    return rows[rows.length - 1];
  });
  const ticJob = fetchText(TIC_HOLDERS, 8000).then(function (text) {
    const parsed = parseTicTable5(text);
    if (!parsed) throw new Error("ligne Japon absente");
    return parsed;
  });
  const statementJobs = [2022, 2023, 2024, 2025, 2026].map(function (year) {
    const url = "https://www.boj.or.jp/en/mopo/mpmdeci/state_" + year + "/index.htm";
    return fetchText(url, 8000).then(function (html) {
      return { year, url, items: parseBojStatements(html, year) };
    });
  });
  const rssJob = fetchText(BOJ_RSS, 8000).then(parseBojRss);

  const settled = await Promise.allSettled([curveJob, flowsJob, ticJob, rssJob].concat(statementJobs));
  const curveResult = settled[0];
  const flowsResult = settled[1];
  const ticResult = settled[2];
  const rssResult = settled[3];

  if (curveResult.status === "fulfilled") {
    curveRows = curveResult.value;
    sources.push({ id: "mof-jgb", ok: true, url: MOF_CURVE_ALL, points: curveRows.length });
  } else {
    curveError = curveResult.reason && curveResult.reason.message ? curveResult.reason.message : "courbe indisponible";
    gaps.push("Courbe JGB : " + curveError);
    sources.push({ id: "mof-jgb", ok: false, error: curveError });
  }
  if (flowsResult.status === "fulfilled") {
    flows = flowsResult.value;
    sources.push({ id: "mof-flows", ok: true, url: MOF_FLOWS, period: flows.period });
  } else {
    flowsError = flowsResult.reason && flowsResult.reason.message ? flowsResult.reason.message : "flux indisponibles";
    gaps.push("Flux MOF : " + flowsError);
    sources.push({ id: "mof-flows", ok: false, error: flowsError });
  }
  if (ticResult.status === "fulfilled") {
    tic = ticResult.value;
    sources.push({ id: "tic", ok: true, url: TIC_HOLDERS, period: tic.latest.period });
  } else {
    ticError = ticResult.reason && ticResult.reason.message ? ticResult.reason.message : "TIC indisponible";
    gaps.push("TIC : " + ticError);
    sources.push({ id: "tic", ok: false, error: ticError });
  }

  const memory = [];
  for (let i = 0; i < statementJobs.length; i++) {
    const year = 2022 + i;
    const result = settled[4 + i];
    const url = "https://www.boj.or.jp/en/mopo/mpmdeci/state_" + year + "/index.htm";
    if (result.status === "fulfilled") {
      memory.push(...result.value.items);
      sources.push({ id: "boj-state-" + year, ok: result.value.items.length > 0, url, count: result.value.items.length });
    } else {
      const message = result.reason && result.reason.message ? result.reason.message : "indisponible";
      gaps.push("Déclarations BoJ " + year + " : " + message);
      sources.push({ id: "boj-state-" + year, ok: false, error: message });
    }
  }

  let rss = [];
  if (rssResult.status === "fulfilled") {
    rss = rssResult.value;
    sources.push({ id: "boj-rss", ok: rss.length > 0, url: BOJ_RSS, count: rss.length });
  } else {
    gaps.push("RSS BoJ : " + (rssResult.reason && rssResult.reason.message ? rssResult.reason.message : "indisponible"));
  }
  for (const item of rss) {
    if (!/Guideline for Money Market Operations|Statement on Monetary Policy|Monetary Policy Framework/i.test(item.title)) {
      continue;
    }
    memory.push({
      id: "boj-rss-" + item.link,
      date: item.publishedAt,
      institution: "Banque du Japon",
      country: "JP",
      title: item.title,
      sourceUrl: item.link,
      kind: "publication RSS",
      layer: "fait",
    });
  }
  memory.sort((a, b) => String(b.date).localeCompare(String(a.date)));

  let accounts = null;
  let accountsError = null;
  const accountsItem = rss.find((item) => /^Bank of Japan Accounts/i.test(item.title) && /\.htm$/i.test(item.link));
  if (accountsItem) {
    try {
      const url = accountsItem.link.replace("http://", "https://");
      accounts = parseBojAccounts(await fetchText(url, 20000), url);
      if (!accounts) throw new Error("totaux non lus");
      sources.push({ id: "boj-accounts", ok: true, url });
    } catch (e) {
      accountsError = e.message;
      gaps.push("Comptes BoJ : " + e.message);
    }
  } else {
    accountsError = "aucune page de comptes dans le RSS";
    gaps.push(accountsError);
  }

  const officialJob = (async function () {
    const official = { cpi: null, gdp: null, cpiError: null, gdpError: null };
    try {
      const cpi = parseStatCpi(await fetchShiftJis(CPI_CSV));
      const age = monthsOld(cpi.period + "-01");
      if (cpi.yoy == null || age == null || age > 3) throw new Error("IPC trop ancien ou glissement incalculable");
      official.cpi = cpi;
      sources.push({ id: "stat-cpi", ok: true, url: CPI_CSV, period: cpi.period });
    } catch (e) {
      official.cpiError = e.message;
      gaps.push("IPC Japon : " + e.message);
      sources.push({ id: "stat-cpi", ok: false, error: e.message });
    }
    try {
      const release = await latestGdpCsv();
      const gdp = parseGdpQoq(await fetchShiftJis(release.url));
      const age = monthsOld(gdp.latest.period + "-01");
      if (age == null || age > 8) throw new Error("PIB trop ancien, dernière observation " + gdp.latest.period);
      official.gdp = Object.assign({ sourceUrl: release.page, csvUrl: release.url }, gdp);
      sources.push({ id: "cao-gdp", ok: true, url: release.page, period: gdp.latest.period });
    } catch (e) {
      official.gdpError = e.message;
      gaps.push("PIB Japon : " + e.message);
      sources.push({ id: "cao-gdp", ok: false, error: e.message });
    }
    return official;
  })();

  const fred = {};
  const fredResults = await Promise.allSettled(
    JAPAN_FRED.map(function (meta) {
      return fredOnce(meta.series).then(function (rows) {
        return { meta, rows };
      });
    })
  );
  fredResults.forEach(function (result, index) {
    const meta = JAPAN_FRED[index];
    if (result.status !== "fulfilled") {
      const message = result.reason && result.reason.message ? result.reason.message : "FRED indisponible";
      fred[meta.id] = { ok: false, error: message };
      gaps.push(meta.label + " : " + message);
      return;
    }
    const rows = result.value.rows;
    const last = rows[rows.length - 1];
    const age = monthsOld(last.date);
    const maxAge = meta.id === "jpGdp" ? 8 : 4;
    if (age == null || age > maxAge) {
      const message = "série trop ancienne, dernière observation " + last.date;
      fred[meta.id] = { ok: false, error: message };
      gaps.push(meta.label + " : " + message);
      return;
    }
    fred[meta.id] = {
      ok: true,
      id: meta.id,
      label: meta.label,
      value: last.value,
      period: last.date,
      unit: meta.unit,
      source: "FRED",
      sourceUrl: "https://fred.stlouisfed.org/series/" + meta.series,
      history: rows.slice(-36),
      layer: "fait",
    };
  });

  const official = await officialJob;
  if (official.cpi) {
    for (let i = gaps.length - 1; i >= 0; i--) {
      if (/^IPC Japon|^Inflation sous-jacente Japon/.test(gaps[i])) gaps.splice(i, 1);
    }
  }
  if (official.gdp) {
    for (let i = gaps.length - 1; i >= 0; i--) {
      if (/^PIB réel Japon/.test(gaps[i])) gaps.splice(i, 1);
    }
  }
  const latestStatement = memory.find((item) => item.sourceUrl && /state_20/.test(item.sourceUrl)) || memory[0] || null;
  const raw = {
    official,
    collectedAt,
    curveRows,
    curveError,
    flows,
    flowsError,
    tic,
    ticError,
    accounts,
    accountsError,
    fred,
    memory,
    latestStatement,
    gaps,
    sources,
  };
  const dir = japanDir(dataDir);
  writeJson(path.join(dir, "raw.json"), raw);
  writeJson(path.join(dir, "memory.json"), { updatedAt: collectedAt, items: memory });
  setCache(dataDir, "japan-raw", raw);
  return raw;
}

function loadJapanRaw(dataDir) {
  const cached = getCache(dataDir, "japan-raw", 6 * 60 * 60 * 1000);
  if (cached) return cached;
  const fileRaw = readJson(path.join(japanDir(dataDir), "raw.json"), null);
  if (fileRaw) setCache(dataDir, "japan-raw", fileRaw);
  return fileRaw;
}

function emptyRaw(reason) {
  return {
    collectedAt: new Date().toISOString(),
    curveRows: [],
    curveError: reason,
    flows: null,
    flowsError: reason,
    tic: null,
    ticError: reason,
    accounts: null,
    accountsError: reason,
    fred: {},
    memory: [],
    latestStatement: null,
    gaps: [reason],
    sources: [],
  };
}

async function getJapanIntel(dataDir, snapshot, options) {
  const opts = options || {};
  let raw = loadJapanRaw(dataDir);
  const stale = !raw || !raw.official || !raw.collectedAt || Date.now() - Date.parse(raw.collectedAt) > 6 * 60 * 60 * 1000;
  if (raw && stale && opts.refreshIfStale) {
    collectJapan(dataDir).catch(function () {});
  }
  if (!raw) {
    try {
      raw = await Promise.race([
        collectJapan(dataDir),
        new Promise(function (_, reject) {
          setTimeout(function () {
            reject(new Error("collecte Japon trop longue"));
          }, 18000);
        }),
      ]);
    } catch (e) {
      raw = emptyRaw(e && e.message ? e.message : "collecte Japon indisponible");
    }
  }
  return buildPayload(raw || emptyRaw("collecte Japon absente"), snapshot || {});
}

module.exports = {
  parseMofCurve,
  mergeCurves,
  parseTicTable5,
  parseMofWeek,
  parseBojStatements,
  parseBojRss,
  parseBojAccounts,
  parseStatCpi,
  parseGdpQoq,
  classifyJapan,
  spread,
  buildSpreads,
  buildScores,
  buildPayload,
  collectJapan,
  getJapanIntel,
  loadJapanRaw,
};
