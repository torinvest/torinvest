/**
 * TORINVEST Quantitative Finance Academy — curriculum (10 blocs × 5 modules).
 * Généré par scripts/generate-quant-course-data.js — régénérer plutôt que patcher à la main.
 */
(function (global) {
  "use strict";

  var QUANT_COURSE_PARTS = [
  {
    "id": "q1",
    "title": "Bloc Q1 — Fondamentaux mathématiques",
    "hours": 12,
    "blurb": "Arithmétique, algèbre, exponentielles, calcul différentiel et algèbre linéaire appliqués à la finance."
  },
  {
    "id": "q2",
    "title": "Bloc Q2 — Statistiques appliquées aux marchés",
    "hours": 12,
    "blurb": "Descriptives, volatilité, distributions, z-score et inférence."
  },
  {
    "id": "q3",
    "title": "Bloc Q3 — Probabilités financières",
    "hours": 12,
    "blurb": "Probabilités, Bayes, processus stochastiques et espérance du trading."
  },
  {
    "id": "q4",
    "title": "Bloc Q4 — Finance quantitative et valorisation",
    "hours": 14,
    "blurb": "Valeur temps, obligations, dérivés, modèles et Greeks."
  },
  {
    "id": "q5",
    "title": "Bloc Q5 — Analyse quantitative intermarket",
    "hours": 14,
    "blurb": "Corrélations, force relative, régressions, cointégration et SMT quantitatif."
  },
  {
    "id": "q6",
    "title": "Bloc Q6 — Macroéconomie quantitative",
    "hours": 14,
    "blurb": "Indicateurs, courbes de taux, scores macro, régimes et modèle multifactoriel or."
  },
  {
    "id": "q7",
    "title": "Bloc Q7 — Microstructure et SMC quantitatif",
    "hours": 14,
    "blurb": "Microstructure, order flow, structure, liquidité et setup objectivé."
  },
  {
    "id": "q8",
    "title": "Bloc Q8 — Gestion quantitative du risque",
    "hours": 12,
    "blurb": "Sizing, Sharpe/Sortino, VaR, Kelly, Monte-Carlo et risque de ruine."
  },
  {
    "id": "q9",
    "title": "Bloc Q9 — Programmation quantitative et backtesting",
    "hours": 14,
    "blurb": "Python, Pandas, moteur de backtest, robustesse et Pine Script."
  },
  {
    "id": "q10",
    "title": "Bloc Q10 — Modèles avancés et intelligence artificielle",
    "hours": 16,
    "blurb": "GARCH, Markov, information, ML et projet desk quantitatif final."
  }
];

  var QUANT_MODULES = [
  {
    "id": "q1-01-arithmetique-financiere",
    "part": "q1",
    "href": "/quant-academy/module.html?id=q1-01-arithmetique-financiere",
    "num": "Q1.01",
    "title": "Arithmétique financière",
    "desc": "Pourcentages · ratios · bps · rendements · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "redige",
    "order": 1
  },
  {
    "id": "q1-02-algebre-appliquee-a-la-finance",
    "part": "q1",
    "href": "/quant-academy/module.html?id=q1-02-algebre-appliquee-a-la-finance",
    "num": "Q1.02",
    "title": "Algèbre appliquée à la finance",
    "desc": "Équations · fonctions · systèmes · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "redige",
    "order": 2
  },
  {
    "id": "q1-03-exponentielles-et-logarithmes",
    "part": "q1",
    "href": "/quant-academy/module.html?id=q1-03-exponentielles-et-logarithmes",
    "num": "Q1.03",
    "title": "Exponentielles et logarithmes",
    "desc": "Intérêts composés · log-returns · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "redige",
    "order": 3
  },
  {
    "id": "q1-04-calcul-differentiel-et-integral",
    "part": "q1",
    "href": "/quant-academy/module.html?id=q1-04-calcul-differentiel-et-integral",
    "num": "Q1.04",
    "title": "Calcul différentiel et intégral",
    "desc": "Dérivées · sensibilité · optimisation · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "redige",
    "order": 4
  },
  {
    "id": "q1-05-algebre-lineaire-et-optimisation",
    "part": "q1",
    "href": "/quant-academy/module.html?id=q1-05-algebre-lineaire-et-optimisation",
    "num": "Q1.05",
    "title": "Algèbre linéaire et optimisation",
    "desc": "Vecteurs · matrices · valeurs propres · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "redige",
    "order": 5
  },
  {
    "id": "q2-01-statistiques-descriptives",
    "part": "q2",
    "href": "/quant-academy/module.html?id=q2-01-statistiques-descriptives",
    "num": "Q2.01",
    "title": "Statistiques descriptives",
    "desc": "Moyenne · médiane · quantiles · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 6
  },
  {
    "id": "q2-02-variance-et-ecart-type",
    "part": "q2",
    "href": "/quant-academy/module.html?id=q2-02-variance-et-ecart-type",
    "num": "Q2.02",
    "title": "Variance et écart-type",
    "desc": "Dispersion · volatilité annualisée · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 7
  },
  {
    "id": "q2-03-distributions-statistiques",
    "part": "q2",
    "href": "/quant-academy/module.html?id=q2-03-distributions-statistiques",
    "num": "Q2.03",
    "title": "Distributions statistiques",
    "desc": "Normale · Student · kurtosis · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 8
  },
  {
    "id": "q2-04-z-score-et-detection-d-anomalies",
    "part": "q2",
    "href": "/quant-academy/module.html?id=q2-04-z-score-et-detection-d-anomalies",
    "num": "Q2.04",
    "title": "Z-score et détection d'anomalies",
    "desc": "Premium/discount · limites mean-reversion · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 9
  },
  {
    "id": "q2-05-inference-statistique",
    "part": "q2",
    "href": "/quant-academy/module.html?id=q2-05-inference-statistique",
    "num": "Q2.05",
    "title": "Inférence statistique",
    "desc": "IC · tests · p-value · taille d'effet · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 10
  },
  {
    "id": "q3-01-fondamentaux-des-probabilites",
    "part": "q3",
    "href": "/quant-academy/module.html?id=q3-01-fondamentaux-des-probabilites",
    "num": "Q3.01",
    "title": "Fondamentaux des probabilités",
    "desc": "Événements · indépendance · unions · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 11
  },
  {
    "id": "q3-02-probabilites-conditionnelles",
    "part": "q3",
    "href": "/quant-academy/module.html?id=q3-02-probabilites-conditionnelles",
    "num": "Q3.02",
    "title": "Probabilités conditionnelles",
    "desc": "Scénarios sous conditions observables · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 12
  },
  {
    "id": "q3-03-theoreme-de-bayes",
    "part": "q3",
    "href": "/quant-academy/module.html?id=q3-03-theoreme-de-bayes",
    "num": "Q3.03",
    "title": "Théorème de Bayes",
    "desc": "Actualisation des croyances · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 13
  },
  {
    "id": "q3-04-variables-aleatoires-et-processus",
    "part": "q3",
    "href": "/quant-academy/module.html?id=q3-04-variables-aleatoires-et-processus",
    "num": "Q3.04",
    "title": "Variables aléatoires et processus",
    "desc": "Espérance · brownien · marche aléatoire · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 14
  },
  {
    "id": "q3-05-esperance-mathematique-du-trading",
    "part": "q3",
    "href": "/quant-academy/module.html?id=q3-05-esperance-mathematique-du-trading",
    "num": "Q3.05",
    "title": "Espérance mathématique du trading",
    "desc": "Winrate · payoff · coûts · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 15
  },
  {
    "id": "q4-01-valeur-temporelle-de-l-argent",
    "part": "q4",
    "href": "/quant-academy/module.html?id=q4-01-valeur-temporelle-de-l-argent",
    "num": "Q4.01",
    "title": "Valeur temporelle de l'argent",
    "desc": "Actualisation · VA · VF · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 16
  },
  {
    "id": "q4-02-mathematiques-obligataires",
    "part": "q4",
    "href": "/quant-academy/module.html?id=q4-02-mathematiques-obligataires",
    "num": "Q4.02",
    "title": "Mathématiques obligataires",
    "desc": "YTM · duration · convexité · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 17
  },
  {
    "id": "q4-03-mathematiques-des-produits-derives",
    "part": "q4",
    "href": "/quant-academy/module.html?id=q4-03-mathematiques-des-produits-derives",
    "num": "Q4.03",
    "title": "Mathématiques des produits dérivés",
    "desc": "Futures · options · carry · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 18
  },
  {
    "id": "q4-04-modeles-de-valorisation",
    "part": "q4",
    "href": "/quant-academy/module.html?id=q4-04-modeles-de-valorisation",
    "num": "Q4.04",
    "title": "Modèles de valorisation",
    "desc": "DCF · CAPM · Black-Scholes (limites) · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 19
  },
  {
    "id": "q4-05-volatilite-implicite-et-greeks",
    "part": "q4",
    "href": "/quant-academy/module.html?id=q4-05-volatilite-implicite-et-greeks",
    "num": "Q4.05",
    "title": "Volatilité implicite et Greeks",
    "desc": "Delta · Vega · smile · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 20
  },
  {
    "id": "q5-01-covariance-et-correlation",
    "part": "q5",
    "href": "/quant-academy/module.html?id=q5-01-covariance-et-correlation",
    "num": "Q5.01",
    "title": "Covariance et corrélation",
    "desc": "Pearson · Spearman · glissantes · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 21
  },
  {
    "id": "q5-02-force-relative-et-matrices",
    "part": "q5",
    "href": "/quant-academy/module.html?id=q5-02-force-relative-et-matrices",
    "num": "Q5.02",
    "title": "Force relative et matrices",
    "desc": "Spreads · ratios · scores · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 22
  },
  {
    "id": "q5-03-regression-lineaire-et-multiple",
    "part": "q5",
    "href": "/quant-academy/module.html?id=q5-03-regression-lineaire-et-multiple",
    "num": "Q5.03",
    "title": "Régression linéaire et multiple",
    "desc": "Bêta · R² · résidus · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 23
  },
  {
    "id": "q5-04-series-temporelles-et-cointegration",
    "part": "q5",
    "href": "/quant-academy/module.html?id=q5-04-series-temporelles-et-cointegration",
    "num": "Q5.04",
    "title": "Séries temporelles et cointégration",
    "desc": "ADF · ARIMA · pairs · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 24
  },
  {
    "id": "q5-05-smt-quantitatif",
    "part": "q5",
    "href": "/quant-academy/module.html?id=q5-05-smt-quantitatif",
    "num": "Q5.05",
    "title": "SMT quantitatif",
    "desc": "Divergences normalisées · ruptures · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 25
  },
  {
    "id": "q6-01-mathematiques-des-indicateurs-macro",
    "part": "q6",
    "href": "/quant-academy/module.html?id=q6-01-mathematiques-des-indicateurs-macro",
    "num": "Q6.01",
    "title": "Mathématiques des indicateurs macro",
    "desc": "Inflation · emploi · variations · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 26
  },
  {
    "id": "q6-02-courbes-de-taux-et-taux-reels",
    "part": "q6",
    "href": "/quant-academy/module.html?id=q6-02-courbes-de-taux-et-taux-reels",
    "num": "Q6.02",
    "title": "Courbes de taux et taux réels",
    "desc": "2Y/10Y · breakevens · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 27
  },
  {
    "id": "q6-03-indices-macroeconomiques-composites",
    "part": "q6",
    "href": "/quant-academy/module.html?id=q6-03-indices-macroeconomiques-composites",
    "num": "Q6.03",
    "title": "Indices macroéconomiques composites",
    "desc": "Normalisation · scores surprise · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 28
  },
  {
    "id": "q6-04-modelisation-des-regimes-economiques",
    "part": "q6",
    "href": "/quant-academy/module.html?id=q6-04-modelisation-des-regimes-economiques",
    "num": "Q6.04",
    "title": "Modélisation des régimes économiques",
    "desc": "Risk-on/off · stagflation · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 29
  },
  {
    "id": "q6-05-modelisation-quantitative-de-l-or",
    "part": "q6",
    "href": "/quant-academy/module.html?id=q6-05-modelisation-quantitative-de-l-or",
    "num": "Q6.05",
    "title": "Modélisation quantitative de l'or",
    "desc": "Multifacteurs · corrélation ≠ causalité · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 30
  },
  {
    "id": "q7-01-microstructure-mathematique",
    "part": "q7",
    "href": "/quant-academy/module.html?id=q7-01-microstructure-mathematique",
    "num": "Q7.01",
    "title": "Microstructure mathématique",
    "desc": "Spread · profondeur · makers/takers · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 31
  },
  {
    "id": "q7-02-order-flow-quantitatif",
    "part": "q7",
    "href": "/quant-academy/module.html?id=q7-02-order-flow-quantitatif",
    "num": "Q7.02",
    "title": "Order Flow quantitatif",
    "desc": "Delta · CVD · déséquilibre · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 32
  },
  {
    "id": "q7-03-mathematisation-de-la-structure",
    "part": "q7",
    "href": "/quant-academy/module.html?id=q7-03-mathematisation-de-la-structure",
    "num": "Q7.03",
    "title": "Mathématisation de la structure",
    "desc": "BOS · CHOCH · MSS mesurables · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 33
  },
  {
    "id": "q7-04-mathematisation-de-la-liquidite",
    "part": "q7",
    "href": "/quant-academy/module.html?id=q7-04-mathematisation-de-la-liquidite",
    "num": "Q7.04",
    "title": "Mathématisation de la liquidité",
    "desc": "Sweep · FVG · OB objectivés · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 34
  },
  {
    "id": "q7-05-modele-de-setup-quantitatif",
    "part": "q7",
    "href": "/quant-academy/module.html?id=q7-05-modele-de-setup-quantitatif",
    "num": "Q7.05",
    "title": "Modèle de setup quantitatif",
    "desc": "Probabilités conditionnelles · robustesse · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 35
  },
  {
    "id": "q8-01-position-sizing-et-exposition",
    "part": "q8",
    "href": "/quant-academy/module.html?id=q8-01-position-sizing-et-exposition",
    "num": "Q8.01",
    "title": "Position sizing et exposition",
    "desc": "Risque unitaire · levier · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 36
  },
  {
    "id": "q8-02-mesures-de-performance",
    "part": "q8",
    "href": "/quant-academy/module.html?id=q8-02-mesures-de-performance",
    "num": "Q8.02",
    "title": "Mesures de performance",
    "desc": "Sharpe · Sortino · Calmar · DD · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 37
  },
  {
    "id": "q8-03-var-et-expected-shortfall",
    "part": "q8",
    "href": "/quant-academy/module.html?id=q8-03-var-et-expected-shortfall",
    "num": "Q8.03",
    "title": "VaR et Expected Shortfall",
    "desc": "Historique · paramétrique · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 38
  },
  {
    "id": "q8-04-critere-de-kelly-et-risque-de-ruine",
    "part": "q8",
    "href": "/quant-academy/module.html?id=q8-04-critere-de-kelly-et-risque-de-ruine",
    "num": "Q8.04",
    "title": "Critère de Kelly et risque de ruine",
    "desc": "Limites d'estimation · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 39
  },
  {
    "id": "q8-05-simulation-monte-carlo",
    "part": "q8",
    "href": "/quant-academy/module.html?id=q8-05-simulation-monte-carlo",
    "num": "Q8.05",
    "title": "Simulation Monte-Carlo",
    "desc": "Trajectoires · stress tests · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 40
  },
  {
    "id": "q9-01-python-pour-la-finance",
    "part": "q9",
    "href": "/quant-academy/module.html?id=q9-01-python-pour-la-finance",
    "num": "Q9.01",
    "title": "Python pour la finance",
    "desc": "Bases · structures · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 41
  },
  {
    "id": "q9-02-analyse-de-donnees-financieres",
    "part": "q9",
    "href": "/quant-academy/module.html?id=q9-02-analyse-de-donnees-financieres",
    "num": "Q9.02",
    "title": "Analyse de données financières",
    "desc": "NumPy · Pandas · SciPy · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 42
  },
  {
    "id": "q9-03-moteur-de-backtesting",
    "part": "q9",
    "href": "/quant-academy/module.html?id=q9-03-moteur-de-backtesting",
    "num": "Q9.03",
    "title": "Moteur de backtesting",
    "desc": "Signaux · coûts · journal · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 43
  },
  {
    "id": "q9-04-validation-et-robustesse",
    "part": "q9",
    "href": "/quant-academy/module.html?id=q9-04-validation-et-robustesse",
    "num": "Q9.04",
    "title": "Validation et robustesse",
    "desc": "OOS · walk-forward · biais · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 44
  },
  {
    "id": "q9-05-indicateurs-tradingview",
    "part": "q9",
    "href": "/quant-academy/module.html?id=q9-05-indicateurs-tradingview",
    "num": "Q9.05",
    "title": "Indicateurs TradingView",
    "desc": "Pine · Z-score · SMT · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 45
  },
  {
    "id": "q10-01-modelisation-avancee-de-la-volatilite",
    "part": "q10",
    "href": "/quant-academy/module.html?id=q10-01-modelisation-avancee-de-la-volatilite",
    "num": "Q10.01",
    "title": "Modélisation avancée de la volatilité",
    "desc": "ARCH · GARCH · EWMA · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 46
  },
  {
    "id": "q10-02-chaines-de-markov-et-hmm",
    "part": "q10",
    "href": "/quant-academy/module.html?id=q10-02-chaines-de-markov-et-hmm",
    "num": "Q10.02",
    "title": "Chaînes de Markov et HMM",
    "desc": "Transitions · régimes · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 47
  },
  {
    "id": "q10-03-theorie-de-l-information-et-acp",
    "part": "q10",
    "href": "/quant-academy/module.html?id=q10-03-theorie-de-l-information-et-acp",
    "num": "Q10.03",
    "title": "Théorie de l'information et ACP",
    "desc": "Entropie · PCA · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 48
  },
  {
    "id": "q10-04-machine-learning-applique",
    "part": "q10",
    "href": "/quant-academy/module.html?id=q10-04-machine-learning-applique",
    "num": "Q10.04",
    "title": "Machine learning appliqué",
    "desc": "RF · boosting · validation temporelle · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 49
  },
  {
    "id": "q10-05-projet-final-desk-quantitatif",
    "part": "q10",
    "href": "/quant-academy/module.html?id=q10-05-projet-final-desk-quantitatif",
    "num": "Q10.05",
    "title": "Projet final : desk quantitatif",
    "desc": "Système complet documenté · ~150 min",
    "minutes": 150,
    "elite": true,
    "status": "non_commence",
    "order": 50
  }
];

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
