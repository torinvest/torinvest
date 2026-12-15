#!/usr/bin/env node
/**
 * Génère la-forge/js/ie-course-data.js — curriculum L'Intelligence Économique.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const content = require("./ie-content");

const PARTS = [
  {
    id: "ie-fondements",
    title: "Partie I — Les fondements de l'économie",
    week: "Modules 01–04",
    hours: 5,
    blurb: "Science économique, circuit, monnaie et cycles — socle avant les écoles.",
    school: null,
  },
  {
    id: "ie-autrichienne",
    title: "Partie II — L'école autrichienne",
    week: "Modules 05–11",
    hours: 9,
    blurb: "Action humaine, capital, crédit, ABCT et applications marchés.",
    school: "autrichienne",
  },
  {
    id: "ie-keynesienne",
    title: "Partie III — L'école keynésienne",
    week: "Modules 12–18",
    hours: 9,
    blurb: "Demande effective, multiplicateur, IS-LM, politiques et conjoncture.",
    school: "keynesienne",
  },
  {
    id: "ie-monetariste",
    title: "Partie IV — L'école monétariste",
    week: "Modules 19–24",
    hours: 8,
    blurb: "MV=PY, inflation, Phillips, règles monétaires et liquidité.",
    school: "monetariste",
  },
  {
    id: "ie-confrontation",
    title: "Partie V — Confrontation & application",
    week: "Modules 25–30",
    hours: 9,
    blurb: "Comparaison, histoire, régimes, intermarchés, desk Torinvest.",
    school: null,
  },
];

function mod(id, part, num, title, desc, minutes, ready) {
  return {
    id,
    part,
    href: "/intelligence-economique/module.html?id=" + id,
    num,
    title,
    desc,
    minutes: minutes || 80,
    elite: false,
    ready: !!ready,
  };
}

/** Catalogue complet (30) — seuls ready:true ont une leçon livrée. */
const MODULES = [
  mod("ie01-science-economique", "ie-fondements", "IE01", "La science économique", "Rareté · arbitrages · positif/normatif · ~80 min", 80, true),
  mod("ie02-fonctionnement-economie", "ie-fondements", "IE02", "Le fonctionnement d'une économie", "PIB · offre/demande globale · circuit · ~80 min", 80, true),
  mod("ie03-monnaie-systeme-bancaire", "ie-fondements", "IE03", "La monnaie et le système bancaire", "Fiduciaire · crédit · agrégats · banques centrales · ~90 min", 90, true),
  mod("ie04-cycles-economiques", "ie-fondements", "IE04", "Les cycles économiques", "Expansion · récession · crédit · indicateurs · ~80 min", 80, true),

  mod("ie05-origines-autrichienne", "ie-autrichienne", "IE05", "Origines de l'école autrichienne", "Menger → Schiff · biographies intellectuelles · ~90 min", 90, true),
  mod("ie06-action-humaine", "ie-autrichienne", "IE06", "L'action humaine et la valeur subjective", "Praxéologie · utilité marginale · entrepreneur · ~90 min", 90, true),
  mod("ie07-epargne-capital", "ie-autrichienne", "IE07", "Épargne, capital et préférence temporelle", "Triangle de Hayek · taux naturel · ~90 min", 90, true),
  mod("ie08-monnaie-credit", "ie-autrichienne", "IE08", "Monnaie et expansion du crédit", "Régression monétaire · Cantillon · ~90 min", 90, true),
  mod("ie09-abct", "ie-autrichienne", "IE09", "Théorie autrichienne des cycles (ABCT)", "Malinvestment · bulles · liquidation · ~100 min", 100, true),
  mod("ie10-banques-centrales", "ie-autrichienne", "IE10", "Banques centrales et interventionnisme", "QE/QT · aléa moral · zombies · ~90 min", 90, true),
  mod("ie11-autrichienne-marches", "ie-autrichienne", "IE11", "Application autrichienne aux marchés", "Crédit · spreads · or · Bitcoin · ~90 min", 90, true),

  mod("ie12-origines-keynes", "ie-keynesienne", "IE12", "Origines du keynésianisme", "Grande Dépression · Keynes → Minsky · ~90 min", 90, true),
  mod("ie13-demande-effective", "ie-keynesienne", "IE13", "La demande effective", "PMC · paradoxe de l'épargne · animal spirits · ~90 min", 90, true),
  mod("ie14-multiplicateur", "ie-keynesienne", "IE14", "Le multiplicateur keynésien", "Dépenses · fuites · limites · ~90 min", 90, true),
  mod("ie15-politiques-budgetaires", "ie-keynesienne", "IE15", "Les politiques budgétaires", "Déficits · austérité · éviction · ~90 min", 90, true),
  mod("ie16-is-lm", "ie-keynesienne", "IE16", "Le modèle IS-LM", "IS · LM · trappe à liquidité · IS-MP · ~100 min", 100, true),
  mod("ie17-chomage-inflation", "ie-keynesienne", "IE17", "Chômage, inflation et anticipations", "Phillips · Minsky · rigidités · ~90 min", 90, true),
  mod("ie18-keynes-marches", "ie-keynesienne", "IE18", "Application keynésienne aux marchés", "NFP · PMI · consommation · ~90 min", 90, true),

  mod("ie19-origines-monetarisme", "ie-monetariste", "IE19", "Origines du monétarisme", "Fisher · Friedman · stagflation · ~90 min", 90, true),
  mod("ie20-theorie-quantitative", "ie-monetariste", "IE20", "Théorie quantitative de la monnaie", "MV = PY · vélocité · M2 · ~100 min", 100, true),
  mod("ie21-inflation-deflation", "ie-monetariste", "IE21", "Inflation et déflation", "CPI · stagflation · hyperinflation · ~90 min", 90, true),
  mod("ie22-phillips-anticipations", "ie-monetariste", "IE22", "Anticipations et courbe de Phillips", "NAIRU · court/long terme · ~90 min", 90, true),
  mod("ie23-regles-monetaires", "ie-monetariste", "IE23", "Règles monétaires et banques centrales", "Taylor · ciblage · forward guidance · ~90 min", 90, true),
  mod("ie24-monetarisme-marches", "ie-monetariste", "IE24", "Application monétariste aux marchés", "Bilan Fed · taux réels · liquidité · ~90 min", 90, true),

  mod("ie25-comparaison-ecoles", "ie-confrontation", "IE25", "Comparaison intégrale des trois écoles", "Tableaux · hypothèses · limites · ~100 min", 100, true),
  mod("ie26-etudes-historiques", "ie-confrontation", "IE26", "Dix grandes études historiques", "1923 → 2020 · lectures croisées · ~120 min", 120, true),
  mod("ie27-regimes-macro", "ie-confrontation", "IE27", "Les régimes macroéconomiques", "Goldilocks · chocs · retournements · ~90 min", 90, true),
  mod("ie28-intermarches", "ie-confrontation", "IE28", "L'analyse intermarchés", "Or · equities · DXY · yields · VIX · ~100 min", 100, true),
  mod("ie29-dashboard-torinvest", "ie-confrontation", "IE29", "Tableau de bord macro Torinvest", "Diagnostics AT / Keynes / monétaire · ~100 min", 100, true),
  mod("ie30-these-independante", "ie-confrontation", "IE30", "Construire une thèse macro indépendante", "Scénarios · invalidation · Price Action · ~120 min", 120, true),
];

/** Aligné sur lesson-core.js : quiz = { q, a, correct } ; practice = { q, options, correct } */
function normalizeQuiz(items) {
  return (items || []).map(function (q) {
    return {
      q: q.q,
      a: q.a || q.options || [],
      correct: q.correct != null ? q.correct : q.answer,
      explain: q.explain || "",
      wrongExplain: q.wrongExplain || "",
    };
  });
}

function normalizePractice(items) {
  return (items || []).map(function (p) {
    const out = {
      q: p.q,
      options: p.options || p.a || [],
      correct: p.correct != null ? p.correct : p.answer,
      explain: p.explain || "",
    };
    if (p.type) out.type = p.type;
    return out;
  });
}

function buildLesson(raw) {
  const steps = raw.steps || [];
  return {
    objectives: raw.objectives || [],
    steps: steps,
    totalSteps: Math.max(12, steps.length),
    practice: normalizePractice(raw.practice),
    quiz: normalizeQuiz(raw.quiz),
    review: raw.review || null,
    glossary: raw.glossary || [],
    sources: raw.sources || [],
  };
}

const LESSONS = {};
const contentMap = {
  "ie01-science-economique": content.m01,
  "ie02-fonctionnement-economie": content.m02,
  "ie03-monnaie-systeme-bancaire": content.m03,
  "ie04-cycles-economiques": content.m04,
  "ie05-origines-autrichienne": content.m05,
  "ie06-action-humaine": content.m06,
  "ie07-epargne-capital": content.m07,
  "ie08-monnaie-credit": content.m08,
  "ie09-abct": content.m09,
  "ie10-banques-centrales": content.m10,
  "ie11-autrichienne-marches": content.m11,
  "ie12-origines-keynes": content.m12,
  "ie13-demande-effective": content.m13,
  "ie14-multiplicateur": content.m14,
  "ie15-politiques-budgetaires": content.m15,
  "ie16-is-lm": content.m16,
  "ie17-chomage-inflation": content.m17,
  "ie18-keynes-marches": content.m18,
  "ie19-origines-monetarisme": content.m19,
  "ie20-theorie-quantitative": content.m20,
  "ie21-inflation-deflation": content.m21,
  "ie22-phillips-anticipations": content.m22,
  "ie23-regles-monetaires": content.m23,
  "ie24-monetarisme-marches": content.m24,
  "ie25-comparaison-ecoles": content.m25,
  "ie26-etudes-historiques": content.m26,
  "ie27-regimes-macro": content.m27,
  "ie28-intermarches": content.m28,
  "ie29-dashboard-torinvest": content.m29,
  "ie30-these-independante": content.m30,
};

for (const m of MODULES) {
  if (!m.ready) continue;
  const raw = contentMap[m.id];
  if (!raw) {
    console.error("Missing content for ready module", m.id);
    process.exit(1);
  }
  LESSONS[m.id] = buildLesson(raw);
}

const hours = PARTS.reduce((s, p) => s + p.hours, 0);
const readyCount = MODULES.filter((m) => m.ready).length;

const out = `/**
 * L'Intelligence Économique — curriculum (parties, modules, leçons).
 * Généré par scripts/generate-ie-course-data.js — ne pas éditer à la main sauf hotfix.
 */
(function (global) {
  "use strict";

  var IE_COURSE_PARTS = ${JSON.stringify(PARTS, null, 2)};

  var IE_MODULES = ${JSON.stringify(MODULES, null, 2)};

  var IE_LESSONS = ${JSON.stringify(LESSONS)};

  var IE_TOTAL_HOURS = ${hours};
  var IE_TOTAL_MODULES = IE_MODULES.length;
  var IE_READY_MODULES = ${readyCount};
  var IE_TAGLINE = "Comprendre les théories. Confronter les idées. Construire sa propre conviction.";
  var IE_SIGNATURE = "La force d'un esprit libre.";

  function getIeModuleIds() {
    return IE_MODULES.map(function (m) { return m.id; });
  }

  function getIeReadyModuleIds() {
    return IE_MODULES.filter(function (m) { return m.ready; }).map(function (m) { return m.id; });
  }

  function getIeModuleById(id) {
    return IE_MODULES.find(function (m) { return m.id === id; }) || null;
  }

  function getIePartById(id) {
    return IE_COURSE_PARTS.find(function (p) { return p.id === id; }) || null;
  }

  function getIeLesson(id) {
    return IE_LESSONS[id] || null;
  }

  function getIeStatsLine() {
    return (
      "~" +
      IE_TOTAL_HOURS +
      " h · " +
      IE_TOTAL_MODULES +
      " modules · " +
      IE_COURSE_PARTS.length +
      " parties · " +
      IE_READY_MODULES +
      " leçons livrées"
    );
  }

  global.IE_COURSE_PARTS = IE_COURSE_PARTS;
  global.IE_MODULES = IE_MODULES;
  global.IE_LESSONS = IE_LESSONS;
  global.IE_TOTAL_HOURS = IE_TOTAL_HOURS;
  global.IE_TOTAL_MODULES = IE_TOTAL_MODULES;
  global.IE_READY_MODULES = IE_READY_MODULES;
  global.IE_TAGLINE = IE_TAGLINE;
  global.IE_SIGNATURE = IE_SIGNATURE;
  global.getIeModuleIds = getIeModuleIds;
  global.getIeReadyModuleIds = getIeReadyModuleIds;
  global.getIeModuleById = getIeModuleById;
  global.getIePartById = getIePartById;
  global.getIeLesson = getIeLesson;
  global.getIeStatsLine = getIeStatsLine;
})(typeof window !== "undefined" ? window : global);
`;

const dest = path.join(__dirname, "..", "la-forge", "js", "ie-course-data.js");
fs.writeFileSync(dest, out);
console.log("Wrote", dest, "ready lessons:", readyCount, "/", MODULES.length);

const orderDest = path.join(
  __dirname,
  "..",
  "deploy",
  "vps",
  "formation-server",
  "ie-module-order.json"
);
const order = MODULES.map((m) => ({ id: m.id, ready: m.ready }));
fs.writeFileSync(orderDest, JSON.stringify(order, null, 2) + "\n");
console.log("Wrote", orderDest);
