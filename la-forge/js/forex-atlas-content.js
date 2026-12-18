/**
 * Contenu pédagogique Atlas Forex — USA complet (modèle), stubs ailleurs.
 * Structure par pays : overview, modules[], cases[], exercises[], correlations[].
 */
(function (global) {
  "use strict";

  var CONTENT = {
    usa: {
      overview: {
        thesis:
          "Les USA fixent le coût du dollar mondial. Comprendre Fed, Treasuries, dollar et risk appetite = lire 70 % du forex.",
        pillars: [
          "Rôle du USD comme monnaie de réserve",
          "Fed : dual mandate (emploi + inflation)",
          "Courbe des taux / Treasuries",
          "Flux risk-on / risk-off",
          "Fiscalité, dette, plafond de dette",
        ],
        traderLens:
          "Avant NFP / CPI / FOMC : scénarise l’impact USD, yields et corrélation XAU / indices.",
      },
      modules: [
        {
          id: "usa-m1",
          title: "Le dollar comme ancre mondiale",
          minutes: 12,
          body:
            "Le USD domine le commerce, le pétrole et les réserves. Une hausse du dollar resserre les conditions financières hors USA (dettes en USD des émergents). Pour le trader : USD fort = souvent pression sur EUR, GBP, AUD, matières ; USD faible = inverse, avec nuances (or).",
        },
        {
          id: "usa-m2",
          title: "Fed, FOMC et guidance",
          minutes: 15,
          body:
            "Le FOMC fixe le fed funds rate et publie le dot plot / SEP. Le marché trade surtout l’écart vs attentes (pricing Fed funds futures). Vocabulaire : hawkish (resserrement), dovish (assouplissement), higher for longer, pivot. Lire le statement + press conference Powell.",
        },
        {
          id: "usa-m3",
          title: "Inflation US : CPI, PCE, expectations",
          minutes: 12,
          body:
            "CPI (BLS) vs PCE (Fed préféré). Core vs headline. Shelter / services stickiness. Les surprises d’inflation bougent yields → USD et equities. Cas typique : CPI hot → yields ↑ → USD ↑ → risk-off sur EM.",
        },
        {
          id: "usa-m4",
          title: "Marché du travail : NFP, chômage, wages",
          minutes: 12,
          body:
            "NFP (emplois non agricoles), unemployment rate, average hourly earnings. Un NFP fort peut soutenir hawkish Fed. Attention aux révisions. Lien avec récession soft/hard landing narratives.",
        },
        {
          id: "usa-m5",
          title: "Treasuries, courbe et term premium",
          minutes: 14,
          body:
            "2Y sensible Fed, 10Y sensible croissance/fiscal. Courbe inversée = signal récession historique (pas timing). Pour FX : US 2Y–DE 2Y / UK 2Y aident EURUSD / GBPUSD. Fiscal packages → term premium → USD parfois ambigu.",
        },
        {
          id: "usa-m6",
          title: "Interdépendances : Chine, pétrole, Europe",
          minutes: 10,
          body:
            "Choc Chine → risk-off → USD/JPY et USD cash. Choc pétrole → inflation US importée + USD dynamique OPEC. Europe faible → EURUSD baisse mais aussi demande US export. Toujours mapper le canal (taux, risk, commodité).",
        },
      ],
      cases: [
        {
          id: "usa-c1",
          title: "Cas : FOMC hawkish surprise",
          setup: "Marché price 25 bp cut. Fed hold + dots plus hauts.",
          impact:
            "USD ↑, yields ↑, equities ↓, EURUSD ↓, or souvent ↓ (taux réels).",
          lesson: "Trade l’écart vs pricing, pas le niveau absolu du taux.",
        },
        {
          id: "usa-c2",
          title: "Cas : CPI soft + NFP soft",
          setup: "Deux prints dovish d’affilée.",
          impact:
            "Pricing de cuts accélère → USD ↓, EURUSD ↑, XAU souvent ↑.",
          lesson: "Confirmer sur 2Y US et DXY, pas sur un seul print.",
        },
        {
          id: "usa-c3",
          title: "Cas : risk-off géopolitique",
          setup: "Choc externe, flight to safety.",
          impact: "USD et JPY / CHF souvent bid ; AUD/NZD/EM sous pression.",
          lesson: "Séparer safe-haven USD vs USD cyclique (risk-on).",
        },
      ],
      exercises: [
        {
          id: "usa-e1",
          title: "Cartographier un FOMC",
          prompt:
            "Avant le prochain FOMC : note (1) ce que le marché price en bp, (2) ton scénario hawkish/dovish, (3) paires impactées, (4) invalidation. Après : compare au statement.",
          type: "journal",
        },
        {
          id: "usa-e2",
          title: "Corrélation 2Y US vs EURUSD",
          prompt:
            "Sur 3 mois, observe 2Y US yield et EURUSD. Décris 2 périodes alignées et 1 période de décorrélation. Pourquoi ?",
          type: "analysis",
        },
        {
          id: "usa-e3",
          title: "Quiz express — vocabulaire Fed",
          prompt:
            "Définis en une phrase : dual mandate, dot plot, higher for longer, terminal rate, QT.",
          type: "quiz",
        },
      ],
      correlations: [
        { with: "eu", channel: "Taux différentiels 2Y / growth relative", note: "EURUSD = miroir classique USD vs Europe." },
        { with: "japan", channel: "Carry / policy gap Fed–BoJ", note: "USDJPY sensible aux yields US et interventions MoF." },
        { with: "china", channel: "Risk appetite / commodités", note: "Stress Chine → USD cash + pression EM." },
        { with: "saudi", channel: "Pétrole / inflation importée", note: "Chocs OPEC+ via energy CPI et risk." },
        { with: "australia", channel: "Risk-on / Chine demand", note: "AUDUSD vs DXY + iron ore narrative." },
      ],
    },
  };

  /** Stub minimal pour pays non encore rédigés */
  function stubFor(country) {
    return {
      overview: {
        thesis:
          (country && country.blurb) ||
          "Contenu pédagogique en cours — structure prête.",
        pillars: [
          "Banque centrale & mandat",
          "Moteurs de croissance / export",
          "Régime de change",
          "Liens avec le dollar / voisins",
          "Calendrier data clé",
        ],
        traderLens:
          "Commence par la banque centrale, les 3 data qui bougent la devise, et 2 corrélations majeures.",
      },
      modules: [
        {
          id: (country && country.id) + "-m1",
          title: "À venir — mécanique nationale",
          minutes: 0,
          body:
            "Modules détaillés (enjeux, avantages, impacts) seront publiés pays par pays. Le cadre USA sert de modèle.",
        },
      ],
      cases: [],
      exercises: [
        {
          id: (country && country.id) + "-e0",
          title: "Préparer la fiche pays",
          prompt:
            "Liste : banque centrale, devise, 3 exports, 2 partenaires commerciaux, 3 événements calendrier. À coller dans ton journal.",
          type: "journal",
        },
      ],
      correlations: [],
    };
  }

  function getContent(countryId) {
    if (CONTENT[countryId]) return CONTENT[countryId];
    var list = global.FOREX_ATLAS_COUNTRIES || [];
    var c = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === countryId) {
        c = list[i];
        break;
      }
    }
    return stubFor(c || { id: countryId });
  }

  global.FOREX_ATLAS_CONTENT = CONTENT;
  global.forexAtlasGetContent = getContent;
})(typeof window !== "undefined" ? window : globalThis);
