/**
 * Morning Intelligence Report — déterministe + IA optionnelle.
 * Un rapport principal par date Europe/Paris.
 */
"use strict";

const { parisParts, marketSessions } = require("./sessions");
const { PHILOSOPHY } = require("./config");
const { synthesizeWithAi, aiStatus } = require("./ai");
const { buildReportCharts, recordChartQuotes } = require("./charts");

function fmt(row) {
  if (!row || !row.ok || row.value == null) {
    return "Donnée indisponible" + (row && (row.error || row.reason) ? " — " + (row.error || row.reason) : "");
  }
  const unit = row.unit ? " " + row.unit : "";
  const period = row.period ? " (" + row.period + ")" : "";
  return String(row.value) + unit + period + " · " + (row.source || "");
}

function findMacro(snapshot, id) {
  return (snapshot.macro || []).find((x) => x.id === id) || { ok: false, id, error: "non collecté" };
}

function quoteLine(snapshot, group, symbol) {
  const list = (snapshot.quotes && snapshot.quotes[group]) || [];
  const q = list.find((x) => x.symbol === symbol);
  if (!q || !q.ok) return symbol + " : Donnée indisponible" + (q && q.reason ? " — " + q.reason : "");
  const ch =
    q.changePct != null && Number.isFinite(q.changePct) ? " (" + q.changePct.toFixed(2) + "%)" : "";
  return symbol + " : " + q.value + ch + " · " + q.source + " · " + q.quoteType;
}

function yoyChange(row) {
  const history = (row && row.history) || [];
  if (!row || !row.ok || history.length < 2) return null;
  const last = history[history.length - 1];
  if (!last || !Number.isFinite(Number(last.value)) || Number(last.value) <= 0) return null;
  const month = String(last.date || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(month)) return null;
  const want = String(Number(month.slice(0, 4)) - 1) + month.slice(4);
  const prev = history.find((point) => String((point && point.date) || "").slice(0, 7) === want);
  if (!prev || !Number.isFinite(Number(prev.value)) || Number(prev.value) <= 0) return null;
  return Math.round(((Number(last.value) / Number(prev.value)) - 1) * 1000) / 10;
}

function inflationLine(snapshot, id, label) {
  const row = findMacro(snapshot, id);
  const yoy = yoyChange(row);
  if (yoy == null) {
    if (!row || !row.ok) return label + " : Donnée indisponible";
    return label + " : glissement annuel indisponible. Indice collecté : " + row.value + (row.period ? " (" + row.period + ")" : "");
  }
  return label + " sur un an : " + yoy + " % (" + row.period + "), calculé sur l’indice collecté";
}

function dayEvents(snapshot, dateKey) {
  return ((snapshot && snapshot.calendar) || []).filter((event) => String(event.date || event.start || "").slice(0, 10) === dateKey);
}

function eventLabel(event) {
  const bits = [];
  if (event.timeParis) bits.push(event.timeParis);
  if (event.country) bits.push(event.country);
  bits.push(event.title || event.name || "événement");
  if (event.impact && event.impact !== "Low" && event.impact !== "Holiday") bits.push(event.impact);
  return bits.join(" · ");
}

function reportDayEvents(snapshot, dateKey) {
  return dayEvents(snapshot, dateKey).filter((event) => {
    if (!event) return false;
    if (!event.impact) return true;
    return event.impact === "High" || event.impact === "Medium" || event.impact === "Holiday";
  });
}

function dayLine(events) {
  const holidays = events.filter((event) => event.impact === "Holiday");
  const rest = events.filter((event) => event.impact !== "Holiday");
  const parts = rest.map(eventLabel);
  if (holidays.length) {
    const places = Array.from(new Set(holidays.map((event) => event.country || event.title).filter(Boolean)));
    parts.push("Fériés : " + places.join(", "));
  }
  return parts.join(" · ");
}

function calendarReady(snapshot) {
  const sources = (snapshot && snapshot.calendarSources) || [];
  if (sources.some((row) => row && row.ok)) return true;
  return ((snapshot && snapshot.calendar) || []).some((event) => event && event.source && event.source !== "chronos");
}

function studentFmt(row, label) {
  if (!row || !row.ok || row.value == null) return label + " : Donnée indisponible";
  const unit = !row.unit || row.unit === "index" ? "" : " " + row.unit;
  const period = row.period ? " (" + row.period + ")" : "";
  return label + " : " + row.value + unit + period;
}

const MOVE_WATCH = [
  ["metals", "XAUUSD", "Or"],
  ["forex", "EURUSD", "Euro-dollar"],
  ["forex", "USDJPY", "Dollar-yen"],
  ["indices", "SPX", "S&P 500"],
  ["indices", "NASDAQ", "Nasdaq"],
  ["indices", "DOW", "Dow Jones"],
  ["indices", "DAX", "DAX"],
  ["indices", "CAC40", "CAC 40"],
  ["indices", "NIKKEI", "Nikkei"],
  ["energy", "WTI", "Pétrole WTI"],
  ["energy", "BRENT", "Brent"],
  ["crypto", "BTC", "Bitcoin"],
  ["crypto", "ETH", "Ether"],
  ["crypto", "SOL", "Solana"],
];

function quoteOf(snapshot, group, symbol) {
  const list = (snapshot.quotes && snapshot.quotes[group]) || [];
  const quote = list.find((item) => item && item.symbol === symbol);
  if (!quote || !quote.ok || quote.value == null) return null;
  return quote;
}

function namedMove(snapshot, group, symbol, name) {
  const quote = quoteOf(snapshot, group, symbol);
  if (!quote) return name + " : Donnée indisponible";
  const change =
    quote.changePct != null && Number.isFinite(Number(quote.changePct))
      ? " (" + (Number(quote.changePct) > 0 ? "+" : "") + Number(quote.changePct).toFixed(2) + " %)"
      : "";
  return name + " : " + quote.value + change;
}

function rankedMoves(snapshot) {
  return MOVE_WATCH.map(([group, symbol, name]) => {
    const quote = quoteOf(snapshot, group, symbol);
    if (!quote || quote.changePct == null || !Number.isFinite(Number(quote.changePct))) return null;
    return { name, value: quote.value, changePct: Number(quote.changePct) };
  })
    .filter(Boolean)
    .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
}

function signedPct(value) {
  return (value > 0 ? "+" : "") + value.toFixed(2) + " %";
}

function movePhrase(changePct) {
  const size = Math.abs(changePct).toFixed(2) + " %";
  if (changePct > 0) return "a monté de " + size;
  if (changePct < 0) return "a baissé de " + size;
  return "n’a pas bougé";
}

function sourceLabel(source) {
  const key = String(source || "").toLowerCase();
  if (key === "fed") return "Fed";
  if (key === "ecb") return "BCE";
  if (key === "boe") return "Banque d’Angleterre";
  if (key === "boj") return "Banque du Japon";
  return source || "Source";
}

function studentReportUsable(text) {
  const body = String(text || "");
  if (!body.includes("## En 5 lignes") || !body.includes("## À faire aujourd’hui")) return false;
  if (/Sources qui ont répondu|Fournisseurs OK|worker,\s*fred/i.test(body)) return false;
  if (/\bCPI\s*:\s*\d{3}/i.test(body) || /\bPCE\s*:\s*\d{3}/i.test(body)) return false;
  if ((body.match(/Ce qu.il ne faut pas en conclure/gi) || []).length > 1) return false;
  return true;
}

function section(title, fact, interpretation, missing) {
  return {
    title,
    fact: fact || "Donnée indisponible",
    interpretation: interpretation || "Pas d'interprétation : faits insuffisants.",
    hypothesis: "Hypothèse de travail uniquement — à invalider si les faits du jour contredisent le cadre.",
    missing: missing || [],
  };
}

function buildDeterministic(snapshot, previous) {
  const sessions = snapshot.sessions || marketSessions(new Date());
  const weekend = !!sessions.weekend;
  const news = snapshot.news || [];
  const missing = snapshot.missing || [];

  const sections = [
    section(
      "1. Synthèse exécutive",
      "Session : " +
        sessions.current +
        ". Fournisseurs OK : " +
        (snapshot.providers || []).filter((p) => p.ok).map((p) => p.id).join(", ") +
        ".",
      "Lecture de contexte uniquement. Aucune recommandation d'exécution."
    ),
    section(
      "2. Rétrospective 24 h",
      news
        .slice(0, 5)
        .map((n) => n.title + " [" + n.source + "]")
        .join(" | ") || "Donnée indisponible — aucun titre RSS collecté.",
      "Les titres officiels ne sont pas encore classés comme choc de marché tant que les prix et taux ne confirment pas."
    ),
    section(
      "3. Session asiatique",
      weekend
        ? "Week-end : session asiatique cash inactive."
        : namedMove(snapshot, "indices", "NIKKEI", "Nikkei") + " · " + namedMove(snapshot, "forex", "USDJPY", "Dollar-yen"),
      "La session asiatique sert de contexte, pas de signal isolé."
    ),
    section(
      "4. Contexte macroéconomique",
      [
        "CPI : " + fmt(findMacro(snapshot, "cpi")),
        "PCE : " + fmt(findMacro(snapshot, "pce")),
        "Chômage : " + fmt(findMacro(snapshot, "unrate")),
        "Emploi : " + fmt(findMacro(snapshot, "payems")),
        "PIB : " + fmt(findMacro(snapshot, "gdp")),
      ].join(" · "),
      "Les indices de prix FRED sont des niveaux ; l'inflation en glissement doit être recalculée plus tard, pas inventée ici."
    ),
    section(
      "5. Banques centrales",
      "Fed Funds : " +
        fmt(findMacro(snapshot, "fedfunds")) +
        " · titres Fed/BCE dans News Intelligence.",
      "Une décision de taux n'est retenue que si elle figure dans une source collectée."
    ),
    section(
      "6. Conditions de liquidité",
      [
        "SOFR : " + fmt(findMacro(snapshot, "sofr")),
        "RRP : " + fmt(findMacro(snapshot, "rrp")),
        "TGA : " + fmt(findMacro(snapshot, "tga")),
        "Bilan Fed : " + fmt(findMacro(snapshot, "walcl")),
        "Réserves : " + fmt(findMacro(snapshot, "wresbal")),
      ].join(" · "),
      "Liquidité = lecture de stocks officiels, pas un timing d'entrée."
    ),
    section(
      "7. Marché obligataire",
      [
        "2Y " + fmt(findMacro(snapshot, "us2y")),
        "10Y " + fmt(findMacro(snapshot, "us10y")),
        "Réel 10Y " + fmt(findMacro(snapshot, "real10y")),
        "Spread 10-2 " + fmt(findMacro(snapshot, "spread10y2y")),
      ].join(" · "),
      "Les rendements FRED sont des observations quotidiennes, pas des ticks."
    ),
    section(
      "8. Dollar et devises",
      quoteLine(snapshot, "forex", "EURUSD") +
        " · " +
        quoteLine(snapshot, "forex", "USDJPY") +
        " · DXY worker si disponible.",
      "Les taux BCE sont des références 14h15, distincts du flux Worker."
    ),
    section(
      "9. Or et métaux",
      quoteLine(snapshot, "metals", "XAUUSD") + " · " + quoteLine(snapshot, "metals", "XAGUSD"),
      "L'or se lit avec taux réels et dollar — voir Macro Edge pour les corrélations."
    ),
    section(
      "10. Indices",
      ["SPX", "NASDAQ", "DOW", "DAX", "CAC40"]
        .map((s) => quoteLine(snapshot, "indices", s))
        .join(" · "),
      "Les indices cash suivent leurs horaires ; hors séance, le dernier print n'est pas un live."
    ),
    section(
      "11. Énergie",
      quoteLine(snapshot, "energy", "WTI") +
        " · " +
        quoteLine(snapshot, "energy", "BRENT") +
        " · " +
        fmt(findMacro(snapshot, "eiaCrude")),
      "Les stocks EIA sont une publication hebdomadaire. Une variation absente n'est pas inventée."
    ),
    section(
      "12. Crypto-actifs",
      ["BTC", "ETH", "SOL"]
        .map((s) => quoteLine(snapshot, "crypto", s))
        .join(" · "),
      "Crypto 24/7 : le prix agrégé n'est pas un carnet d'ordres unique."
    ),
    section(
      "13. Actualités géopolitiques",
      news.filter((n) => n.importance === "high").map((n) => n.title).join(" | ") ||
        "Pas de titre officiel classé high dans le flux collecté.",
      "Le Desk ne reproduit pas les articles ; il pointe vers la source."
    ),
    section(
      "14. Catalyseurs du jour",
      (function () {
        const dateKey = parisParts(new Date(snapshot.generatedAt || Date.now())).dateKey;
        const today = reportDayEvents(snapshot, dateKey);
        if (today.length) return dayLine(today);
        if (calendarReady(snapshot)) return "Aucun rendez-vous daté d’aujourd’hui dans le calendrier collecté.";
        return "Donnée indisponible — le calendrier économique n’a pas répondu. Aucun horaire n’est inventé.";
      })(),
      "Horaires convertis en heure de Paris quand la source donne une heure. Une source absente n’est pas remplacée."
    ),
    section(
      "15. Hypothèses et invalidation",
      "Cadre : contexte avant technique. Invalidation = publication officielle contraire ou cassure du driver suivi (taux réels, dollar, liquidité).",
      "Toute hypothèse reste pédagogique."
    ),
    section(
      "16. Risques particuliers",
      weekend
        ? "Gap de réouverture week-end / liquidité réduite."
        : calendarReady(snapshot)
          ? "Relire les annonces datées du jour avant la séance."
          : "Annonces non capturées : le calendrier économique n’a pas répondu.",
      "Le risque opérationnel prime sur le récit."
    ),
    section(
      "17. Changements depuis le précédent rapport",
      previous
        ? "Rapport précédent : " + previous.dateKey + " (" + (previous.generatedAt || "") + ")."
        : "Premier rapport archivé ou précédent absent.",
      previous ? "Comparer archives Market Memory." : "Pas de comparaison possible."
    ),
    section(
      "18. Sources et limites",
      (snapshot.providers || [])
        .map((p) => p.id + "=" + (p.ok ? "ok" : p.disabled ? "off" : "ko"))
        .join(", "),
      "Limites : pas de COT, pas d'EIA, pas de BLS direct, Yahoo désactivé, IA seulement si clé."
    ),
  ];

  const dateKey = parisParts(new Date(snapshot.generatedAt || Date.now())).dateKey;
  const today = reportDayEvents(snapshot, dateKey);
  const moves = rankedMoves(snapshot);
  const top = moves[0] || null;
  const importantNews = news.filter((item) => item && item.importance === "high");
  const newsForStudent = (importantNews.length ? importantNews : news).slice(0, 5);
  const us10y = findMacro(snapshot, "us10y");
  const real10y = findMacro(snapshot, "real10y");

  const fiveLines = [
    "1. Séance : " + (sessions.current || "Donnée indisponible") + (weekend ? ". Marchés cash fermés." : "."),
    "2. " +
      (top
        ? "Plus fort mouvement collecté : " + top.name + " " + signedPct(top.changePct) + ", à " + top.value + "."
        : "Plus fort mouvement collecté : Donnée indisponible."),
    "3. " +
      namedMove(snapshot, "metals", "XAUUSD", "Or") +
      ". " +
      namedMove(snapshot, "forex", "EURUSD", "Euro-dollar") +
      ". " +
      (us10y && us10y.ok ? "Taux US à 10 ans : " + us10y.value + " %." : "Taux US à 10 ans : Donnée indisponible."),
    "4. " + inflationLine(snapshot, "cpi", "Inflation CPI") + ".",
    "5. " +
      (today.length
        ? "Rendez-vous du jour : " + dayLine(today) + "."
        : calendarReady(snapshot)
          ? "Aucun rendez-vous daté d’aujourd’hui n’a été collecté."
          : "Le calendrier économique n’a pas répondu. Aucun horaire n’est inventé."),
  ];

  const moveLines = MOVE_WATCH.map(([group, symbol, name]) => "- " + namedMove(snapshot, group, symbol, name));

  const newsLines = newsForStudent.length
    ? newsForStudent.map((item) => "- " + sourceLabel(item.source) + " : " + (item.title || "titre indisponible"))
    : ["- Aucun titre officiel n’a été collecté."];

  const watch =
    top && Math.abs(top.changePct) >= 0.5
      ? "Aujourd’hui, " +
        top.name +
        " " +
        movePhrase(top.changePct) +
        ". En fin de séance, vérifie si le taux US à 10 ans, le dollar ou l’or ont bougé dans le même temps. Note les trois chiffres. Ce n’est pas un ordre d’achat ou de vente."
      : "Aujourd’hui, les cours collectés ont peu bougé. Note le taux réel US à 10 ans" +
        (real10y && real10y.ok ? " (" + real10y.value + " %)" : "") +
        ", l’euro-dollar et l’or. Compare-les en fin de séance. Ce n’est pas un ordre d’achat ou de vente.";

  const markdown = [
    "Lecture du jour pour un élève. Les chiffres viennent des sources collectées. Une donnée absente est marquée « Donnée indisponible ». Aucun ordre de marché.",
    "## En 5 lignes\n\n" + fiveLines.join("\n"),
    "## Ce qui a bougé\n\n" +
      moveLines.join("\n") +
      (weekend ? "\n\nWeek-end : les indices cash sont fermés. Le dernier cours n’est pas un prix en direct." : ""),
    "## Macro\n\n" +
      [
        "- " + inflationLine(snapshot, "cpi", "Inflation CPI"),
        "- " + inflationLine(snapshot, "pce", "Inflation PCE"),
        "- " + studentFmt(findMacro(snapshot, "unrate"), "Chômage"),
        "- " + studentFmt(findMacro(snapshot, "payems"), "Emploi"),
        "- " + studentFmt(findMacro(snapshot, "fedfunds"), "Taux directeur de la Fed"),
      ].join("\n") +
      "\n\nLe pourcentage sur un an compare les prix avec ceux d’il y a un an. L’indice brut n’est pas ce pourcentage.",
    "## Taux, dollar, or\n\n" +
      [
        "- " + studentFmt(findMacro(snapshot, "us2y"), "Taux US à 2 ans"),
        "- " + (us10y && us10y.ok ? "Taux US à 10 ans : " + us10y.value + " %" : "Taux US à 10 ans : Donnée indisponible"),
        "- " + (real10y && real10y.ok ? "Taux réel US à 10 ans : " + real10y.value + " %" : "Taux réel US à 10 ans : Donnée indisponible"),
        "- " + namedMove(snapshot, "forex", "EURUSD", "Euro-dollar"),
        "- " + namedMove(snapshot, "metals", "XAUUSD", "Or"),
      ].join("\n") +
      "\n\nL’or se lit avec le taux réel et le dollar. Le taux réel, c’est le taux à 10 ans moins l’inflation attendue.",
    "## News\n\n" +
      newsLines.join("\n") +
      "\n\nLe titre reste dans la langue de la source. Une news ne prouve pas, à elle seule, un mouvement de prix.",
    "## À faire aujourd’hui\n\n" +
      watch +
      (today.length
        ? "\n\nRendez-vous du jour : " + dayLine(today)
        : "") +
      (previous ? "\n\nRapport précédent : " + previous.dateKey + "." : "") +
      "\n\nCe texte sert à lire le marché. Il ne remplace pas le cours.",
  ].join("\n\n");

  return { sections, markdown, missing };
}

async function generateReport(options) {
  const store = options.store;
  const snapshot = options.snapshot || store.loadSnapshot();
  if (!snapshot) {
    const err = new Error("snapshot_missing");
    err.code = "NO_SNAPSHOT";
    throw err;
  }
  const now = options.now || new Date();
  const paris = parisParts(now);
  const dateKey = options.dateKey || paris.dateKey;
  const existing = store.loadReport(dateKey);
  if (existing && existing.status === "published" && !options.force) {
    return existing;
  }
  const dates = store.listReports().map((r) => r.dateKey).filter((d) => d < dateKey);
  const previous = dates.length ? store.loadReport(dates[0]) : null;
  const deterministic = buildDeterministic(snapshot, previous);
  recordChartQuotes(store, snapshot, null);
  const charts = buildReportCharts({ store, snapshot });
  store.bumpUsage("report");

  let mode = "deterministic";
  let ai = { skipped: true, reason: aiStatus().reason };
  let body = deterministic.markdown;
  if (options.useAi !== false) {
    ai = await synthesizeWithAi(snapshot, deterministic);
    if (ai.ok && ai.text && studentReportUsable(ai.text)) {
      mode = "ai+" + (ai.provider || "model");
      store.bumpUsage("ai");
      body = ai.text;
    } else if (ai.ok && ai.text) {
      store.pushError({ kind: "ai", message: "rapport_ia_peu_lisible" });
    } else if (!ai.skipped) {
      store.pushError({ kind: "ai", message: ai.error || ai.reason, detail: ai.suspicious || null });
    }
  }

  const report = {
    dateKey,
    title:
      (paris.weekend ? "Weekend Intelligence Report" : "Morning Intelligence Report") +
      " — " +
      dateKey,
    status: options.publish === false ? "draft" : "published",
    needsReview: true,
    weekend: !!paris.weekend,
    generatedAt: new Date().toISOString(),
    timezone: "Europe/Paris",
    mode,
    philosophy: PHILOSOPHY,
    sections: deterministic.sections,
    markdown: body,
    annexMarkdown: deterministic.markdown,
    missing: deterministic.missing,
    charts,
    snapshotAt: snapshot.generatedAt,
    providers: snapshot.providers,
    ai: {
      used: mode !== "deterministic",
      status: aiStatus(),
      error: ai.ok ? null : [ai.error || ai.reason, ai.detail].filter(Boolean).join(" · ") || null,
    },
    disclaimer:
      "Outil d'information, de recherche et de pédagogie. Aucune recommandation personnalisée d'achat ou de vente. Aucune promesse de rentabilité.",
  };
  store.saveReport(report);
  return report;
}

module.exports = { generateReport, buildDeterministic, yoyChange, studentReportUsable };
