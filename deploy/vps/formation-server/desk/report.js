/**
 * Morning Intelligence Report — déterministe + IA optionnelle.
 * Un rapport principal par date Europe/Paris.
 */
"use strict";

const { parisParts, marketSessions } = require("./sessions");
const { PHILOSOPHY } = require("./config");
const { synthesizeWithAi, aiStatus } = require("./ai");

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
      quoteLine(snapshot, "energy", "WTI") + " · " + quoteLine(snapshot, "energy", "BRENT"),
      "Stocks EIA : connecteur non activé (clé). Ne pas inventer de variation de stocks."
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

  function fact(title) {
    const row = sections.find((s) => s.title === title);
    return row ? row.fact : "Donnée indisponible";
  }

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
      fact("1. Synthèse exécutive"),
      "On commence par la séance en cours et par les sources qui ont vraiment répondu.",
      "Une séance ouverte ne donne pas un signal d'entrée."
    ),
    block(
      "Ce qui a bougé",
      fact("2. Rétrospective 24 h") + " · " + fact("3. Session asiatique"),
      "Les titres officiels et la session asiatique donnent le décor. Ils se lisent ensemble, pas comme un trade isolé.",
      "Un titre de la Fed ou de la BCE n'est pas encore un choc de marché tant que les prix et les taux ne le confirment pas."
    ),
    block(
      "Macro et banques centrales",
      fact("4. Contexte macroéconomique") + " · " + fact("5. Banques centrales"),
      "Le CPI et le PCE mesurent les prix. Le chômage et l'emploi décrivent le marché du travail. Le taux Fed Funds est le taux directeur américain.",
      "Un niveau d'indice n'est pas encore l'inflation en pourcentage. On ne calcule pas ce pourcentage ici s'il n'a pas été collecté."
    ),
    block(
      "Taux, dollar, or",
      fact("6. Conditions de liquidité") +
        " · " +
        fact("7. Marché obligataire") +
        " · " +
        fact("8. Dollar et devises") +
        " · " +
        fact("9. Or et métaux"),
      "Le SOFR est le taux au jour le jour du dollar. Le 2 ans et le 10 ans sont des rendements d'État US. Le rendement réel 10 ans est le 10 ans moins l'inflation attendue. L'or se lit avec ces taux et avec le dollar.",
      "Ces niveaux décrivent le climat. Ils ne disent pas où entrer."
    ),
    block(
      "Indices, énergie, crypto",
      fact("10. Indices") + " · " + fact("11. Énergie") + " · " + fact("12. Crypto-actifs"),
      "Les indices cash suivent les horaires de bourse. Hors séance, le dernier cours n'est pas un prix live. Le pétrole et la crypto se lisent comme contexte.",
      "Un prix agrégé crypto n'est pas le carnet d'un seul exchange. Les stocks de pétrole EIA ne sont pas branchés : on n'invente pas leur variation."
    ),
    block(
      "News à connaître",
      fact("13. Actualités géopolitiques"),
      "Le Desk pointe vers la source officielle. Il ne recopie pas l'article.",
      "Une news importante n'est pas automatiquement un mouvement de prix."
    ),
    block(
      "Ce qui manque",
      fact("14. Catalyseurs du jour") + " · " + fact("16. Risques particuliers") + " · " + fact("18. Sources et limites"),
      "Sans calendrier économique live, aucun horaire d'annonce n'est inventé. Les sources éteintes restent éteintes.",
      "Une donnée manquante n'est pas un signal caché. On attend la publication officielle."
    ),
    block(
      "À retenir pour un élève",
      fact("15. Hypothèses et invalidation") + " · " + fact("17. Changements depuis le précédent rapport"),
      "On lit d'abord le contexte, ensuite la technique. Une idée de travail tombe si une publication officielle la contredit, ou si le driver suivi casse (taux réels, dollar, liquidité).",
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

module.exports = { generateReport, buildDeterministic };
