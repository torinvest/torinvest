/**
 * CHRONOS 2026 — Février → Décembre (cut-off 11 déc.)
 * Fiches sourcées ; champs incomplets = research_pending / missingData.
 */
"use strict";

const { event, relation, monthSynthesis, source } = require("../helpers");

const fed = (path, date) =>
  source({
    title: "Federal Reserve issues FOMC statement",
    org: "Federal Reserve Board",
    url: "https://www.federalreserve.gov/newsevents/pressreleases/" + path,
    publishedAt: date,
    eventDate: date,
    verifies: "Décision / communiqué FOMC",
  });

function build() {
  const events = [];
  const relations = [];
  const syntheses = [];

  // —— FÉVRIER ——
  const FEB_MAJOR = "evt_2026_02_iran_war_start";
  events.push(
    event({
      id: FEB_MAJOR,
      month: 2,
      role: "major",
      verification: "sources_collected",
      title: "Frappes US/Israël–Iran et fermeture de facto du détroit d’Ormuz",
      subtitle: "Basculement géopolitique → crise énergétique",
      date: "2026-02-28",
      region: "Moyen-Orient / Global",
      primaryDimension: "geopolitics",
      dimensions: ["geopolitics", "energy", "macro"],
      assets: ["Brent", "WTI", "XAUUSD", "DXY", "VIX", "SPX"],
      centralQuestion:
        "Comment les risques géopolitiques ont-ils transformé le sentiment de marché ?",
      summary:
        "Fin février 2026, des frappes conjointes américaines et israéliennes contre l’Iran, suivies de représailles et d’ordres iraniens limitant le passage d’Ormuz, provoquent une suspension de nombreux flux pétroliers/GNL. Reuters décrit l’une des plus graves crises énergétiques depuis des décennies. Le choc ouvre le récit mars–avril pétrole / inflation / monétaire.",
      historicalContext:
        "Les marchés avaient déjà intégré une prime de risque moyen-orientale ; le Brent s’était rapproché de ~70 $ avant le choc selon Reuters.",
      whatHappened:
        "Le 28 février 2026, frappes US/Israël sur l’Iran. Téhéran indique une fermeture / interdiction de passage ; majors et traders suspendent des cargaisons via Ormuz. Trafic perturbé, files d’attente, hausse attendue des prix à l’ouverture.",
      whyItMatters:
        "Choc d’offre potentiel sur ~20 % des flux pétroliers mondiaux transitant par Ormuz — canal direct vers inflation importée et anticipations de taux.",
      economicMechanics: [
        "Choc géopolitique → rupture/fear sur l’offre → prix énergie",
        "Énergie → inflation importée → anticipations monétaires",
        "Risk-off → dollar/refuge / volatilité actions",
      ],
      consequences: {
        immediate: ["Suspension shipping Hormuz", "Spike risque pétrole"],
        shortTerm: ["Transmission inflation énergie", "Stress chaînes d’approvisionnement"],
        medium: ["Réévaluation Fed (cf. juin/sept)"],
        uncertain: ["Durée du conflit et vitesse de normalisation des flux"],
      },
      pedagogy: {
        question: "Choc d’offre ou choc de demande ?",
        answer:
          "Principalement un choc d’offre / risque d’offre énergétique, même si la demande peut aussi se contracter via le canal confiance.",
        distinctions: ["Offre vs demande", "Prime de risque vs perte physique de barils"],
      },
      sources: [
        source({
          title: "Iran war throws oil market into biggest crisis in decades",
          org: "Reuters",
          url: "https://www.reuters.com/markets/commodities/iran-war-throws-oil-market-into-biggest-crisis-decades-2026-02-28/",
          publishedAt: "2026-02-28",
          eventDate: "2026-02-28",
          verifies: "Frappes + crise pétrole",
        }),
        source({
          title: "Oil and gas majors and traders suspend shipments via Hormuz",
          org: "Reuters",
          url: "https://www.reuters.com/business/energy/oil-gas-majors-traders-suspend-shipments-via-hormuz-us-attacks-iran-sources-say-2026-02-28/",
          publishedAt: "2026-02-28",
          eventDate: "2026-02-28",
          verifies: "Suspension shipping Hormuz",
        }),
      ],
      impactParts: { macro: 20, monetary: 12, intermarket: 22, geopolitics: 15, persistence: 14 },
      impactRationale: "Rupture géopolitique systémique avec canal énergie mondial.",
    }),
    event({
      id: "evt_2026_02_hormuz_suspend",
      month: 2,
      role: "secondary",
      parentMajorId: FEB_MAJOR,
      verification: "sources_collected",
      title: "Majors et traders suspendent les cargaisons via Ormuz",
      date: "2026-02-28",
      region: "Golfe / Global",
      primaryDimension: "energy",
      dimensions: ["energy", "geopolitics"],
      assets: ["Brent", "WTI", "LNG"],
      summary:
        "Plusieurs armateurs, majors et trading houses suspendent pétrole, produits et GNL via Ormuz après les frappes et les messages IRGC.",
      whatHappened:
        "Reuters (28 fév.) : suspensions, navires immobilisés près de Fujairah ; transmissions VHF IRGC « no ship allowed ». Royal Navy : ordres iraniens non juridiquement contraignants.",
      sources: [
        source({
          title: "Oil and gas majors… suspend shipments via Hormuz",
          org: "Reuters",
          url: "https://www.reuters.com/business/energy/oil-gas-majors-traders-suspend-shipments-via-hormuz-us-attacks-iran-sources-say-2026-02-28/",
          publishedAt: "2026-02-28",
          verifies: "Suspensions shipping",
        }),
      ],
      impactParts: { macro: 14, monetary: 6, intermarket: 16, geopolitics: 14, persistence: 10 },
    }),
    event({
      id: "evt_2026_02_oil_risk_premium",
      month: 2,
      role: "secondary",
      parentMajorId: FEB_MAJOR,
      verification: "sources_collected",
      title: "Prime de risque pétrole avant et au début du conflit",
      date: "2026-02-28",
      region: "Global",
      primaryDimension: "energy",
      dimensions: ["energy", "macro"],
      assets: ["Brent", "WTI"],
      summary:
        "Avant les frappes, le Brent était déjà remonté vers ~70 $ (plus haut depuis août 2025 selon Reuters). Le week-end du 28 fév. ouvre la crise de prix de mars.",
      whatHappened:
        "Reuters documente la hausse préalable et anticipe une ouverture lundi en forte hausse.",
      sources: [
        source({
          title: "Iran war throws oil market into biggest crisis in decades",
          org: "Reuters",
          url: "https://www.reuters.com/markets/commodities/iran-war-throws-oil-market-into-biggest-crisis-decades-2026-02-28/",
          publishedAt: "2026-02-28",
          verifies: "Niveaux pré-choc ~70 $ Brent",
        }),
      ],
      impactParts: { macro: 12, monetary: 8, intermarket: 14, geopolitics: 10, persistence: 8 },
      missingData: ["Clôtures officielles ICE/NYMEX 27 fév. / 2 mars"],
    }),
    event({
      id: "evt_2026_02_warsh_formal_nomination_note",
      month: 2,
      role: "secondary",
      parentMajorId: FEB_MAJOR,
      verification: "research_pending",
      title: "Calendrier Warsh : de l’annonce marché à la nomination formelle",
      date: "2026-02-15",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary"],
      assets: ["FF", "DXY"],
      summary:
        "Point de suivi : l’annonce marché Warsh date de fin janvier ; la Fed indiquera une nomination formelle au 4 mars 2026. Fiche bridge jan→mai.",
      whatHappened:
        "Statut intermédiaire février : marchés pricent déjà Warsh ; formalisation institutionnelle à venir.",
      sources: [
        source({
          title: "Kevin Warsh takes oath of office…",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/pressreleases/other20260522a.htm",
          publishedAt: "2026-05-22",
          verifies: "Nomination formelle indiquée au 4 mars 2026",
        }),
      ],
      impactParts: { macro: 6, monetary: 12, intermarket: 6, geopolitics: 4, persistence: 8 },
    }),
    event({
      id: "evt_2026_02_risk_off_equities",
      month: 2,
      role: "secondary",
      parentMajorId: FEB_MAJOR,
      verification: "research_pending",
      title: "Réaction risk-off actions / volatilité (à quantifier)",
      date: "2026-02-28",
      region: "Global",
      primaryDimension: "liquidity",
      dimensions: ["liquidity", "geopolitics"],
      assets: ["SPX", "NDX", "VIX"],
      summary:
        "Brouillon : documenter ouvertures de marché post-week-end (2–3 mars) — VIX, S&P, Nasdaq. Sources tick à collecter.",
      whatHappened: "À compléter avec données de séance post-28 fév.",
      sources: [],
      impactParts: { macro: 8, monetary: 4, intermarket: 12, geopolitics: 10, persistence: 5 },
      missingData: ["Séries Yahoo/Bloomberg open 2 mars 2026"],
    }),
    event({
      id: "evt_2026_02_trade_policy_watch",
      month: 2,
      role: "secondary",
      parentMajorId: FEB_MAJOR,
      verification: "research_pending",
      title: "Politique commerciale US — veille (droits / décisions de justice)",
      date: "2026-02-20",
      region: "États-Unis",
      primaryDimension: "macro",
      dimensions: ["macro", "geopolitics"],
      assets: ["DXY", "SPX"],
      summary:
        "Piste éditoriale du brief : droits de douane et contentieux. Non intégré comme fait majeur faute de source primaire collectée dans ce lot — rester en research_pending.",
      whatHappened: "Recherche en cours — ne pas publier comme fait.",
      sources: [],
      impactParts: { macro: 6, monetary: 3, intermarket: 5, geopolitics: 6, persistence: 4 },
      openQuestions: ["Décisions de justice / tarifs févr. 2026 documentés ?"],
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 2,
      theme: "Basculement géopolitique et commercial",
      majorEventId: FEB_MAJOR,
      openingContext: "Après le flush métaux de janvier, le risque géopolitique moyen-oriental bascule.",
      closingLine:
        "Février a transformé une prime de risque en choc d’offre énergétique mondial.",
      monetaryDecisions: [],
      sentimentShift: "Risk-off géopolitique dominant",
      implicationsNextMonth: "Mars = Ormuz, pétrole, inflation anticipée, FOMC.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_01_to_02_geo",
      from: "evt_2026_01_metals_crash_warsh",
      to: FEB_MAJOR,
      type: "hypothesis",
      subtype: "regime_shift",
      label: "De la liquidation métaux au choc géopolitique",
      explanation: "Enchaînement temporel 2026 — pas une causalité directe.",
      confidence: 0.35,
      chainId: "chain_energy_shock",
    })
  );

  // —— MARS ——
  const MAR_MAJOR = "evt_2026_03_hormuz_energy_shock";
  events.push(
    event({
      id: MAR_MAJOR,
      month: 3,
      role: "major",
      verification: "sources_collected",
      title: "Ormuz sous contrôle restreint : pétrole et inflation d’offre",
      date: "2026-03-15",
      region: "Golfe / Global",
      primaryDimension: "energy",
      dimensions: ["energy", "macro", "monetary"],
      assets: ["Brent", "WTI", "Dubai", "TTF", "US10Y", "XAUUSD"],
      centralQuestion:
        "Comment un choc d’offre énergétique se transforme-t-il en choc monétaire ?",
      summary:
        "En mars, le trafic Ormuz s’effondre vs 2025 (Lloyd’s/USNI : ~142 transits vs ~2 650). Iran filtre le passage ; Dubai crude cité ~121 $/b fin mars (S&P Global). Le choc d’offre nourrit l’inflation et prépare le pivot rhétorique Fed.",
      whatHappened:
        "Après le 28 fév., Iran contrôle/filtre Hormuz. Trafic commercial s’effondre. Primes de guerre, frets VLCC en hausse. Benchmarks régionaux s’envolent.",
      sources: [
        source({
          title: "IRGC Opens Tolled Passage… Hormuz",
          org: "USNI News",
          url: "https://news.usni.org/2026/03/27/irgc-opens-tolled-passage-for-merchant-ships-in-strait-of-hormuz-transit-continues-to-trickle-through",
          publishedAt: "2026-03-27",
          verifies: "Effondrement des transits mars",
        }),
        source({
          title: "Human life concerns prevent Hormuz transits…",
          org: "S&P Global",
          url: "https://www.spglobal.com/energy/en/news-research/latest-news/refined-products/033126-interview-human-life-concerns-prevent-hormuz-transits-says-columbia-ceo",
          publishedAt: "2026-03-31",
          verifies: "Dubai ~121 $/b ; frets ; sécurité équipages",
        }),
      ],
      impactParts: { macro: 22, monetary: 14, intermarket: 20, geopolitics: 14, persistence: 12 },
      pedagogy: {
        question: "Pourquoi l’inflation d’offre complique-t-elle la Fed ?",
        answer:
          "Parce que resserrer la demande ne « crée » pas de barils ; le trade-off emploi/inflation se dégrade si le choc d’offre persiste.",
        distinctions: ["Choc d’offre vs demande", "Headline vs core"],
      },
    }),
    event({
      id: "evt_2026_03_fomc_hold",
      month: 3,
      role: "secondary",
      parentMajorId: MAR_MAJOR,
      verification: "sources_collected",
      title: "FOMC mars : maintien 3,50–3,75 % (dissidence Miran)",
      date: "2026-03-18",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "macro"],
      assets: ["FF", "US2Y", "US10Y"],
      summary:
        "La Fed maintient 3½–3¾ %. Stephen Miran vote pour −25 pb. Réunion avec projections (SEP).",
      whatHappened:
        "Communiqué Fed 18 mars 2026 : hold. Dissidence accommodante Miran.",
      sources: [fed("monetary20260318a.htm", "2026-03-18")],
      impactParts: { macro: 12, monetary: 16, intermarket: 10, geopolitics: 4, persistence: 8 },
    }),
    event({
      id: "evt_2026_03_shipping_collapse",
      month: 3,
      role: "secondary",
      parentMajorId: MAR_MAJOR,
      verification: "sources_collected",
      title: "Effondrement des transits maritimes Ormuz",
      date: "2026-03-25",
      region: "Golfe",
      primaryDimension: "energy",
      dimensions: ["energy", "geopolitics"],
      assets: ["Brent", "Freight"],
      summary:
        "USNI/Lloyd’s : 142 transits (1–25 mars) vs 2 652 un an plus tôt. Le 25 mars : quasi absence de tankers.",
      whatHappened: "Chute drastique du trafic ; passage toléré/sélectif IRGC en fin de mois.",
      sources: [
        source({
          title: "IRGC Opens Tolled Passage…",
          org: "USNI News",
          url: "https://news.usni.org/2026/03/27/irgc-opens-tolled-passage-for-merchant-ships-in-strait-of-hormuz-transit-continues-to-trickle-through",
          publishedAt: "2026-03-27",
          verifies: "Statistiques de transit",
        }),
      ],
      impactParts: { macro: 14, monetary: 6, intermarket: 12, geopolitics: 14, persistence: 10 },
    }),
    event({
      id: "evt_2026_03_dubai_crude_spike",
      month: 3,
      role: "secondary",
      parentMajorId: MAR_MAJOR,
      verification: "sources_collected",
      title: "Dubai crude ~121 $/b fin mars",
      date: "2026-03-31",
      region: "Asie / Golfe",
      primaryDimension: "energy",
      dimensions: ["energy", "macro"],
      assets: ["Dubai", "Brent"],
      summary:
        "S&P Global : Platts Dubai à 121,10 $/b le 31 mars, >70 % au-dessus du pré-guerre ~70 $.",
      whatHappened: "Spike des benchmarks régionaux reflétant rareté / risque de flux.",
      sources: [
        source({
          title: "Human life concerns prevent Hormuz transits…",
          org: "S&P Global",
          url: "https://www.spglobal.com/energy/en/news-research/latest-news/refined-products/033126-interview-human-life-concerns-prevent-hormuz-transits-says-columbia-ceo",
          publishedAt: "2026-03-31",
          verifies: "Dubai 121,10 $/b",
        }),
      ],
      impactParts: { macro: 16, monetary: 10, intermarket: 16, geopolitics: 10, persistence: 9 },
    }),
    event({
      id: "evt_2026_03_war_risk_premium_freight",
      month: 3,
      role: "secondary",
      parentMajorId: MAR_MAJOR,
      verification: "sources_collected",
      title: "Primes de guerre et frets VLCC en hausse",
      date: "2026-03-27",
      region: "Golfe–Asie",
      primaryDimension: "liquidity",
      dimensions: ["liquidity", "energy"],
      assets: ["Freight", "Insurance"],
      summary:
        "S&P : VLCC Golfe–Chine ~64 $/t vs ~46 $ le 27 fév. ; war risk premium ~1 % de la coque vs 0,10–0,15 % pré-guerre.",
      whatHappened: "Coût du transport et de l’assurance amplifie le choc prix.",
      sources: [
        source({
          title: "Human life concerns prevent Hormuz transits…",
          org: "S&P Global",
          url: "https://www.spglobal.com/energy/en/news-research/latest-news/refined-products/033126-interview-human-life-concerns-prevent-hormuz-transits-says-columbia-ceo",
          publishedAt: "2026-03-31",
          verifies: "Frets et war risk premiums",
        }),
      ],
      impactParts: { macro: 10, monetary: 4, intermarket: 12, geopolitics: 8, persistence: 7 },
    }),
    event({
      id: "evt_2026_03_inflation_expectations_watch",
      month: 3,
      role: "secondary",
      parentMajorId: MAR_MAJOR,
      verification: "research_pending",
      title: "Anticipations d’inflation US — à documenter (breakevens / surveys)",
      date: "2026-03-20",
      region: "États-Unis",
      primaryDimension: "macro",
      dimensions: ["macro", "debt"],
      assets: ["T5YIE", "T10YIE", "US10Y"],
      summary:
        "Fiche placeholder pour brancher FRED breakevens 5y/10y et Michigan/NY Fed surveys autour du choc énergie.",
      whatHappened: "Données FRED à extraire.",
      sources: [
        source({
          title: "5-Year Breakeven Inflation Rate (T5YIE)",
          org: "FRED",
          url: "https://fred.stlouisfed.org/series/T5YIE",
          verifies: "Série à interroger",
        }),
      ],
      impactParts: { macro: 12, monetary: 12, intermarket: 10, geopolitics: 4, persistence: 8 },
      missingData: ["Snapshots T5YIE/T10YIE mars 2026"],
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 3,
      theme: "Choc énergétique et inflation",
      majorEventId: MAR_MAJOR,
      closingLine:
        "Mars a transformé Ormuz en canal monétaire : l’offre d’énergie dicte une partie du pricing des taux.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_02_to_03_energy",
      from: FEB_MAJOR,
      to: MAR_MAJOR,
      type: "causality",
      subtype: "transmission",
      label: "Frappes → crise Ormuz / pétrole",
      explanation: "Transmission documentée presse spécialisée.",
      confidence: 0.85,
      strength: 0.9,
      chainId: "chain_energy_shock",
    }),
    relation({
      id: "rel_2026_03_energy_to_fomc",
      from: MAR_MAJOR,
      to: "evt_2026_03_fomc_hold",
      type: "hypothesis",
      subtype: "monetary_reaction",
      label: "Choc énergie vs hold Fed",
      explanation: "La Fed hold encore ; le débat inflation d’offre s’intensifie.",
      confidence: 0.55,
      chainId: "chain_monetary",
    })
  );

  // —— AVRIL ——
  const APR_MAJOR = "evt_2026_04_iran_ceasefire_relief";
  events.push(
    event({
      id: APR_MAJOR,
      month: 4,
      role: "major",
      verification: "sources_collected",
      title: "Cessez-le-feu Iran : rallye actions, plongeon du pétrole",
      date: "2026-04-07",
      region: "Global",
      primaryDimension: "geopolitics",
      dimensions: ["geopolitics", "energy", "liquidity"],
      assets: ["Brent", "WTI", "SPX", "DJI", "NDX"],
      centralQuestion:
        "Une détente géopolitique suffit-elle à restaurer durablement la confiance ?",
      summary:
        "Début avril, cessez-le-feu de deux semaines annoncé (Trump / médiation pakistanaise). Pétrole sous 100 $ puis sous 95 $ ; Dow +~1 300 pts ; S&P +2,5 % (AP). Mais la normalisation des flux Ormuz reste incertaine (Reuters « twilight zone »).",
      whatHappened:
        "7–8 avril 2026 : annonce cessez-le-feu ; espoir de réouverture Ormuz. Rallye mondial actions, chute pétrole. Fragilité soulignée (attaques résiduelles, contrôle iranien).",
      sources: [
        source({
          title: "Stocks surge, oil dives below $100 as Iran ceasefire sparks relief rally",
          org: "Reuters",
          url: "https://www.reuters.com/world/china/global-markets-global-markets-2026-04-07/",
          publishedAt: "2026-04-07",
          verifies: "Relief rally + pétrole <100 $",
        }),
        source({
          title: "Oil plunges below $95… Dow surges 1,300…",
          org: "AP News",
          url: "https://apnews.com/article/stock-markets-trump-iran-ceasefire-oil-2fc5ac7823bea71984b3578ec36aacee",
          publishedAt: "2026-04-08",
          verifies: "SPX +2,5 %, Dow +1325, pétrole <95 $",
        }),
      ],
      impactParts: { macro: 14, monetary: 8, intermarket: 20, geopolitics: 14, persistence: 8 },
      pedagogy: {
        question: "Relief rally = fin du régime de risque ?",
        answer:
          "Non nécessairement. Les marchés pricent souvent le scénario marginal (fin de l’escalade) avant la normalisation physique des flux.",
        distinctions: ["Sentiment vs flux physiques", "Catalyseur vs cause"],
      },
    }),
    event({
      id: "evt_2026_04_hormuz_open_claim",
      month: 4,
      role: "secondary",
      parentMajorId: APR_MAJOR,
      verification: "sources_collected",
      title: "Iran déclare Ormuz ouvert (période de cessez-le-feu) — pétrole −9 %",
      date: "2026-04-17",
      region: "Golfe",
      primaryDimension: "energy",
      dimensions: ["energy", "geopolitics"],
      assets: ["Brent", "WTI"],
      summary:
        "17 avril : Iran dit le passage commercial ouvert pour le reste du cessez-le-feu ; Trump affirme un engagement à ne plus fermer. Brent −9 % à 90,38 $, WTI −11 % à 83,85 $ (Reuters).",
      whatHappened: "Unwind rapide de la prime de risque extrême — coordination IRGC toujours requise.",
      sources: [
        source({
          title: "Oil settles down 9% after Iran declares Strait of Hormuz open",
          org: "Reuters",
          url: "https://www.reuters.com/business/energy/oil-falls-prospects-talks-end-iran-war-revive-supply-2026-04-17/",
          publishedAt: "2026-04-17",
          verifies: "Clôtures Brent/WTI 17 avril",
        }),
      ],
      impactParts: { macro: 12, monetary: 8, intermarket: 16, geopolitics: 12, persistence: 7 },
    }),
    event({
      id: "evt_2026_04_flows_lag",
      month: 4,
      role: "secondary",
      parentMajorId: APR_MAJOR,
      verification: "sources_collected",
      title: "Rouvrir Ormuz ≠ restaurer immédiatement les flux",
      date: "2026-04-20",
      region: "Golfe",
      primaryDimension: "energy",
      dimensions: ["energy", "macro"],
      assets: ["Brent"],
      summary:
        "Reuters (20 avr.) : même silencieux les armes, les flux peuvent mettre des mois/années à normaliser (infra, tankers, assurance).",
      whatHappened: "Distinction pédagogique flux physiques vs prix.",
      sources: [
        source({
          title: "Opening Hormuz is the easy part. Restoring oil flows isn’t",
          org: "Reuters",
          url: "https://www.reuters.com/markets/commodities/opening-hormuz-is-easy-part-restoring-oil-flows-isnt-2026-04-20/",
          publishedAt: "2026-04-20",
          verifies: "Lag de normalisation des flux",
        }),
      ],
      impactParts: { macro: 10, monetary: 6, intermarket: 10, geopolitics: 8, persistence: 11 },
    }),
    event({
      id: "evt_2026_04_fomc_hold_powell_late",
      month: 4,
      role: "secondary",
      parentMajorId: APR_MAJOR,
      verification: "sources_collected",
      title: "FOMC avril : hold 3,50–3,75 % (dernières semaines Powell chair)",
      date: "2026-04-29",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary"],
      assets: ["FF", "US2Y"],
      summary:
        "Hold à 3½–3¾ %. Dissidences : Miran (cut) ; Hammack, Kashkari, Logan (hold mais sans biais d’easing selon communiqué).",
      whatHappened: "Communiqué Fed 29 avril 2026.",
      sources: [fed("monetary20260429a.htm", "2026-04-29")],
      impactParts: { macro: 10, monetary: 15, intermarket: 8, geopolitics: 3, persistence: 7 },
    }),
    event({
      id: "evt_2026_04_ceasefire_twilight",
      month: 4,
      role: "secondary",
      parentMajorId: APR_MAJOR,
      verification: "sources_collected",
      title: "Marchés de l’énergie en « twilight zone » post-cessez-le-feu",
      date: "2026-04-08",
      region: "Global",
      primaryDimension: "energy",
      dimensions: ["energy", "geopolitics"],
      assets: ["Brent", "LNG"],
      summary:
        "Reuters : le cessez-le-feu soulage mais n’implique pas un retour rapide aux flux pré-guerre ; fragilité du deal soulignée.",
      whatHappened: "Analyse de marché 8 avril.",
      sources: [
        source({
          title: "Iran war ceasefire pushes energy markets into twilight zone",
          org: "Reuters",
          url: "https://www.reuters.com/business/energy/iran-war-ceasefire-pushes-energy-markets-into-twilight-zone-2026-04-08/",
          publishedAt: "2026-04-08",
          verifies: "Lecture fragilité / délais",
        }),
      ],
      impactParts: { macro: 10, monetary: 5, intermarket: 10, geopolitics: 10, persistence: 8 },
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 4,
      theme: "Détente géopolitique et reprise du risque",
      majorEventId: APR_MAJOR,
      closingLine:
        "Avril a prouvé que le prix du pétrole peut chuter plus vite que les barils ne reviennent.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_03_to_04_ceasefire",
      from: MAR_MAJOR,
      to: APR_MAJOR,
      type: "causality",
      subtype: "inversion",
      label: "De la crise Ormuz au relief ceasefire",
      explanation: "Inversion partielle de la prime de risque énergétique.",
      confidence: 0.7,
      chainId: "chain_energy_shock",
    })
  );

  // —— MAI ——
  const MAY_MAJOR = "evt_2026_05_warsh_sworn_in";
  events.push(
    event({
      id: MAY_MAJOR,
      month: 5,
      role: "major",
      verification: "sources_collected",
      title: "Kevin Warsh prête serment comme président de la Fed",
      date: "2026-05-22",
      time: "16:15",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "macro", "debt"],
      assets: ["FF", "US2Y", "US10Y", "DXY", "SPX"],
      centralQuestion:
        "Comment un changement de gouvernance monétaire modifie-t-il les anticipations ?",
      summary:
        "Le 22 mai 2026, Kevin Warsh prête serment (White House, Justice Thomas). Le FOMC le sélectionne à l’unanimité comme chairman. Contexte : inflation poussée par l’énergie (guerre Iran) et dilemme politique. Transition Powell → Warsh.",
      whatHappened:
        "Communiqué Fed : serment chair + gouverneur ; FOMC le choisit chairman. Confirmations Sénat 12–13 mai ; nomination formelle indiquée 4 mars. Discours : prix stables, emploi, réforme Fed.",
      sources: [
        source({
          title: "Kevin Warsh takes oath of office…",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/pressreleases/other20260522a.htm",
          publishedAt: "2026-05-22",
          eventDate: "2026-05-22",
          verifies: "Serment, votes FOMC, calendrier confirmation",
        }),
        source({
          title: "Warsh takes the Fed's helm as inflation climbs…",
          org: "Reuters",
          url: "https://www.reuters.com/business/warsh-takes-over-fed-with-policy-problem-already-view-2026-05-22/",
          publishedAt: "2026-05-22",
          verifies: "Contexte inflation énergie / Iran",
        }),
      ],
      impactParts: { macro: 16, monetary: 20, intermarket: 14, geopolitics: 6, persistence: 14 },
      pedagogy: {
        question: "Un nouveau chair change-t-il la réaction immédiatement ?",
        answer:
          "Les marchés anticipent souvent avant le serment ; l’acte institutionnel ancre la crédibilité et ouvre la phase de communication (cf. juin / Jackson Hole).",
        distinctions: ["Anticipations vs décisions", "Indépendance vs pression politique"],
      },
    }),
    event({
      id: "evt_2026_05_senate_confirmation",
      month: 5,
      role: "secondary",
      parentMajorId: MAY_MAJOR,
      verification: "sources_collected",
      title: "Confirmation Sénat Warsh (12–13 mai)",
      date: "2026-05-13",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "geopolitics"],
      assets: ["FF"],
      summary:
        "Fed : confirmé membre du Board le 12 mai, chairman le 13 mai. Mandat chair jusqu’au 21 mai 2030.",
      whatHappened: "Calendrier institutionnel confirmé par communiqué Fed du 22 mai.",
      sources: [
        source({
          title: "Kevin Warsh takes oath…",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/pressreleases/other20260522a.htm",
          publishedAt: "2026-05-22",
          verifies: "Dates confirmation Sénat",
        }),
      ],
      impactParts: { macro: 8, monetary: 14, intermarket: 6, geopolitics: 5, persistence: 10 },
    }),
    event({
      id: "evt_2026_05_inflation_energy_context",
      month: 5,
      role: "secondary",
      parentMajorId: MAY_MAJOR,
      verification: "sources_collected",
      title: "Contexte : essence / Iran et dilemme de politique monétaire",
      date: "2026-05-22",
      region: "États-Unis",
      primaryDimension: "macro",
      dimensions: ["macro", "energy", "monetary"],
      assets: ["Gasoline", "PCE", "CPI"],
      summary:
        "Reuters souligne que Warsh hérite d’une inflation poussée par l’énergie liée à la guerre Iran — dilemme croissance / prix.",
      whatHappened: "Cadre macro du serment.",
      sources: [
        source({
          title: "Warsh takes the Fed's helm as inflation climbs…",
          org: "Reuters",
          url: "https://www.reuters.com/business/warsh-takes-over-fed-with-policy-problem-already-view-2026-05-22/",
          publishedAt: "2026-05-22",
          verifies: "Contexte inflation énergie",
        }),
      ],
      impactParts: { macro: 14, monetary: 12, intermarket: 10, geopolitics: 8, persistence: 9 },
    }),
    event({
      id: "evt_2026_05_formal_nomination_march4_ref",
      month: 5,
      role: "secondary",
      parentMajorId: MAY_MAJOR,
      verification: "sources_collected",
      title: "Rappel : nomination formelle Warsh datée du 4 mars (Fed)",
      date: "2026-05-22",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary"],
      assets: ["FF"],
      summary:
        "Le communiqué Fed du 22 mai date la nomination présidentielle au 4 mars 2026 — à distinguer de l’annonce marché fin janvier.",
      whatHappened: "Clarification chronologique institutionnelle.",
      sources: [
        source({
          title: "Kevin Warsh takes oath…",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/pressreleases/other20260522a.htm",
          publishedAt: "2026-05-22",
          verifies: "Nomination 4 mars 2026",
        }),
      ],
      impactParts: { macro: 4, monetary: 10, intermarket: 4, geopolitics: 3, persistence: 8 },
    }),
    event({
      id: "evt_2026_05_market_pricing_transition",
      month: 5,
      role: "secondary",
      parentMajorId: MAY_MAJOR,
      verification: "research_pending",
      title: "Pricing marché de la transition (yields / USD) — données à joindre",
      date: "2026-05-22",
      region: "États-Unis",
      primaryDimension: "debt",
      dimensions: ["debt", "monetary"],
      assets: ["US2Y", "US10Y", "DXY"],
      summary: "Placeholder quantitatif pour variations 21–23 mai.",
      whatHappened: "À documenter.",
      sources: [],
      impactParts: { macro: 6, monetary: 10, intermarket: 10, geopolitics: 2, persistence: 5 },
      missingData: ["Clôtures Treasury / DXY"],
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 5,
      theme: "Transition monétaire américaine",
      majorEventId: MAY_MAJOR,
      closingLine:
        "Mai ancre institutionnellement la Fed Warsh — le marché attend désormais la doctrine en actes (juin).",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_01_warsh_to_may_oath",
      from: "evt_2026_01_warsh_pick_announced",
      to: MAY_MAJOR,
      type: "causality",
      subtype: "trigger",
      label: "Annonce → serment (chaîne institutionnelle)",
      explanation: "Même personnage, étapes distinctes du processus.",
      confidence: 0.9,
      chainId: "chain_monetary",
    })
  );

  // —— JUIN ——
  const JUN_MAJOR = "evt_2026_06_warsh_first_fomc";
  events.push(
    event({
      id: JUN_MAJOR,
      month: 6,
      role: "major",
      verification: "sources_collected",
      title: "Premier FOMC Warsh : hold, statement raccourci, dots hawkish",
      date: "2026-06-17",
      time: "14:00",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "macro", "debt"],
      assets: ["FF", "US2Y", "US10Y", "DXY", "SPX"],
      centralQuestion:
        "Les marchés ont-ils correctement intégré le changement de régime monétaire ?",
      summary:
        "17 juin 2026 : premier FOMC sous Warsh. Hold unanime 3,50–3,75 %. Communiqué drastiquement raccourci (~130 mots), sans forward guidance de cuts. SEP : médiane fin 2026 à 3,8 % (hausse possible) ; Warsh ne soumet pas de dot et annonce des task forces de réforme.",
      whatHappened:
        "Décision hold ; nouveau style de communication ; projections des collègues plus hawkish vs mars ; référence au conflit Moyen-Orient et inflation énergie dans le statement.",
      sources: [
        fed("monetary20260617a.htm", "2026-06-17"),
        source({
          title: "Fed interest rate decision June 2026…",
          org: "CNBC",
          url: "https://www.cnbc.com/2026/06/17/fed-interest-rate-decision-june-2026.html",
          publishedAt: "2026-06-17",
          verifies: "Dots, absence de dot Warsh, longueur statement",
        }),
        source({
          title: "Warsh kicks off Fed chief era…",
          org: "Reuters",
          url: "https://www.reuters.com/business/warsh-led-fed-expected-hold-interest-rates-steady-2026-06-17/",
          publishedAt: "2026-06-17",
          verifies: "Revue communication / forward guidance",
        }),
      ],
      impactParts: { macro: 16, monetary: 20, intermarket: 16, geopolitics: 6, persistence: 13 },
      marketExpectations: {
        consensus: "Hold largement attendu",
        actual: "Hold 3,50–3,75 % ; 12–0",
        surprise: "Style statement + skew haussier des dots + pas de dot Warsh",
      },
    }),
    event({
      id: "evt_2026_06_sep_hike_bias",
      month: 6,
      role: "secondary",
      parentMajorId: JUN_MAJOR,
      verification: "sources_collected",
      title: "SEP juin : médiane 2026 à 3,8 % — skew vers hike",
      date: "2026-06-17",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "debt"],
      assets: ["FF", "US2Y"],
      summary:
        "CNBC : médiane fin 2026 3,8 % vs 3,4 % en mars ; 9 participants voient ≥1 hausse, 8 inchangé, 1 cut (sur 18 réponses).",
      whatHappened: "Basculement des projections vs mars.",
      sources: [
        source({
          title: "Fed interest rate decision June 2026…",
          org: "CNBC",
          url: "https://www.cnbc.com/2026/06/17/fed-interest-rate-decision-june-2026.html",
          publishedAt: "2026-06-17",
          verifies: "Distribution des dots",
        }),
      ],
      impactParts: { macro: 12, monetary: 16, intermarket: 12, geopolitics: 3, persistence: 10 },
    }),
    event({
      id: "evt_2026_06_forward_guidance_retreat",
      month: 6,
      role: "secondary",
      parentMajorId: JUN_MAJOR,
      verification: "sources_collected",
      title: "Recul de la forward guidance dans le communiqué",
      date: "2026-06-17",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary"],
      assets: ["FF"],
      summary:
        "Warsh : forward guidance « not well suited » ; statement factuel court. Changement de régime de communication.",
      whatHappened: "Doctrine de communication dès le premier meeting.",
      sources: [
        source({
          title: "Warsh kicks off Fed chief era…",
          org: "Reuters",
          url: "https://www.reuters.com/business/warsh-led-fed-expected-hold-interest-rates-steady-2026-06-17/",
          publishedAt: "2026-06-17",
          verifies: "Citations Warsh forward guidance",
        }),
      ],
      impactParts: { macro: 8, monetary: 14, intermarket: 10, geopolitics: 2, persistence: 12 },
    }),
    event({
      id: "evt_2026_06_mideast_in_statement",
      month: 6,
      role: "secondary",
      parentMajorId: JUN_MAJOR,
      verification: "sources_collected",
      title: "Le conflit Moyen-Orient entre dans le statement FOMC",
      date: "2026-06-17",
      region: "États-Unis",
      primaryDimension: "geopolitics",
      dimensions: ["geopolitics", "monetary", "energy"],
      assets: ["Brent", "FF"],
      summary:
        "Le communiqué lie l’incertitude élevée en partie au conflit Moyen-Orient et cite l’énergie dans l’inflation.",
      whatHappened: "Pont explicite géopolitique → monétaire dans le texte officiel.",
      sources: [fed("monetary20260617a.htm", "2026-06-17")],
      impactParts: { macro: 12, monetary: 12, intermarket: 10, geopolitics: 12, persistence: 9 },
    }),
    event({
      id: "evt_2026_06_spacex_ipo_watch",
      month: 6,
      role: "secondary",
      parentMajorId: JUN_MAJOR,
      verification: "research_pending",
      title: "IPO SpaceX — piste éditoriale (à confirmer)",
      date: "2026-06-20",
      region: "États-Unis",
      primaryDimension: "tech",
      dimensions: ["tech", "liquidity"],
      assets: ["IPO", "NDX"],
      summary:
        "Mentionnée dans le brief Torinvest. Non validée dans ce lot — research_pending, ne pas publier comme fait.",
      whatHappened: "Vérification SEC / prospectus requise.",
      sources: [],
      impactParts: { macro: 4, monetary: 2, intermarket: 6, geopolitics: 1, persistence: 3 },
      openQuestions: ["IPO SpaceX réalisée en 2026 ? Date / taille ?"],
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 6,
      theme: "Transformation du régime monétaire",
      majorEventId: JUN_MAJOR,
      closingLine:
        "Juin marque moins un changement de taux qu’un changement de langage — et un skew hawkish des projections.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_05_to_06_doctrine",
      from: MAY_MAJOR,
      to: JUN_MAJOR,
      type: "causality",
      subtype: "monetary_reaction",
      label: "Serment → première doctrine FOMC",
      confidence: 0.85,
      chainId: "chain_monetary",
    }),
    relation({
      id: "rel_2026_03_energy_to_06_statement",
      from: MAR_MAJOR,
      to: "evt_2026_06_mideast_in_statement",
      type: "correlation",
      subtype: "transmission",
      label: "Choc énergie → vocabulaire FOMC",
      confidence: 0.65,
      chainId: "chain_energy_shock",
    })
  );

  // —— JUILLET / AOÛT / SEPTEMBRE (compacts) ——
  const JUL_MAJOR = "evt_2026_07_fomc_hold_midyear";
  events.push(
    event({
      id: JUL_MAJOR,
      month: 7,
      role: "major",
      verification: "sources_collected",
      title: "FOMC juillet : hold 3,50–3,75 % (dissidence hawkish)",
      date: "2026-07-29",
      region: "États-Unis",
      primaryDimension: "debt",
      dimensions: ["debt", "monetary", "tech"],
      assets: ["US10Y", "US30Y", "NDX", "FF"],
      centralQuestion:
        "Comment la remontée du coût du capital influence-t-elle les actifs de croissance ?",
      summary:
        "Le 29 juillet 2026, le FOMC maintient 3½–3¾ %. Au moins un membre préférait déjà +25 pb (communiqué Fed). Le marché se situe entre hold prolongé et premier hike — thème coût du capital / growth.",
      whatHappened:
        "Communiqué Fed : maintain 3-1/2 to 3-3/4 percent ; dissidence en faveur d’une hausse de 25 pb.",
      sources: [
        fed("monetary20260729a.htm", "2026-07-29"),
      ],
      impactParts: { macro: 12, monetary: 16, intermarket: 12, geopolitics: 3, persistence: 9 },
      marketExpectations: {
        previous: "3,50–3,75 %",
        actual: "Hold 3,50–3,75 % ; dissidence hike",
      },
    }),
    event({
      id: "evt_2026_07_hawkish_dissent",
      month: 7,
      role: "secondary",
      parentMajorId: JUL_MAJOR,
      verification: "sources_collected",
      title: "Dissidence FOMC juillet : préférence pour +25 pb",
      date: "2026-07-29",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "debt"],
      assets: ["FF", "US2Y"],
      summary:
        "Le communiqué indique qu’un votant préférait relever de 25 pb — signal interne avant le hike de septembre.",
      whatHappened: "Vote contre le hold en faveur d’un resserrement immédiat.",
      sources: [fed("monetary20260729a.htm", "2026-07-29")],
      impactParts: { macro: 8, monetary: 14, intermarket: 8, geopolitics: 1, persistence: 8 },
    }),
    event({
      id: "evt_2026_07_yield_curve_watch",
      month: 7,
      role: "secondary",
      parentMajorId: JUL_MAJOR,
      verification: "research_pending",
      title: "Veille rendements 2s/10s/30s — données FRED à joindre",
      date: "2026-07-15",
      region: "États-Unis",
      primaryDimension: "debt",
      dimensions: ["debt"],
      assets: ["US2Y", "US10Y", "US30Y"],
      summary: "Placeholder quantitatif juillet.",
      whatHappened: "À compléter.",
      sources: [
        source({
          title: "Market Yield… 10-Year (DGS10)",
          org: "FRED",
          url: "https://fred.stlouisfed.org/series/DGS10",
          verifies: "Série à extraire",
        }),
      ],
      impactParts: { macro: 8, monetary: 10, intermarket: 12, geopolitics: 2, persistence: 6 },
      missingData: ["Snapshots juillet"],
    }),
    event({
      id: "evt_2026_07_tech_valuation_pressure",
      month: 7,
      role: "secondary",
      parentMajorId: JUL_MAJOR,
      verification: "research_pending",
      title: "Pression sur valorisations tech / duration — à documenter",
      date: "2026-07-20",
      region: "États-Unis",
      primaryDimension: "tech",
      dimensions: ["tech", "debt"],
      assets: ["NDX", "SOX"],
      summary: "Piste éditoriale : coût du capital vs growth — sources séances à collecter.",
      whatHappened: "Research pending.",
      sources: [],
      impactParts: { macro: 8, monetary: 8, intermarket: 12, geopolitics: 1, persistence: 6 },
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 7,
      theme: "Pression obligataire et fragilisation des valorisations",
      majorEventId: JUL_MAJOR,
      closingLine: "Juillet place le coût du capital au centre du débat actions/obligations.",
    })
  );

  const AUG_MAJOR = "evt_2026_08_jackson_hole_warsh";
  events.push(
    event({
      id: AUG_MAJOR,
      month: 8,
      role: "major",
      verification: "sources_collected",
      title: "Jackson Hole 2026 : Warsh — « In Our Time »",
      date: "2026-08-28",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "macro"],
      assets: ["FF", "US2Y", "US10Y", "DXY", "XAUUSD"],
      centralQuestion:
        "Comment la communication des banques centrales prépare-t-elle les marchés ?",
      summary:
        "Le 28 août 2026, Warsh livre le keynote de Jackson Hole. Il critique la forward guidance routinière, réaffirme la cible PCE 2 % comme fixe, insiste sur le rôle de la monnaie et sur la nécessité d’agir si l’inflation reste au-dessus de la cible. Texte officiel Fed + couverture Reuters.",
      whatHappened:
        "Discours « In Our Time » — principes de décision, limites de la guidance, dual mandate, outils non conventionnels à usage rare.",
      sources: [
        source({
          title: "Keynote remarks by Chairman Warsh… Jackson Hole",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/speech/warsh20260828a.htm",
          publishedAt: "2026-08-28",
          eventDate: "2026-08-28",
          verifies: "Texte intégral du discours",
        }),
        source({
          title: "Warsh tells Jackson Hole that Fed has 'work to do'…",
          org: "Reuters",
          url: "https://www.reuters.com/world/live-fed-chair-warsh-delivers-debut-jackson-hole-speech-inflation-fears-rise-2026-08-28/",
          publishedAt: "2026-08-28",
          verifies: "Lecture marché / inflation",
        }),
      ],
      impactParts: { macro: 14, monetary: 18, intermarket: 12, geopolitics: 3, persistence: 12 },
      pedagogy: {
        question: "Pourquoi limiter la forward guidance ?",
        answer:
          "Parce qu’elle peut fausser les signaux de marché et lier les mains des décideurs quand les données changent — Warsh le dit explicitement.",
        distinctions: ["Transparence vs sur-engagement", "Règle vs discrétion"],
      },
    }),
    event({
      id: "evt_2026_08_price_stability_fixed_target",
      month: 8,
      role: "secondary",
      parentMajorId: AUG_MAJOR,
      verification: "sources_collected",
      title: "Réaffirmation : cible PCE 2 % « firme et fixe »",
      date: "2026-08-28",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "macro"],
      assets: ["PCE", "FF"],
      summary:
        "Dans le discours JH, Warsh insiste : 2 % PCE n’est pas auto-exécutant ; la Fed doit délivrer la stabilité des prix.",
      whatHappened: "Point doctrinal clé du keynote.",
      sources: [
        source({
          title: "Keynote remarks by Chairman Warsh…",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/speech/warsh20260828a.htm",
          publishedAt: "2026-08-28",
          verifies: "Cible 2 % fixe",
        }),
      ],
      impactParts: { macro: 12, monetary: 16, intermarket: 8, geopolitics: 2, persistence: 12 },
    }),
    event({
      id: "evt_2026_08_crypto_etf_watch",
      month: 8,
      role: "secondary",
      parentMajorId: AUG_MAJOR,
      verification: "research_pending",
      title: "Bitcoin / flux ETF — veille août (données à joindre)",
      date: "2026-08-15",
      region: "Global",
      primaryDimension: "crypto",
      dimensions: ["crypto", "liquidity"],
      assets: ["BTC", "ETH", "IBIT"],
      summary: "Placeholder SoSoValue / émetteurs ETF — ne pas inventer de flux.",
      whatHappened: "Research pending.",
      sources: [],
      impactParts: { macro: 4, monetary: 4, intermarket: 8, geopolitics: 1, persistence: 4 },
      missingData: ["Flux ETF BTC août 2026"],
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 8,
      theme: "Réévaluation des anticipations",
      majorEventId: AUG_MAJOR,
      closingLine:
        "Jackson Hole 2026 ancre une Fed moins guidée par la rhétorique de chemin, plus par la cible d’inflation.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_06_to_08_comms",
      from: JUN_MAJOR,
      to: AUG_MAJOR,
      type: "causality",
      subtype: "amplification",
      label: "Doctrine juin → manifeste Jackson Hole",
      confidence: 0.8,
      chainId: "chain_monetary",
    })
  );

  const SEP_MAJOR = "evt_2026_09_fomc_hike";
  events.push(
    event({
      id: SEP_MAJOR,
      month: 9,
      role: "major",
      verification: "sources_collected",
      title: "FOMC septembre : +25 pb à 3,75–4,00 %",
      date: "2026-09-16",
      time: "14:00",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "debt", "liquidity"],
      assets: ["FF", "US2Y", "US10Y", "DXY", "XAUUSD", "BTC"],
      centralQuestion:
        "Quelles classes d’actifs deviennent vulnérables quand les conditions se resserrent ?",
      summary:
        "Le 16 septembre 2026, le FOMC relève de 25 pb la fourchette à 3¾–4 % (vote 12–0 d’après le communiqué). Première hausse de l’ère Warsh après des mois de hold — bascule de régime de taux.",
      whatHappened: "Hausse 25 pb unanime selon statement Fed.",
      sources: [fed("monetary20260916a.htm", "2026-09-16")],
      impactParts: { macro: 16, monetary: 20, intermarket: 16, geopolitics: 4, persistence: 12 },
      marketExpectations: {
        previous: "3,50–3,75 %",
        actual: "3,75–4,00 % (+25 pb)",
      },
    }),
    event({
      id: "evt_2026_09_financial_conditions",
      month: 9,
      role: "secondary",
      parentMajorId: SEP_MAJOR,
      verification: "research_pending",
      title: "Conditions financières post-hike — à quantifier",
      date: "2026-09-16",
      region: "États-Unis",
      primaryDimension: "liquidity",
      dimensions: ["liquidity", "debt"],
      assets: ["NFCI", "MOVE", "VIX"],
      summary: "Placeholder NFCI / MOVE.",
      whatHappened: "À documenter.",
      sources: [
        source({
          title: "Chicago Fed National Financial Conditions Index (NFCI)",
          org: "FRED",
          url: "https://fred.stlouisfed.org/series/NFCI",
          verifies: "Série à extraire",
        }),
      ],
      impactParts: { macro: 8, monetary: 10, intermarket: 12, geopolitics: 2, persistence: 7 },
      missingData: ["NFCI septembre"],
    }),
    event({
      id: "evt_2026_09_gold_real_rates_channel",
      month: 9,
      role: "secondary",
      parentMajorId: SEP_MAJOR,
      verification: "research_pending",
      title: "Or et taux réels après le hike — à mesurer",
      date: "2026-09-16",
      region: "Global",
      primaryDimension: "macro",
      dimensions: ["macro", "debt"],
      assets: ["XAUUSD", "DFII10"],
      summary: "Chaîne pédagogique or–taux réels post-resserrement.",
      whatHappened: "Données à joindre.",
      sources: [],
      impactParts: { macro: 8, monetary: 10, intermarket: 12, geopolitics: 2, persistence: 6 },
      missingData: ["XAUUSD / DFII10 15–17 sept."],
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 9,
      theme: "Changement de régime monétaire (hausse des taux)",
      majorEventId: SEP_MAJOR,
      closingLine:
        "Septembre convertit le skew hawkish des dots de juin en acte : +25 pb.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_06_dots_to_09_hike",
      from: "evt_2026_06_sep_hike_bias",
      to: SEP_MAJOR,
      type: "hypothesis",
      subtype: "anticipation_change",
      label: "Dots juin → hike septembre",
      explanation: "Cohérence de trajectoire — pas preuve de causalité mécanique.",
      confidence: 0.6,
      chainId: "chain_monetary",
    })
  );

  // —— OCTOBRE ——
  const OCT_MAJOR = "evt_2026_10_btc_etf_liquidations";
  events.push(
    event({
      id: OCT_MAJOR,
      month: 10,
      role: "major",
      verification: "sources_collected",
      title: "Bitcoin sous 80k : sorties ETF et liquidations de levier",
      date: "2026-10-23",
      region: "Global",
      primaryDimension: "crypto",
      dimensions: ["crypto", "liquidity", "tech"],
      assets: ["BTC", "ETH", "IBIT", "FBTC"],
      centralQuestion:
        "Comment une crise de confiance / flux peut-elle provoquer un désendettement plus large ?",
      summary:
        "Mi/fin octobre 2026, le Bitcoin casse sous ~80 000 $ alors que les ETF spot US enregistrent des sorties massives (ordre ~635 M$ le 22 oct. selon presse) et que les liquidations de futures dépassent ~800 M$ sur 24h. Levier long + liquidité week-end amplifient la baisse. Pas de validation ici d’un « hack Binance » sans source primaire.",
      whatHappened:
        "Enchaînement flux ETF négatifs → pression spot → cascade de liquidations longs (CoinGlass-linked estimates via presse). BTC testé ~79k.",
      sources: [
        source({
          title: "Bitcoin Price Today Falls Below $80,000 as ETF Outflows and Liquidations Deepen the Sell-Off",
          org: "Markets.com",
          url: "https://www.markets.com/news/bitcoin-price-today-october-26",
          publishedAt: "2026-10-25",
          eventDate: "2026-10-22",
          verifies: "Sorties ETF ~635 M$ / 138 M$ ; liquidations ~820–837 M$",
        }),
        source({
          title: "Bitcoin Price Sinks to $79,146 as Liquidations Rock Weekend Trading",
          org: "Bitcoin.com News",
          url: "https://news.bitcoin.com/market-updates/bitcoin-price-sinks-to-79146-as-liquidations-rock-weekend-trading/",
          publishedAt: "2026-10-24",
          eventDate: "2026-10-24",
          verifies: "BTC ~79 146 $ ; liquidations >810 M$",
        }),
      ],
      impactParts: { macro: 10, monetary: 8, intermarket: 18, geopolitics: 2, persistence: 8 },
      pedagogy: {
        question: "Flux ETF vs liquidations : quel moteur domine ?",
        answer:
          "Les sorties ETF retirent une demande marginale structurelle ; les liquidations transforment une baisse en cascade forcée. Les deux se renforcent sans être la même chose.",
        distinctions: ["Flux spot institutionnels vs levier dérivés", "Corrélation vs causalité"],
      },
      openQuestions: ["Chiffres Farside / émetteurs officiels jour par jour", "Hack Binance : non confirmé"],
    }),
    event({
      id: "evt_2026_10_fomc_hold_after_hike",
      month: 10,
      role: "secondary",
      parentMajorId: OCT_MAJOR,
      verification: "sources_collected",
      title: "FOMC octobre : hold à 3,75–4,00 % (dissidence hike)",
      date: "2026-10-28",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "crypto"],
      assets: ["FF", "BTC"],
      summary:
        "Après le hike de septembre, le FOMC maintient 3¾–4 %. Dissidence en faveur d’une nouvelle hausse de 25 pb.",
      whatHappened: "Communiqué Fed 28 octobre 2026.",
      sources: [fed("monetary20261028a.htm", "2026-10-28")],
      impactParts: { macro: 10, monetary: 14, intermarket: 10, geopolitics: 2, persistence: 8 },
    }),
    event({
      id: "evt_2026_10_etf_outflow_spike",
      month: 10,
      role: "secondary",
      parentMajorId: OCT_MAJOR,
      verification: "sources_collected",
      title: "Pic de sorties ETF Bitcoin spot US (~635 M$ le 22 oct.)",
      date: "2026-10-22",
      region: "États-Unis",
      primaryDimension: "crypto",
      dimensions: ["crypto", "liquidity"],
      assets: ["IBIT", "FBTC", "BTC"],
      summary:
        "Presse : plus grosse sortie journalière depuis juin (~635 M$), puis ~138 M$ le 23 — retournement après inflows >500 M$ plus tôt dans le mois.",
      whatHappened: "Instabilité des flux institutionnels ETF.",
      sources: [
        source({
          title: "Bitcoin Price Today Falls Below $80,000…",
          org: "Markets.com",
          url: "https://www.markets.com/news/bitcoin-price-today-october-26",
          publishedAt: "2026-10-25",
          verifies: "Table des flux 19–23 oct.",
        }),
      ],
      impactParts: { macro: 6, monetary: 4, intermarket: 14, geopolitics: 1, persistence: 6 },
      missingData: ["Tables Farside Investors officielles"],
    }),
    event({
      id: "evt_2026_10_binance_cyber_watch",
      month: 10,
      role: "secondary",
      parentMajorId: OCT_MAJOR,
      verification: "research_pending",
      title: "Piratage Binance / cyber — NON CONFIRMÉ (brief)",
      date: "2026-10-15",
      region: "Global",
      primaryDimension: "crypto",
      dimensions: ["crypto"],
      assets: ["BTC", "BNB"],
      summary:
        "Piste du brief Torinvest. Aucune source primaire indépendante validée dans ce lot. Ne pas publier comme fait.",
      whatHappened: "Recherche en cours.",
      sources: [],
      impactParts: { macro: 3, monetary: 1, intermarket: 6, geopolitics: 2, persistence: 3 },
      openQuestions: ["Incident Binance oct. 2026 documenté ?"],
    }),
    event({
      id: "evt_2026_10_ai_valuation_watch",
      month: 10,
      role: "secondary",
      parentMajorId: OCT_MAJOR,
      verification: "research_pending",
      title: "Valorisations IA / infra — veille octobre",
      date: "2026-10-20",
      region: "États-Unis",
      primaryDimension: "tech",
      dimensions: ["tech", "liquidity"],
      assets: ["NVDA", "SOX", "NDX"],
      summary: "À documenter avec earnings / capex reports.",
      whatHappened: "Research pending.",
      sources: [],
      impactParts: { macro: 8, monetary: 6, intermarket: 10, geopolitics: 1, persistence: 7 },
    })
  );
  relations.push(
    relation({
      id: "rel_2026_09_to_10_crypto",
      from: SEP_MAJOR,
      to: OCT_MAJOR,
      type: "hypothesis",
      subtype: "transmission",
      label: "Resserrement monétaire → pression risk assets / crypto",
      confidence: 0.45,
      chainId: "chain_liquidity",
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 10,
      theme: "Fragilisation de la confiance financière",
      majorEventId: OCT_MAJOR,
      closingLine:
        "Octobre reste partiellement en chantier éditorial : ancrage FOMC OK, crypto/cyber non validés.",
    })
  );

  // —— NOVEMBRE ——
  const NOV_MAJOR = "evt_2026_11_midterms";
  events.push(
    event({
      id: NOV_MAJOR,
      month: 11,
      role: "major",
      verification: "sources_collected",
      title: "Midterms US : vague démocrate, gridlock et rallye",
      date: "2026-11-04",
      region: "États-Unis",
      primaryDimension: "geopolitics",
      dimensions: ["geopolitics", "tech", "macro"],
      assets: ["SPX", "DJI", "NDX", "DXY", "US10Y", "SOX", "WTI"],
      centralQuestion:
        "Correction de valorisations, crise de liquidité, ou changement politique de régime ?",
      summary:
        "Début novembre 2026, les démocrates remportent des majorités au Congrès. Marchés : S&P +1,6 %, Dow +3 %, Nasdaq +1,4 % (AP). Dollar en baisse, yields assouplis, pétrole en baisse sur espoir de frein à la guerre Iran ; semis sous pression (régulation IA / data centers).",
      whatHappened:
        "Lecture marché du gridlock : moins de chocs politiques unilatéraux, plus de scrutins IA/fiscalité. Deadline funding citée au 11 décembre par Reuters/Investing.",
      sources: [
        source({
          title: "US stocks rally but Tesla’s falls after Democrats win big in midterms",
          org: "AP News",
          url: "https://apnews.com/article/stock-markets-ai-earnings-oil-4d12764c0b3ce38ffde3077712811182",
          publishedAt: "2026-11-04",
          verifies: "Performances indices post-midterms",
        }),
        source({
          title: "US Midterms: How Markets Are Reacting…",
          org: "Morningstar",
          url: "https://www.morningstar.com/markets/us-midterms-how-markets-are-reacting-democrat-victory",
          publishedAt: "2026-11-04",
          verifies: "Dollar, yields ~4,9 %, semis, pétrole",
        }),
        source({
          title: "Markets cheer Democratic win…",
          org: "Reuters via Investing.com",
          url: "https://www.investing.com/news/economy-news/democrat-sweep-adds-new-twist-to-markets-iran-ai-and-debt-worries-4998678",
          publishedAt: "2026-11-04",
          verifies: "Gridlock narrative ; deadline funding 11 déc.",
        }),
      ],
      impactParts: { macro: 16, monetary: 10, intermarket: 18, geopolitics: 14, persistence: 12 },
    }),
    event({
      id: "evt_2026_11_ai_regulation_rotation",
      month: 11,
      role: "secondary",
      parentMajorId: NOV_MAJOR,
      verification: "sources_collected",
      title: "Rotation IA : hyperscalers vs data centers / semis",
      date: "2026-11-04",
      region: "États-Unis",
      primaryDimension: "tech",
      dimensions: ["tech", "geopolitics"],
      assets: ["AMZN", "META", "GOOGL", "SOX", "IREN"],
      summary:
        "Reuters : hyperscalers en hausse, opérateurs data centers et PHLX Semi −3,6 % — lecture d’un rythme de capex plus « rationnel » sous scrutins démocrates.",
      whatHappened: "Rotation intra-thème IA le jour après midterms.",
      sources: [
        source({
          title: "Markets cheer Democratic win…",
          org: "Reuters via Investing.com",
          url: "https://www.investing.com/news/economy-news/democrat-sweep-adds-new-twist-to-markets-iran-ai-and-debt-worries-4998678",
          publishedAt: "2026-11-04",
          verifies: "SOX −3,6 % ; split hyperscalers/data centers",
        }),
      ],
      impactParts: { macro: 10, monetary: 6, intermarket: 14, geopolitics: 8, persistence: 9 },
    }),
    event({
      id: "evt_2026_11_oil_iran_politics",
      month: 11,
      role: "secondary",
      parentMajorId: NOV_MAJOR,
      verification: "sources_collected",
      title: "Pétrole : lecture politique d’une fin de guerre plus probable",
      date: "2026-11-04",
      region: "Global",
      primaryDimension: "energy",
      dimensions: ["energy", "geopolitics"],
      assets: ["WTI", "Brent"],
      summary:
        "Morningstar/Reuters : pétrole et défense sous pression ; narratif que le conflit Iran devient politiquement plus coûteux.",
      whatHappened: "Canal politique → prime de risque énergie.",
      sources: [
        source({
          title: "US Midterms: How Markets Are Reacting…",
          org: "Morningstar",
          url: "https://www.morningstar.com/markets/us-midterms-how-markets-are-reacting-democrat-victory",
          publishedAt: "2026-11-04",
          verifies: "Pétrole/défense en baisse",
        }),
      ],
      impactParts: { macro: 10, monetary: 6, intermarket: 12, geopolitics: 12, persistence: 8 },
    }),
    event({
      id: "evt_2026_11_funding_deadline",
      month: 11,
      role: "secondary",
      parentMajorId: NOV_MAJOR,
      verification: "sources_collected",
      title: "Deadline funding fédéral citée au 11 décembre",
      date: "2026-11-04",
      region: "États-Unis",
      primaryDimension: "debt",
      dimensions: ["debt", "geopolitics"],
      assets: ["US10Y"],
      summary:
        "Investing/Reuters : débat budgétaire FY2027 reporté post-midterms, deadline d’accord de funding au 11 décembre — date cut-off Chronos.",
      whatHappened: "Risque shutdown / brinkmanship reporté à décembre.",
      sources: [
        source({
          title: "Markets cheer Democratic win…",
          org: "Reuters via Investing.com",
          url: "https://www.investing.com/news/economy-news/democrat-sweep-adds-new-twist-to-markets-iran-ai-and-debt-worries-4998678",
          publishedAt: "2026-11-04",
          verifies: "Deadline 11 décembre",
        }),
      ],
      impactParts: { macro: 10, monetary: 6, intermarket: 8, geopolitics: 8, persistence: 7 },
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 11,
      theme: "Purge politique / rotations tech",
      majorEventId: NOV_MAJOR,
      closingLine:
        "Novembre montre que le « gridlock » peut être risk-on — tout en fragilisant le récit IA sans frein.",
    })
  );

  // —— DÉCEMBRE (jusqu’au 11) ——
  const DEC_MAJOR = "evt_2026_12_fomc_hike";
  events.push(
    event({
      id: DEC_MAJOR,
      month: 12,
      role: "major",
      verification: "sources_collected",
      title: "FOMC décembre : +25 pb à 4,00–4,25 % ; dots 2027 haussiers",
      date: "2026-12-09",
      time: "14:00",
      region: "États-Unis",
      primaryDimension: "macro",
      dimensions: ["macro", "monetary", "debt"],
      assets: ["FF", "US2Y", "US10Y", "DXY", "SPX", "XAUUSD", "BTC"],
      centralQuestion:
        "Les banques centrales risquent-elles de rester restrictives alors que l’économie change de régime ?",
      summary:
        "Le 9 décembre 2026 (avant cut-off Chronos du 11), le FOMC relève de 25 pb à 4–4¼ % (12–0). Activité forte, inflation encore élevée. Warsh : PCE ~3,8 %, core ~3,3 %. Médiane des dots : fed funds ~4,6 % fin 2027. Warsh ne soumet toujours pas de dot.",
      whatHappened:
        "Hausse unanime ; SEP publiée ; conf de presse Warsh insiste sur price stability et qualité des données.",
      sources: [
        fed("monetary20261209a.htm", "2026-12-09"),
        source({
          title: "Transcript of Chairman Warsh’s Press Conference — December 9, 2026",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/mediacenter/files/FOMCpresconf20261209.pdf",
          publishedAt: "2026-12-09",
          eventDate: "2026-12-09",
          verifies: "PCE/core, dots 2027, pas de dot Warsh",
        }),
        source({
          title: "Fed raises rates, sees more hikes coming…",
          org: "Reuters via Investing.com",
          url: "https://www.investing.com/news/economy-news/fed-raises-rates-by-quarter-percentage-point-sees-multiple-hikes-in-2027-5077188",
          publishedAt: "2026-12-09",
          verifies: "Skew hikes 2027",
        }),
      ],
      impactParts: { macro: 18, monetary: 20, intermarket: 16, geopolitics: 5, persistence: 13 },
      marketExpectations: {
        previous: "3,75–4,00 % (post-sept)",
        actual: "4,00–4,25 %",
        anticipationsAfter: "Médiane dots ~4,6 % fin 2027 (participants hors Warsh)",
      },
      pedagogy: {
        question: "Hausse des taux avec croissance forte : erreur ou normalisation ?",
        answer:
          "Warsh cadre l’action comme nécessaire tant que l’inflation reste trop haute malgré une activité robuste — le risque est de juger trop tôt le « pivot » alors que les prix n’ont pas convergé.",
        distinctions: [
          "Croissance vs inflation",
          "Restrictif vs neutre",
          "Données retardées vs décisions temps réel",
        ],
      },
    }),
    event({
      id: "evt_2026_12_nfp_context",
      month: 12,
      role: "secondary",
      parentMajorId: DEC_MAJOR,
      verification: "sources_collected",
      title: "Emploi : Warsh cite un chômage ~4 % et des gains modestes",
      date: "2026-12-05",
      region: "États-Unis",
      primaryDimension: "macro",
      dimensions: ["macro", "monetary"],
      assets: ["NFP", "UNRATE"],
      summary:
        "Dans la conf du 9 déc., Warsh évoque le rapport d’emploi de la semaine précédente : chômage autour de 4 %, gains mensuels plus bas historiquement mais cohérents avec une croissance modeste de la population active. Chiffres BLS exacts à attacher.",
      whatHappened: "Cadre emploi selon transcript Warsh.",
      sources: [
        source({
          title: "Transcript… December 9, 2026",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/mediacenter/files/FOMCpresconf20261209.pdf",
          publishedAt: "2026-12-09",
          verifies: "Lecture emploi par Warsh",
        }),
        source({
          title: "Bureau of Labor Statistics",
          org: "BLS",
          url: "https://www.bls.gov/",
          verifies: "Source primaire à croiser pour NFP déc./nov.",
        }),
      ],
      impactParts: { macro: 14, monetary: 10, intermarket: 8, geopolitics: 1, persistence: 6 },
      missingData: ["Tableau BLS exact du rapport cité"],
    }),
    event({
      id: "evt_2026_12_pce_inflation_print",
      month: 12,
      role: "secondary",
      parentMajorId: DEC_MAJOR,
      verification: "sources_collected",
      title: "Inflation PCE ~3,8 % / core ~3,3 % (cité par Warsh)",
      date: "2026-12-09",
      region: "États-Unis",
      primaryDimension: "macro",
      dimensions: ["macro", "monetary"],
      assets: ["PCE", "PCEPILFE"],
      summary:
        "Warsh : variation 12 mois PCE 3,8 %, core 3,3 % ; 52 % des composantes >3 %. Justification du hike.",
      whatHappened: "Chiffres cités en conf de presse — croiser BEA.",
      sources: [
        source({
          title: "Transcript… December 9, 2026",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/mediacenter/files/FOMCpresconf20261209.pdf",
          publishedAt: "2026-12-09",
          verifies: "PCE/core cités",
        }),
        source({
          title: "Bureau of Economic Analysis",
          org: "BEA",
          url: "https://www.bea.gov/",
          verifies: "Source primaire PCE",
        }),
      ],
      impactParts: { macro: 16, monetary: 14, intermarket: 10, geopolitics: 2, persistence: 8 },
    }),
    event({
      id: "evt_2026_12_funding_cutoff",
      month: 12,
      role: "secondary",
      parentMajorId: DEC_MAJOR,
      verification: "sources_collected",
      title: "Cut-off Chronos 11 déc. : deadline funding & rétrospective",
      date: "2026-12-11",
      region: "États-Unis",
      primaryDimension: "debt",
      dimensions: ["debt", "geopolitics"],
      assets: ["US10Y"],
      summary:
        "Date d’arrêt éditoriale Chronos. Coincide avec la deadline de funding évoquée post-midterms. Aucun événement postérieur au 11 déc. ne doit être intégré comme réalisé.",
      whatHappened: "Borne méthodologique + risque budgétaire.",
      sources: [
        source({
          title: "Markets cheer Democratic win…",
          org: "Reuters via Investing.com",
          url: "https://www.investing.com/news/economy-news/democrat-sweep-adds-new-twist-to-markets-iran-ai-and-debt-worries-4998678",
          publishedAt: "2026-11-04",
          verifies: "Deadline funding 11 déc.",
        }),
      ],
      impactParts: { macro: 8, monetary: 4, intermarket: 6, geopolitics: 6, persistence: 5 },
    })
  );
  syntheses.push(
    monthSynthesis({
      month: 12,
      theme: "Risque d’erreur monétaire et perspectives 2027",
      majorEventId: DEC_MAJOR,
      closingLine:
        "Au 11 décembre, 2026 se termine sur une Fed qui resserre encore — l’histoire 2027 commence avec des dots à 4,6 %.",
    })
  );
  relations.push(
    relation({
      id: "rel_2026_09_to_12_hike_path",
      from: SEP_MAJOR,
      to: DEC_MAJOR,
      type: "causality",
      subtype: "amplification",
      label: "Cycle de hausses Warsh : sept → déc",
      confidence: 0.75,
      chainId: "chain_monetary",
    }),
    relation({
      id: "rel_2026_02_to_12_geo_macro",
      from: FEB_MAJOR,
      to: DEC_MAJOR,
      type: "hypothesis",
      subtype: "transmission",
      label: "Géo énergie 2026 → inflation → resserrement",
      explanation: "Chaîne pédagogique annuelle A+B.",
      confidence: 0.55,
      chainId: "chain_energy_shock",
    })
  );

  return { events, relations, syntheses };
}

module.exports = { build };
