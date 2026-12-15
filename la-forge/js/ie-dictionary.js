/**
 * Dictionnaire économique interactif — lot 10 (fondation ≥40 termes ; cible 150+).
 */
(function (global) {
  "use strict";

  var TERMS = [
    { id: "rarete", term: "Rareté", simple: "Ressources limitées face à des besoins multiples.", deep: "Condition fondamentale qui oblige aux arbitrages et au coût d’opportunité.", school: null, markets: "Toute allocation de capital est un choix sous contrainte.", errors: "Croire que la croissance abolit la rareté.", modules: ["ie01-science-economique"] },
    { id: "cout-opportunite", term: "Coût d’opportunité", simple: "Valeur de la meilleure alternative renoncée.", deep: "Mesure le sacrifice réel d’un choix, pas seulement la dépense comptable.", school: null, markets: "Rester en cash a un coût d’opportunité si d’autres actifs offrent un rendement espéré.", errors: "Ne compter que les coûts monétaires explicites.", modules: ["ie01-science-economique"] },
    { id: "positif-normatif", term: "Économie positive / normative", simple: "Positive = ce qui est ; normative = ce qui devrait être.", deep: "La première vise à expliquer ; la seconde intègre des jugements de valeur.", school: null, markets: "« Les taux ont monté » (positif) ≠ « la Fed devrait baisser » (normatif).", errors: "Présenter une préférence politique comme un fait.", modules: ["ie01-science-economique"] },
    { id: "pib", term: "PIB", simple: "Mesure de la production de biens et services d’une économie sur une période.", deep: "Nominal (prix courants) vs réel (volume). Limites : hors marché, qualité, externalités.", school: null, markets: "Surprises de PIB déplacent anticipations de politique monétaire et risk appetite.", errors: "Égaliser PIB et bien-être.", modules: ["ie02-fonctionnement-economie"] },
    { id: "demande-globale", term: "Demande globale", simple: "Somme des dépenses désirées (C+I+G+NX).", deep: "Concept central keynésien pour l’activité de court terme.", school: "keynesienne", markets: "Chocs de demande (consommation, fiscalité) influencent equities cycliques.", errors: "Ignorer les contraintes d’offre.", modules: ["ie02-fonctionnement-economie", "ie13-demande-effective"] },
    { id: "offre-globale", term: "Offre globale", simple: "Production que les entreprises sont prêtes à offrir selon les prix et capacités.", deep: "Court terme (rigidités) vs long terme (capacités, productivité).", school: null, markets: "Chocs d’offre (énergie) peuvent créer stagflation.", errors: "Traiter l’offre comme parfaitement élastique.", modules: ["ie02-fonctionnement-economie"] },
    { id: "monnaie-fiduciaire", term: "Monnaie fiduciaire", simple: "Monnaie dont la valeur repose sur la confiance et le cadre légal, non sur un métal.", deep: "Distincte de la monnaie-marchandise ; historiquement liée à l’abandon des étalons métalliques.", school: null, markets: "Ancre les anticipations d’inflation et le statut du dollar.", errors: "Croire que « fiduciaire » signifie « sans règles ».", modules: ["ie03-monnaie-systeme-bancaire"] },
    { id: "creation-monetaire", term: "Création monétaire", simple: "Apparition de monnaie scripturale via le crédit bancaire.", deep: "Quand une banque accorde un prêt, elle crédite un dépôt : la monnaie naît avec le crédit (sous contraintes prudentielles).", school: null, markets: "Accélération du crédit peut soutenir actifs et activité — avec risques de cycle.", errors: "Réduire toute création monétaire à « la planche à billets » de la banque centrale.", modules: ["ie03-monnaie-systeme-bancaire"] },
    { id: "m2", term: "Agrégat M2", simple: "Mesure large de la monnaie (dépôts et quasi-monnaie selon définitions locales).", deep: "Suivi monétariste classique ; lien avec inflation conditionnel à la vélocité.", school: "monetariste", equation: "Souvent analysé via MV=PY", markets: "Variations de M2 et bilans BC influencent liquidité et taux réels.", errors: "Extrapoler mécaniquement M2 → inflation sans vélocité ni régimes.", modules: ["ie03-monnaie-systeme-bancaire", "ie20-theorie-quantitative"] },
    { id: "banque-centrale", term: "Banque centrale", simple: "Institution qui émet la monnaie centrale et conduit la politique monétaire.", deep: "Objectifs typiques : stabilité des prix, parfois emploi/stabilité financière. Indépendance opérationnelle variable.", school: null, markets: "Décisions de taux et QE/QT déplacent toute la structure des prix d’actifs.", errors: "Attribuer tout mouvement de marché à la seule banque centrale.", modules: ["ie03-monnaie-systeme-bancaire", "ie23-regles-monetaires"] },
    { id: "cycle-economique", term: "Cycle économique", simple: "Fluctuations récurrentes mais irrégulières de l’activité.", deep: "Phases : expansion, pic, contraction, creux. Causes débattues selon les écoles.", school: null, markets: "Régimes de cycle orientent style factoriel (value/growth, cyclicals/defensives).", errors: "Croire que les cycles ont une durée fixe.", modules: ["ie04-cycles-economiques"] },
    { id: "indicateur-avance", term: "Indicateur avancé", simple: "Série qui tend à précéder les retournements d’activité.", deep: "Ex. : commandes, courbe des taux (souvent). Jamais infaillible.", school: null, markets: "Utiles pour scénarios, pas pour timing précis.", errors: "Traiter un signal avancé comme certitude de récession.", modules: ["ie04-cycles-economiques"] },
    { id: "praxéologie", term: "Praxéologie", simple: "Science de l’action humaine intentionnelle (tradition misesienne).", deep: "Part de l’axiome d’action pour dériver des catégories ; débat sur le statut empirique.", school: "autrichienne", markets: "Cadre pour penser l’entrepreneuriat et la découverte des prix.", errors: "Présenter la praxéologie comme preuve empirique d’une prévision de prix.", modules: ["ie06-action-humaine"] },
    { id: "utilite-marginale", term: "Utilité marginale", simple: "Satisfaction supplémentaire d’une unité additionnelle.", deep: "Fondement subjectiviste de la valeur et de la formation des prix.", school: "autrichienne", markets: "Aide à comprendre pourquoi le prix n’est pas « coût + marge » mécanique.", errors: "Confondre utilité totale et marginale.", modules: ["ie06-action-humaine"] },
    { id: "preference-temporelle", term: "Préférence temporelle", simple: "Préférence pour un bien présent plutôt que le même bien futur, toutes choses égales.", deep: "Relie épargne, investissement et taux d’intérêt naturel dans la tradition autrichienne.", school: "autrichienne", markets: "Taux bas peuvent distordre la structure temporelle des projets.", errors: "Identifier préférence temporelle et « impatience irrationnelle ».", modules: ["ie07-epargne-capital"] },
    { id: "abct", term: "ABCT", simple: "Austrian Business Cycle Theory — cycle lié à l’expansion artificielle du crédit.", deep: "Écart taux de marché / taux naturel → malinvestment → correction. Limites empiriques débattues.", school: "autrichienne", markets: "Grille pour lire bulles de crédit, refinancement et spreads.", errors: "Utiliser l’ABCT comme signal d’entrée/sortie certifié.", modules: ["ie09-abct"] },
    { id: "malinvestment", term: "Malinvestment", simple: "Investissements rendus artificiellement rentables par un crédit trop bon marché.", deep: "Concept ABCT : mauvaise allocation dans la structure du capital, révélée quand les taux/refi se normalisent.", school: "autrichienne", markets: "Secteurs sensibles au taux (immo, growth non rentable).", errors: "Qualifier tout projet en perte de malinvestment.", modules: ["ie09-abct"] },
    { id: "effet-cantillon", term: "Effet Cantillon", simple: "L’injection monétaire ne touche pas tous les agents au même moment ni au même degré.", deep: "Les premiers receveurs en bénéficient ; les prix relatifs se distordent.", school: "autrichienne", markets: "Qui reçoit la liquidité (banques, actifs) compte autant que le volume.", errors: "Réduire l’effet à une simple hausse uniforme des prix.", modules: ["ie08-monnaie-credit"] },
    { id: "demande-effective", term: "Demande effective", simple: "Demande anticipée qui détermine emploi et production (Keynes).", deep: "En sous-emploi, l’activité peut être contrainte par la demande, pas seulement par l’offre.", school: "keynesienne", markets: "Surprises de consommation / NFP.", errors: "Ignorer l’offre en régime de plein emploi.", modules: ["ie13-demande-effective"] },
    { id: "multiplicateur", term: "Multiplicateur keynésien", simple: "Effet amplifié d’une dépense initiale via revenus successifs.", deep: "Dépend de la PMC, fiscalité, importations, capacité productive.", school: "keynesienne", equation: "k ≈ 1/(1−c′)", markets: "Impulsion budgétaire et bénéfices cycliques.", errors: "Appliquer un multiplicateur unique hors contexte.", modules: ["ie14-multiplicateur"] },
    { id: "paradoxe-epargne", term: "Paradoxe de l’épargne", simple: "Si tous épargnent plus en même temps, le revenu peut baisser et l’épargne agrégée stagner.", deep: "Logique de demande effective en sous-emploi ; ne nie pas le rôle de l’épargne en régimes d’offre contrainte.", school: "keynesienne", markets: "Chocs de confiance / désendettement.", errors: "L’utiliser pour nier toute vertu de l’épargne individuelle.", modules: ["ie13-demande-effective"] },
    { id: "is-lm", term: "IS-LM", simple: "Modèle d’équilibre biens (IS) et monnaie (LM).", deep: "Pédagogique pour politiques monétaire/budgétaire ; remplacé souvent par IS-MP.", school: "keynesienne", markets: "Cadre pour penser interactions taux / activité (très stylisé).", errors: "Prendre IS-LM pour une carte littérale de l’économie réelle.", modules: ["ie16-is-lm"] },
    { id: "trappe-liquidite", term: "Trappe à liquidité", simple: "Situation où la politique monétaire perd de l’efficacité car les agents préfèrent la liquidité.", deep: "Taux proches de zéro, préférence pour cash ; débat empirique sur sa fréquence.", school: "keynesienne", markets: "Justifie parfois l’accent sur le budgétaire / QE.", errors: "Déclarer toute période de taux bas comme trappe.", modules: ["ie16-is-lm"] },
    { id: "minsky", term: "Instabilité financière (Minsky)", simple: "La stabilité peut engendrer des structures de financement fragiles.", deep: "Hedge → spéculatif → Ponzi ; crises endogènes.", school: "keynesienne", markets: "Levier, crédit, refinancement.", errors: "Réduire Minsky à « les marchés crashent toujours ».", modules: ["ie17-chomage-inflation"] },
    { id: "mv-py", term: "Équation quantitative MV=PY", simple: "Monnaie × vélocité = niveau des prix × production réelle.", deep: "Identité comptable ; la causalité et la stabilité de V sont des hypothèses.", school: "monetariste", equation: "MV = PY", markets: "Cadre pour lier liquidité, inflation et PIB nominal.", errors: "Traiter V comme constante absolue.", modules: ["ie20-theorie-quantitative"] },
    { id: "velocite", term: "Vélocité monétaire", simple: "Nombre de fois où une unité monétaire finance des transactions sur une période.", deep: "V = PY/M. Variable selon régimes, innovations financières, confiance.", school: "monetariste", markets: "Chute de V peut compenser hausse de M.", errors: "Ignorer V quand on lit M2.", modules: ["ie20-theorie-quantitative", "ie24-monetarisme-marches"] },
    { id: "inflation", term: "Inflation", simple: "Hausse durable du niveau général des prix.", deep: "Causes possibles : demande, coûts, monnaie, anticipations — selon régimes.", school: null, markets: "Taux nominaux, valorisations réelles, or, breakevens.", errors: "Confondre hausse d’un prix relatif et inflation générale.", modules: ["ie21-inflation-deflation"] },
    { id: "nairu", term: "NAIRU", simple: "Taux de chômage compatible avec une inflation stable.", deep: "Concept monétariste/nouveau keynésien ; difficile à observer en temps réel.", school: "monetariste", markets: "Guide (imparfait) des débats Fed sur le « tight labor market ».", errors: "Traiter le NAIRU comme une constante connue.", modules: ["ie22-phillips-anticipations"] },
    { id: "regle-taylor", term: "Règle de Taylor", simple: "Repère de taux directeur selon écarts d’inflation et d’activité.", deep: "i = r* + π + 0.5(π−π*) + 0.5(y−y*) (forme classique). Paramètres débattus.", school: "monetariste", equation: "Taylor rule", markets: "Écart taux réel / règle = proxy de restrictivité.", errors: "Croire que les BC suivent mécaniquement la règle.", modules: ["ie23-regles-monetaires"] },
    { id: "taux-reel", term: "Taux d’intérêt réel", simple: "Taux nominal corrigé de l’inflation (anticipée).", deep: "r ≈ i − πᵉ. Central pour le coût du capital et les conditions financières.", school: null, markets: "DFII10, equities duration-sensitive, or.", errors: "Utiliser l’inflation passée comme seule mesure d’anticipation.", modules: ["ie24-monetarisme-marches"] },
    { id: "qe", term: "Quantitative easing (QE)", simple: "Achats d’actifs à grande échelle par la banque centrale.", deep: "Vise liquidité, primes de terme, transmission quand les taux sont bas. Effets et sorties (QT) débattus.", school: null, markets: "Soutien souvent observé aux actifs risqués — non garanti.", errors: "Égaliser QE et « impression » au sens naïf sans bilans.", modules: ["ie10-banques-centrales", "ie23-regles-monetaires"] },
    { id: "credit-spreads", term: "Credit spreads", simple: "Écart de rendement entre dette risquée et dette « sans risque ».", deep: "Proxy de stress de crédit et de probabilité de défaut perçue.", school: null, markets: "HY OAS, refinancement entreprises — diagnostic autrichien/conjoncturel.", errors: "Lire un spread bas comme absence de risque (complaisance).", modules: ["ie11-autrichienne-marches", "ie29-dashboard-torinvest"] },
    { id: "breakevens", term: "Breakevens d’inflation", simple: "Écart nominal / tippé mesurant l’inflation anticipée de marché.", deep: "T10YIE etc. Incluent primes de risque et liquidité.", school: "monetariste", markets: "Ancrage des anticipations vs surprises CPI/PCE.", errors: "Lire le breakeven comme inflation future certaine.", modules: ["ie24-monetarisme-marches"] },
    { id: "goldilocks", term: "Régime Goldilocks", simple: "Croissance correcte + inflation modérée.", deep: "Souvent favorable aux actifs risqués — jusqu’au retournement.", school: null, markets: "Equities, crédit, faible vol — conditionnel.", errors: "Extrapoler le régime indéfiniment.", modules: ["ie27-regimes-macro"] },
    { id: "stagflation", term: "Stagflation", simple: "Faible croissance + inflation élevée.", deep: "Souvent liée à chocs d’offre ; défi pour les politiques classiques.", school: null, markets: "Pression sur valorisations, soutien relatif parfois à l’or/commodities.", errors: "Appeler stagflation toute période d’inflation.", modules: ["ie21-inflation-deflation", "ie27-regimes-macro"] },
    { id: "courbe-taux", term: "Courbe des taux", simple: "Rendements obligataires selon les maturités.", deep: "Pente = anticipations + primes. Inversion souvent avancée (imparfaite) de récession.", school: null, markets: "T10Y2Y, pricing monétaire, banques.", errors: "Timer le marché sur la seule inversion.", modules: ["ie28-intermarches"] },
    { id: "dxy", term: "DXY (indice dollar)", simple: "Panier de changes mesurant la force du USD.", deep: "Interagit avec liquidité globale, commodités, EM.", school: null, markets: "Corrélations conditionnelles avec or, equities, crypto.", errors: "Supposer une corrélation fixe dollar/actifs.", modules: ["ie28-intermarches"] },
    { id: "intermarches", term: "Analyse intermarchés", simple: "Lecture croisée des classes d’actifs pour inférer le régime.", deep: "Relations or/cuivre, yields/equities, crédit/vol — non stationnaires.", school: null, markets: "Cœur du desk Torinvest (module 28).", errors: "Traiter une corrélation historique comme loi.", modules: ["ie28-intermarches"] },
    { id: "faits-vs-theories", term: "Faits vs théories", simple: "Un fait est observé ; une théorie organise des hypothèses.", deep: "Hygiène Torinvest : séparer données, modèles, opinions, scénarios.", school: null, markets: "Évite le storytelling dogmatique sur un print macro.", errors: "Confondre narrative d’école et preuve.", modules: ["ie01-science-economique", "ie30-these-independante"] },
  ];

  function getIeTerms() {
    return TERMS.slice();
  }

  function searchIeTerms(q) {
    q = String(q || "")
      .trim()
      .toLowerCase();
    if (!q) return TERMS.slice();
    return TERMS.filter(function (t) {
      return (
        t.term.toLowerCase().indexOf(q) >= 0 ||
        t.simple.toLowerCase().indexOf(q) >= 0 ||
        (t.deep && t.deep.toLowerCase().indexOf(q) >= 0)
      );
    });
  }

  function getIeTermById(id) {
    return TERMS.find(function (t) {
      return t.id === id;
    }) || null;
  }

  global.IE_DICTIONARY = TERMS;
  global.getIeTerms = getIeTerms;
  global.searchIeTerms = searchIeTerms;
  global.getIeTermById = getIeTermById;
  global.IE_DICTIONARY_COUNT = TERMS.length;
})(typeof window !== "undefined" ? window : global);

document.addEventListener("DOMContentLoaded", function () {
  var input = document.getElementById("ie-dict-search");
  var list = document.getElementById("ie-dict-list");
  var meta = document.getElementById("ie-dict-meta");
  if (!list || typeof searchIeTerms !== "function") return;

  function schoolLabel(s) {
    if (s === "autrichienne") return '<span class="ie-school-pill ie-school-autrichienne">Autrichienne</span>';
    if (s === "keynesienne") return '<span class="ie-school-pill ie-school-keynesienne">Keynésienne</span>';
    if (s === "monetariste") return '<span class="ie-school-pill ie-school-monetariste">Monétariste</span>';
    return "";
  }

  function render(q) {
    var rows = searchIeTerms(q);
    if (meta) meta.textContent = rows.length + " / " + (window.IE_DICTIONARY_COUNT || rows.length) + " concepts";
    list.innerHTML = rows
      .map(function (t) {
        return (
          '<article class="ie-dict-card" id="term-' +
          t.id +
          '"><h3>' +
          t.term +
          " " +
          schoolLabel(t.school) +
          "</h3><p class=\"ie-dict-simple\">" +
          t.simple +
          "</p><p>" +
          t.deep +
          "</p>" +
          (t.equation ? "<p><code>" + t.equation + "</code></p>" : "") +
          "<p><strong>Marchés :</strong> " +
          t.markets +
          "</p><p><strong>Erreur fréquente :</strong> " +
          t.errors +
          "</p></article>"
        );
      })
      .join("");
  }

  if (input) {
    input.addEventListener("input", function () {
      render(input.value);
    });
  }
  render("");
});
