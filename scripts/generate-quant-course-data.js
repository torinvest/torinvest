#!/usr/bin/env node
/**
 * Génère la-forge/js/quant-course-data.js — curriculum Quant Academy (10×5).
 * Usage: node scripts/generate-quant-course-data.js
 */
"use strict";

const fs = require("fs");
const path = require("path");

const BLOCKS = [
  {
    id: "q1",
    title: "Bloc Q1 — Fondamentaux mathématiques",
    hours: 12,
    blurb: "Arithmétique, algèbre, exponentielles, calcul différentiel et algèbre linéaire appliqués à la finance.",
  },
  {
    id: "q2",
    title: "Bloc Q2 — Statistiques appliquées aux marchés",
    hours: 12,
    blurb: "Descriptives, volatilité, distributions, z-score et inférence.",
  },
  {
    id: "q3",
    title: "Bloc Q3 — Probabilités financières",
    hours: 12,
    blurb: "Probabilités, Bayes, processus stochastiques et espérance du trading.",
  },
  {
    id: "q4",
    title: "Bloc Q4 — Finance quantitative et valorisation",
    hours: 14,
    blurb: "Valeur temps, obligations, dérivés, modèles et Greeks.",
  },
  {
    id: "q5",
    title: "Bloc Q5 — Analyse quantitative intermarket",
    hours: 14,
    blurb: "Corrélations, force relative, régressions, cointégration et SMT quantitatif.",
  },
  {
    id: "q6",
    title: "Bloc Q6 — Macroéconomie quantitative",
    hours: 14,
    blurb: "Indicateurs, courbes de taux, scores macro, régimes et modèle multifactoriel or.",
  },
  {
    id: "q7",
    title: "Bloc Q7 — Microstructure et SMC quantitatif",
    hours: 14,
    blurb: "Microstructure, order flow, structure, liquidité et setup objectivé.",
  },
  {
    id: "q8",
    title: "Bloc Q8 — Gestion quantitative du risque",
    hours: 12,
    blurb: "Sizing, Sharpe/Sortino, VaR, Kelly, Monte-Carlo et risque de ruine.",
  },
  {
    id: "q9",
    title: "Bloc Q9 — Programmation quantitative et backtesting",
    hours: 14,
    blurb: "Python, Pandas, moteur de backtest, robustesse et Pine Script.",
  },
  {
    id: "q10",
    title: "Bloc Q10 — Modèles avancés et intelligence artificielle",
    hours: 16,
    blurb: "GARCH, Markov, information, ML et projet desk quantitatif final.",
  },
];

const MODULES_SPEC = {
  q1: [
    ["01", "Arithmétique financière", "Pourcentages · ratios · bps · rendements"],
    ["02", "Algèbre appliquée à la finance", "Équations · fonctions · systèmes"],
    ["03", "Exponentielles et logarithmes", "Intérêts composés · log-returns"],
    ["04", "Calcul différentiel et intégral", "Dérivées · sensibilité · optimisation"],
    ["05", "Algèbre linéaire et optimisation", "Vecteurs · matrices · valeurs propres"],
  ],
  q2: [
    ["01", "Statistiques descriptives", "Moyenne · médiane · quantiles"],
    ["02", "Variance et écart-type", "Dispersion · volatilité annualisée"],
    ["03", "Distributions statistiques", "Normale · Student · kurtosis"],
    ["04", "Z-score et détection d'anomalies", "Premium/discount · limites mean-reversion"],
    ["05", "Inférence statistique", "IC · tests · p-value · taille d'effet"],
  ],
  q3: [
    ["01", "Fondamentaux des probabilités", "Événements · indépendance · unions"],
    ["02", "Probabilités conditionnelles", "Scénarios sous conditions observables"],
    ["03", "Théorème de Bayes", "Actualisation des croyances"],
    ["04", "Variables aléatoires et processus", "Espérance · brownien · marche aléatoire"],
    ["05", "Espérance mathématique du trading", "Winrate · payoff · coûts"],
  ],
  q4: [
    ["01", "Valeur temporelle de l'argent", "Actualisation · VA · VF"],
    ["02", "Mathématiques obligataires", "YTM · duration · convexité"],
    ["03", "Mathématiques des produits dérivés", "Futures · options · carry"],
    ["04", "Modèles de valorisation", "DCF · CAPM · Black-Scholes (limites)"],
    ["05", "Volatilité implicite et Greeks", "Delta · Vega · smile"],
  ],
  q5: [
    ["01", "Covariance et corrélation", "Pearson · Spearman · glissantes"],
    ["02", "Force relative et matrices", "Spreads · ratios · scores"],
    ["03", "Régression linéaire et multiple", "Bêta · R² · résidus"],
    ["04", "Séries temporelles et cointégration", "ADF · ARIMA · pairs"],
    ["05", "SMT quantitatif", "Divergences normalisées · ruptures"],
  ],
  q6: [
    ["01", "Mathématiques des indicateurs macro", "Inflation · emploi · variations"],
    ["02", "Courbes de taux et taux réels", "2Y/10Y · breakevens"],
    ["03", "Indices macroéconomiques composites", "Normalisation · scores surprise"],
    ["04", "Modélisation des régimes économiques", "Risk-on/off · stagflation"],
    ["05", "Modélisation quantitative de l'or", "Multifacteurs · corrélation ≠ causalité"],
  ],
  q7: [
    ["01", "Microstructure mathématique", "Spread · profondeur · makers/takers"],
    ["02", "Order Flow quantitatif", "Delta · CVD · déséquilibre"],
    ["03", "Mathématisation de la structure", "BOS · CHOCH · MSS mesurables"],
    ["04", "Mathématisation de la liquidité", "Sweep · FVG · OB objectivés"],
    ["05", "Modèle de setup quantitatif", "Probabilités conditionnelles · robustesse"],
  ],
  q8: [
    ["01", "Position sizing et exposition", "Risque unitaire · levier"],
    ["02", "Mesures de performance", "Sharpe · Sortino · Calmar · DD"],
    ["03", "VaR et Expected Shortfall", "Historique · paramétrique"],
    ["04", "Critère de Kelly et risque de ruine", "Limites d'estimation"],
    ["05", "Simulation Monte-Carlo", "Trajectoires · stress tests"],
  ],
  q9: [
    ["01", "Python pour la finance", "Bases · structures"],
    ["02", "Analyse de données financières", "NumPy · Pandas · SciPy"],
    ["03", "Moteur de backtesting", "Signaux · coûts · journal"],
    ["04", "Validation et robustesse", "OOS · walk-forward · biais"],
    ["05", "Indicateurs TradingView", "Pine · Z-score · SMT"],
  ],
  q10: [
    ["01", "Modélisation avancée de la volatilité", "ARCH · GARCH · EWMA"],
    ["02", "Chaînes de Markov et HMM", "Transitions · régimes"],
    ["03", "Théorie de l'information et ACP", "Entropie · PCA"],
    ["04", "Machine learning appliqué", "RF · boosting · validation temporelle"],
    ["05", "Projet final : desk quantitatif", "Système complet documenté"],
  ],
};

function slugify(title) {
  return String(title)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

const modules = [];
for (const block of BLOCKS) {
  const specs = MODULES_SPEC[block.id];
  specs.forEach(([num, title, desc], idx) => {
    const id = `${block.id}-${num}-${slugify(title)}`;
    const status = block.id === "q1" ? "redige" : "non_commence";
    modules.push({
      id,
      part: block.id,
      href: `/quant-academy/module.html?id=${id}`,
      num: `${block.id.toUpperCase()}.${num}`,
      title,
      desc: desc + " · ~150 min",
      minutes: 150,
      elite: true,
      status,
      order: modules.length + 1,
    });
  });
}

const out = `/**
 * TORINVEST Quantitative Finance Academy — curriculum (10 blocs × 5 modules).
 * Généré par scripts/generate-quant-course-data.js — régénérer plutôt que patcher à la main.
 */
(function (global) {
  "use strict";

  var QUANT_COURSE_PARTS = ${JSON.stringify(BLOCKS, null, 2)};

  var QUANT_MODULES = ${JSON.stringify(modules, null, 2)};

  var QUANT_BATCH = 3;

  function getQuantModuleIds() {
    return QUANT_MODULES.map(function (m) { return m.id; });
  }

  function getQuantModule(id) {
    return QUANT_MODULES.find(function (m) { return m.id === id; }) || null;
  }

  function getQuantPart(id) {
    return QUANT_COURSE_PARTS.find(function (p) { return p.id === id; }) || null;
  }

  function getQuantStatsLine() {
    var hours = QUANT_COURSE_PARTS.reduce(function (s, p) { return s + (p.hours || 0); }, 0);
    return QUANT_MODULES.length + " modules · " + QUANT_COURSE_PARTS.length + " blocs · ~" + hours + " h";
  }

  function isQuantModuleUnlocked(moduleId, progressMap, isAdmin) {
    if (isAdmin) return true;
    var ids = getQuantModuleIds();
    var idx = ids.indexOf(moduleId);
    if (idx < 0) return false;
    var batchIndex = Math.floor(idx / QUANT_BATCH);
    if (batchIndex === 0) return true;
    var prevBatchEnd = batchIndex * QUANT_BATCH;
    for (var i = prevBatchEnd - QUANT_BATCH; i < prevBatchEnd; i++) {
      if (i < 0) continue;
      var id = ids[i];
      var p = (progressMap && progressMap[id]) || {};
      if (!p.completed) return false;
    }
    return true;
  }

  global.QUANT_COURSE_PARTS = QUANT_COURSE_PARTS;
  global.QUANT_MODULES = QUANT_MODULES;
  global.QUANT_BATCH = QUANT_BATCH;
  global.getQuantModuleIds = getQuantModuleIds;
  global.getQuantModule = getQuantModule;
  global.getQuantPart = getQuantPart;
  global.getQuantStatsLine = getQuantStatsLine;
  global.isQuantModuleUnlocked = isQuantModuleUnlocked;
})(typeof window !== "undefined" ? window : global);
`;

const dest = path.join(__dirname, "..", "la-forge", "js", "quant-course-data.js");
fs.writeFileSync(dest, out, "utf8");
console.log("Wrote", dest, "—", modules.length, "modules");
