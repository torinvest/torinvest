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

function quoteMove(snapshot, group, symbol, name) {
  const list = (snapshot.quotes && snapshot.quotes[group]) || [];
  const q = list.find((item) => item && item.symbol === symbol) || (snapshot.chartQuotes && snapshot.chartQuotes[symbol]) || null;
  if (!q || !q.ok || q.value == null) return name + " : Donnée indisponible";
  const change = q.changePct != null && Number.isFinite(Number(q.changePct)) ? ", " + (Number(q.changePct) > 0 ? "+" : "") + Number(q.changePct).toFixed(2) + " %" : "";
  return name + " : " + q.value + change;
}

function dayEvents(snapshot, dateKey) {
  return ((snapshot && snapshot.calendar) || []).filter((event) => String(event.date || event.start || "").slice(0, 10) === dateKey);
}

function studentFmt(row, label) {
  if (!row || !row.ok || row.value == null) return label + " : Donnée indisponible";
  const unit = !row.unit || row.unit === "index" ? "" : " " + row.unit;
  const period = row.period ? " (" + row.period + ")" : "";
  return label + " : " + row.value + unit + period;
}

function studentQuote(snapshot, group, symbol) {
  const list = (snapshot.quotes && snapshot.quotes[group]) || [];
  const q = list.find((x) => x.symbol === symbol);
  if (!q || !q.ok) return symbol + " : Donnée indisponible";
  const ch =
    q.changePct != null && Number.isFinite(q.changePct) ? " (" + q.changePct.toFixed(2) + " %)" : "";
  return symbol + " : " + q.value + ch;
}

function joinFacts(parts) {
  return parts.filter(Boolean).join(". ") + ".";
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
        : quoteLine(snapshot, "indices", "NIKKEI") + " · " + quoteLine(snapshot, "forex", "USDJPY"),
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
      (snapshot.calendar || []).length
        ? "Événements CHRONOS disponibles : " + snapshot.calendar.length
        : "Donnée indisponible — calendrier économique live non branché (BLS/ICS bloqué). Voir CHRONOS et le calendrier La Forge.",
      "Sans calendrier officiel live, aucun horaire d'annonce n'est inventé."
    ),
    section(
      "15. Hypothèses et invalidation",
      "Cadre : contexte avant technique. Invalidation = publication officielle contraire ou cassure du driver suivi (taux réels, dollar, liquidité).",
      "Toute hypothèse reste pédagogique."
    ),
    section(
      "16. Risques particuliers",
      weekend ? "Gap de réouverture week-end / liquidité réduite." : "Annonces non capturées faute de calendrier live.",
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

  function block(title, happened, why, not) {
    return (
      "## " +
      title +
      "\n\n**Ce qui s'est passé.** " +
      happened +
      "\n\n**Pourquoi ça compte.** " +
      why +
      "\n\n**Ce qu'il ne faut pas en conclure.** " +
      not +
      "\n"
    );
  }

  const markdown = [
    "Ce rapport sert à comprendre le contexte du jour. Les chiffres viennent des sources collectées. Un chiffre absent est marqué « Donnée indisponible ». C'est une lecture pédagogique, sans ordre de marché.",
    block(
      "En 5 lignes",
      joinFacts([
        "Séance : " + (sessions.current || "Donnée indisponible"),
        quoteMove(snapshot, "metals", "XAUUSD", "Or"),
        quoteMove(snapshot, "forex", "EURUSD", "Euro dollar"),
        findMacro(snapshot, "us10y") && findMacro(snapshot, "us10y").ok
          ? "Taux US à 10 ans : " + findMacro(snapshot, "us10y").value + " %"
          : "Taux US à 10 ans : Donnée indisponible",
        dayEvents(snapshot, parisParts(new Date(snapshot.generatedAt || Date.now())).dateKey).length
          ? "Rendez-vous datés d’aujourd’hui : " +
            dayEvents(snapshot, parisParts(new Date(snapshot.generatedAt || Date.now())).dateKey)
              .map((event) => event.title || event.name || "événement")
              .join(" · ")
          : "Aucun rendez-vous daté d’aujourd’hui dans le calendrier collecté",
      ]),
      "On commence par la séance, les mouvements déjà collectés, et les rendez-vous dont la date est connue.",
      "Une séance ouverte, ou un cours qui bouge, ne donne pas un signal d’entrée."
    ),
    block(
      "Ce qui a bougé",
      joinFacts([
        news
          .slice(0, 4)
          .map((n) => n.title)
          .join(". ") || "Aucun titre officiel collecté",
        weekend
          ? "Week-end : la session asiatique cash est fermée"
          : studentQuote(snapshot, "indices", "NIKKEI") + ". " + studentQuote(snapshot, "forex", "USDJPY"),
      ]),
      "Les titres officiels et la session asiatique donnent le décor. Ils se lisent ensemble.",
      "Un titre de la Fed ou de la BCE n'est pas encore un choc de marché tant que les prix et les taux ne le confirment pas."
    ),
    block(
      "Macro et banques centrales",
      joinFacts([
        inflationLine(snapshot, "cpi", "Inflation CPI"),
        inflationLine(snapshot, "pce", "Inflation PCE"),
        studentFmt(findMacro(snapshot, "unrate"), "Chômage"),
        studentFmt(findMacro(snapshot, "payems"), "Emploi"),
        studentFmt(findMacro(snapshot, "gdp"), "PIB"),
        studentFmt(findMacro(snapshot, "fedfunds"), "Taux directeur de la Fed"),
      ]),
      "Le glissement annuel compare l’indice des prix avec celui d’il y a un an. Le chômage et l’emploi décrivent le marché du travail. Le taux Fed Funds est le taux directeur américain.",
      "Un indice de prix n’est pas encore un pourcentage. Si l’historique manque, le glissement reste indisponible."
    ),
    block(
      "Taux, dollar, or",
      joinFacts([
        studentFmt(findMacro(snapshot, "sofr"), "SOFR, taux du dollar au jour le jour"),
        studentFmt(findMacro(snapshot, "rrp"), "RRP, liquidité placée à la Fed"),
        studentFmt(findMacro(snapshot, "tga"), "TGA, compte du Trésor à la Fed"),
        studentFmt(findMacro(snapshot, "us2y"), "Taux US à 2 ans"),
        studentFmt(findMacro(snapshot, "us10y"), "Taux US à 10 ans"),
        studentFmt(findMacro(snapshot, "real10y"), "Taux réel US à 10 ans"),
        studentQuote(snapshot, "forex", "EURUSD"),
        studentQuote(snapshot, "forex", "USDJPY"),
        studentQuote(snapshot, "metals", "XAUUSD"),
      ]),
      "Le SOFR est le taux au jour le jour du dollar. Le 2 ans et le 10 ans sont des rendements d'État US. Le taux réel 10 ans est le 10 ans moins l'inflation attendue. L'or se lit avec ces taux et avec le dollar.",
      "Ces niveaux décrivent le climat. Ils ne disent pas où entrer."
    ),
    block(
      "Indices, énergie, crypto",
      joinFacts(
        ["SPX", "NASDAQ", "DOW", "DAX", "CAC40"]
          .map((s) => studentQuote(snapshot, "indices", s))
          .concat(["WTI", "BRENT"].map((s) => studentQuote(snapshot, "energy", s)))
          .concat([
            studentFmt(findMacro(snapshot, "eiaCrude"), "Stocks commerciaux de brut US"),
            studentFmt(findMacro(snapshot, "eiaCushing"), "Stocks de brut à Cushing"),
          ])
          .concat(["BTC", "ETH", "SOL"].map((s) => studentQuote(snapshot, "crypto", s)))
      ),
      "Les indices suivent les horaires de bourse. Hors séance, le dernier cours n'est pas un prix en direct. Les stocks EIA disent si le brut commercial monte ou baisse d'une semaine à l'autre.",
      "Un prix crypto agrégé ne vient pas d'une seule plateforme. Un stock absent reste marqué indisponible : sa variation n'est pas inventée."
    ),
    block(
      "News à connaître",
      news.filter((n) => n.importance === "high").map((n) => n.title).join(". ") ||
        "Pas de titre officiel classé important dans le flux collecté.",
      "Le Desk donne le titre et la source. Il ne recopie pas l'article.",
      "Une news importante n'est pas automatiquement un mouvement de prix."
    ),
    block(
      "Ce qui manque",
      (snapshot.calendar || []).length
        ? "Rendez-vous collectés : " +
          snapshot.calendar
            .slice(0, 6)
            .map((event) => (event.date || "date indisponible") + " · " + (event.title || event.name || "événement"))
            .join(" · ")
        : "Aucun rendez-vous daté n’a été collecté. Aucune heure n’est inventée.",
      "Le calendrier ne montre que les événements dont la date a été collectée. Une heure absente reste absente.",
      "Une donnée manquante n'est pas un signal caché. On attend la publication officielle."
    ),
    block(
      "À retenir pour un élève",
      previous
        ? "Le rapport précédent date du " + previous.dateKey + ". On compare seulement ce qui a vraiment changé dans les faits."
        : "C'est le premier rapport archivé, ou le précédent est absent. Pas de comparaison possible.",
      "On lit d'abord le contexte, ensuite la technique. Une idée de travail tombe si une publication officielle la contredit, ou si le taux réel, le dollar ou la liquidité cassent.",
      "Ce texte est pédagogique. Il ne remplace pas le cours, et il ne donne aucun ordre de marché."
    ),
  ].join("\n");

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
    if (ai.ok && ai.text) {
      mode = "ai+" + (ai.provider || "model");
      store.bumpUsage("ai");
      body = ai.text;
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

module.exports = { generateReport, buildDeterministic, yoyChange };
