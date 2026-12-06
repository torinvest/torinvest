/**
 * Contenu pédagogique Q1 — Quantitative Finance Academy.
 * Exemples chiffrés = simulations pédagogiques (pas des stats historiques revendiquées).
 */
(function (global) {
  "use strict";

  function L(partial) {
    return Object.assign(
      {
        status: "redige",
        prerequisites: [],
        objectives: [],
        glossary: [],
        sources: [
          "Hull, J. C. — Options, Futures, and Other Derivatives (concepts généraux, sans reproduction).",
          "Notes pédagogiques TORINVEST Quant Academy (originaux).",
        ],
        limits: [
          "Les exemples sont simulés à des fins pédagogiques.",
          "Les marchés sont non stationnaires : une formule n'est pas une prédiction.",
          "Aucun résultat n'est garanti.",
        ],
        steps: [],
        practice: [],
        quiz: [],
        summary: "",
      },
      partial
    );
  }

  var QUANT_LESSONS = {};

  QUANT_LESSONS["q1-01-arithmetique-financiere"] = L({
    objectives: [
      "Calculer variations relatives, pourcentages et points de base.",
      "Distinguer rendement simple et rendement logarithmique.",
      "Appliquer ces outils à un prix d'actif (ex. or, FX) de façon transparente.",
    ],
    prerequisites: ["Niveau collège/lycée : fractions et proportions."],
    glossary: [
      { term: "Point de base (bps)", def: "1 bps = 0,01 % = 0,0001 en décimal." },
      { term: "Rendement simple", def: "R = (P1 − P0) / P0." },
      { term: "Rendement log", def: "r = ln(P1 / P0) ; additif sur plusieurs périodes." },
    ],
    steps: [
      {
        title: "Introduction",
        body: "L'arithmétique financière traduit un mouvement de prix en langage comparable : pourcentage, bps, rendement. Sans elle, aucune statistique de marché n'est interprétable.",
        key: "Comparer des actifs exige une même échelle (rendements).",
      },
      {
        title: "Définitions et formules",
        body: "Soit P0 le prix initial et P1 le prix final.",
        bullets: [
          "Variation absolue : ΔP = P1 − P0",
          "Rendement simple : R = ΔP / P0",
          "En % : 100 × R",
          "En bps : 10 000 × R",
          "Rendement log : r = ln(P1 / P0)",
        ],
        formula: "R = (P_1 - P_0)/P_0 \\quad ; \\quad r = \\ln(P_1/P_0) \\quad ; \\quad \\mathrm{bps} = 10^4 R",
        detail: "Le rendement log est préféré en quant car la somme des r sur des sous-périodes égale le r total.",
      },
      {
        title: "Exemple chiffré (simulé)",
        example: "Pédagogique : P0 = 2000, P1 = 2060. R = 60/2000 = 0,03 = 3 % = 300 bps. r = ln(2060/2000) ≈ 0,0296.",
        error: "Confondre points de pourcentage et bps (1 % = 100 bps, pas 1 bps).",
      },
      {
        title: "Application marchés",
        body: "Sur FX, un mouvement de 50 bps sur EURUSD n'est pas la même chose qu'un mouvement de 50 pips — clarifiez toujours l'unité du broker et la convention du desk.",
        institution: "Les desks reportent souvent les spreads de taux en bps ; les variations d'indices en %.",
        checklist: [
          "Noter P0, P1 et l'unité",
          "Choisir R ou r selon l'usage (additivité)",
          "Convertir en bps si besoin de comparaison fine",
        ],
      },
      {
        title: "Hypothèses et limites",
        body: "Le rendement simple ignore le chemin intra-période. Les frais, slippage et gaps ne sont pas dans R brut.",
        key: "Toujours documenter coûts avant d'interpréter un edge.",
      },
    ],
    practice: [
      {
        q: "P0=100, P1=97. Rendement simple en % ?",
        a: "-3",
        hint: "(97-100)/100 × 100",
      },
      {
        q: "Convertir 0,0045 en bps.",
        a: "45",
        hint: "× 10000",
      },
    ],
    quiz: [
      {
        q: "1 % équivaut à combien de bps ?",
        choices: ["1", "10", "100", "1000"],
        answer: 2,
      },
      {
        q: "Pourquoi préférer souvent le rendement log en multi-périodes ?",
        choices: [
          "Il est toujours plus grand",
          "Il est additif",
          "Il ignore la volatilité",
          "Il est obligatoire en IFRS",
        ],
        answer: 1,
      },
      {
        q: "Si P0=50 et R=+10 %, alors P1 = ?",
        choices: ["55", "60", "45", "5"],
        answer: 0,
      },
    ],
    summary:
      "Maîtriser R, r et bps est le socle de toute mesure (volatilité, z-score, backtest).",
  });

  QUANT_LESSONS["q1-02-algebre-appliquee-a-la-finance"] = L({
    objectives: [
      "Modéliser une relation linéaire prix / facteur.",
      "Résoudre pour une inconnue financière (break-even, taille).",
      "Lire un système simple à deux actifs.",
    ],
    prerequisites: ["Q1.01 Arithmétique financière"],
    glossary: [
      { term: "Fonction", def: "Relation y = f(x) ; en finance souvent approximativement linéaire localement." },
      { term: "Break-even", def: "Niveau où le PnL net est nul après coûts." },
    ],
    steps: [
      {
        title: "Introduction",
        body: "L'algèbre formalise des relations : PnL = taille × (sortie − entrée) − coûts. Isoler une inconnue, c'est déjà de la gestion de risque.",
      },
      {
        title: "Équations utiles",
        bullets: [
          "PnL = Q × (P_exit − P_entry) − C",
          "Break-even long : P_exit = P_entry + C/Q",
          "Taille pour risque R$ : Q = R$ / |P_entry − P_stop|",
        ],
        formula: "Q = \\frac{R_{\\$}}{|P_{entry}-P_{stop}|}",
        example: "Pédagogique : risque 200 $, entrée 2500, stop 2480 → Q = 200/20 = 10 unités.",
      },
      {
        title: "Systèmes (intuition)",
        body: "Deux équations linéaires peuvent représenter un portefeuille (expositions or + USD). La solution unique existe si les directions ne sont pas colinéaires.",
        error: "Inverser numérateur et dénominateur dans le sizing (surexposition).",
      },
      {
        title: "Limites",
        body: "Les relations linéaires sont des approximations locales. Un gap ou un changement de régime casse l'hypothèse.",
      },
    ],
    practice: [
      { q: "Risque 100 $, stop distance 5. Taille Q ?", a: "20" },
    ],
    quiz: [
      {
        q: "Pour un long, si les coûts C augmentent, le break-even…",
        choices: ["baisse", "reste égal", "monte", "devient négatif"],
        answer: 2,
      },
      {
        q: "Q = R$ / distance stop. Si distance double, Q…",
        choices: ["double", "est divisée par 2", "inchangée", "au carré"],
        answer: 1,
      },
    ],
    summary: "Isoler Q, break-even et contraintes linéaires prépare l'optimisation et le risque.",
  });

  QUANT_LESSONS["q1-03-exponentielles-et-logarithmes"] = L({
    objectives: [
      "Comprendre la capitalisation composée.",
      "Relier intérêts composés et exponentielle.",
      "Utiliser les log-returns en séries de prix.",
    ],
    prerequisites: ["Q1.01"],
    glossary: [
      { term: "Capitalisation", def: "FV = PV(1+r)^n" },
      { term: "e", def: "Base des logarithmes naturels ; limite de (1+1/n)^n." },
    ],
    steps: [
      {
        title: "Intérêts composés",
        formula: "FV = PV(1+r)^n",
        body: "Chaque période, le taux s'applique au capital déjà grossi. Sur n périodes, on multiplie (1+r) n fois.",
        example: "PV=1000, r=5 %/an, n=3 → FV = 1000×1,05³ ≈ 1157,63 (simulé).",
      },
      {
        title: "Logs et rendements",
        body: "ln(P_t/P_0) = somme des ln(P_{k}/P_{k-1}). C'est l'outil standard des séries temporelles de prix.",
        formula: "\\ln(P_T/P_0)=\\sum_{t=1}^{T}\\ln(P_t/P_{t-1})",
        key: "Additivité des log-returns ≠ additivité des rendements simples.",
      },
      {
        title: "Croissance continue",
        body: "Limite : FV = PV · e^{rt}. Utile en modèles continus (Black-Scholes), pas comme promesse de rendement marché.",
        limitsNote: true,
      },
      {
        title: "Erreurs fréquentes",
        error: "Annualiser un rendement log comme un simple sans préciser la convention.",
        institution: "Les desks précisent toujours day-count et compounding.",
      },
    ],
    practice: [
      { q: "FV de 100 à 10 % sur 2 périodes composées ?", a: "121" },
    ],
    quiz: [
      {
        q: "ln(P1/P0) + ln(P2/P1) vaut",
        choices: ["ln(P2/P0)", "ln(P1/P2)", "(P2-P0)/P0", "0"],
        answer: 0,
      },
      {
        q: "FV = PV(1+r)^n est",
        choices: ["intérêt simple", "intérêt composé", "VaR", "corrélation"],
        answer: 1,
      },
    ],
    summary: "Exponentielles et logs relient capitalisation, modèles continus et séries de prix.",
  });

  QUANT_LESSONS["q1-04-calcul-differentiel-et-integral"] = L({
    objectives: [
      "Interpréter une dérivée comme sensibilité (ex. duration, delta).",
      "Relier intégrale et accumulation (aire, payoff).",
      "Comprendre l'optimisation locale (extrema).",
    ],
    prerequisites: ["Q1.02", "Q1.03"],
    glossary: [
      { term: "Dérivée", def: "Pente locale ; df/dx ≈ Δf/Δx." },
      { term: "Sensibilité", def: "Variation d'un prix ou d'un PnL quand un facteur bouge." },
    ],
    steps: [
      {
        title: "Dérivée = sensibilité",
        body: "Si V(r) est le prix d'une obligation, dV/dr mesure la sensibilité aux taux (liée à la duration). En options, Δ = ∂V/∂S.",
        formula: "f'(x)\\approx\\frac{f(x+h)-f(x)}{h}",
        example: "Pédagogique : si h=0,01 et f augmente de 0,02, la pente approx. vaut 2.",
      },
      {
        title: "Intégrale = accumulation",
        body: "L'intégrale d'un flux ou d'une densité reconstruit une valeur totale. Conceptuellement : sommer des contributions infinitésimales.",
      },
      {
        title: "Optimisation",
        body: "Un maximum local a une dérivée nulle et une dérivée seconde négative. En pratique, les critères (Kelly, Sharpe) ont des optima sous contraintes — et des erreurs d'estimation.",
        error: "Traiter un optimum théorique comme une taille de position réelle sans stress test.",
      },
      {
        title: "Limites",
        body: "Les sensibilités sont locales. Un choc large (gap) sort du régime de validité de la dérivée première.",
      },
    ],
    practice: [
      { q: "Si Δf=0,05 pour h=0,1, pente approx. ?", a: "0.5" },
    ],
    quiz: [
      {
        q: "Le delta d'une option est une",
        choices: ["intégrale", "corrélation", "dérivée / sensibilité", "volatilité"],
        answer: 2,
      },
      {
        q: "Une dérivée nulle garantit un maximum global ?",
        choices: ["Toujours", "Non, seulement un point critique local possible", "Jamais", "Seulement si r>0"],
        answer: 1,
      },
    ],
    summary: "Différentiel et intégral sous-tendent Greeks, duration et optimisation sous incertitude.",
  });

  QUANT_LESSONS["q1-05-algebre-lineaire-et-optimisation"] = L({
    objectives: [
      "Manipuler vecteurs de rendements et matrices de covariance.",
      "Comprendre un produit matriciel comme combinaison linéaire.",
      "Relier valeurs propres à la diversification (intuition).",
    ],
    prerequisites: ["Q1.02", "Q1.04"],
    glossary: [
      { term: "Vecteur", def: "Liste ordonnée (ex. rendements de N actifs)." },
      { term: "Matrice de covariance", def: "Σ_{ij} = Cov(r_i, r_j)." },
    ],
    steps: [
      {
        title: "Portefeuille comme produit",
        body: "Soient w le vecteur de poids et r le vecteur de rendements. Le rendement portefeuille est wᵀr. La variance est wᵀΣw.",
        formula: "r_p = w^{\\top} r \\quad ; \\quad \\sigma_p^2 = w^{\\top}\\Sigma w",
      },
      {
        title: "Exemple 2 actifs (simulé)",
        example: "w=(0,6 ; 0,4), σ1=σ2=0,2, ρ=0,3 → σp² = w1²σ1² + w2²σ2² + 2w1w2σ1σ2ρ (calcul à faire dans le Lab).",
        key: "La corrélation ρ < 1 réduit le risque pour un même couple de volatilités.",
      },
      {
        title: "Valeurs propres (intuition)",
        body: "Les directions propres de Σ décrivent des modes de risque. Une grosse valeur propre = facteur dominant (ex. risk-on).",
        institution: "Les risk managers surveillent la concentration sur peu de facteurs.",
      },
      {
        title: "Optimisation sous contraintes",
        body: "Markowitz formalise min wᵀΣw sous rendement cible et somme des poids = 1. Les poids extrêmes signalent souvent un modèle fragile.",
        sourcesHint: "Markowitz (1952) — cadre conceptuel ; implémentation pédagogique dans Q8/Q9.",
      },
    ],
    practice: [
      { q: "Si w=(1,0), variance portefeuille = ?", a: "var du seul actif 1" },
    ],
    quiz: [
      {
        q: "σp² = wᵀΣw. Σ est",
        choices: ["une volatilité", "une matrice de covariance", "un prix", "un z-score"],
        answer: 1,
      },
      {
        q: "Si ρ = 1 entre deux actifs, la diversification…",
        choices: ["est maximale", "est nulle au sens du risque linéaire", "inverse les poids", "annule Σ"],
        answer: 1,
      },
    ],
    summary: "Vecteurs et matrices sont le langage des portefeuilles, facteurs et risques multivariés.",
  });

  function getQuantLesson(id) {
    if (QUANT_LESSONS[id]) return QUANT_LESSONS[id];
    var mod = typeof getQuantModule === "function" ? getQuantModule(id) : null;
    if (!mod) return null;
    return L({
      status: mod.status || "non_commence",
      objectives: [
        "Module planifié : " + mod.title,
        "Contenu détaillé à rédiger dans une itération suivante.",
      ],
      steps: [
        {
          title: "Module en préparation",
          body:
            "Ce module (« " +
            mod.title +
            " ») est structuré dans le curriculum mais son contenu complet n'est pas encore publié. " +
            "Statut : " +
            (mod.status || "non_commence") +
            ".",
          key: "Suivre QUANT_ACADEMY_PROGRESS.md pour l'ordre de rédaction.",
        },
      ],
      quiz: [
        {
          q: "Ce module est-il déjà rédigé intégralement ?",
          choices: ["Oui", "Non — contenu à venir"],
          answer: 1,
        },
      ],
      summary: "Placeholder honnête — non marqué publié.",
    });
  }

  global.QUANT_LESSONS = QUANT_LESSONS;
  global.getQuantLesson = getQuantLesson;
})(typeof window !== "undefined" ? window : global);
