/**
 * CHRONOS 2026 — Janvier
 * Thème : euphorie métaux précieux + anticipations monétaires / nomination Warsh
 */
"use strict";

const { event, relation, monthSynthesis, source } = require("../helpers");

const MAJOR = "evt_2026_01_metals_crash_warsh";

function build() {
  const events = [
    event({
      id: MAJOR,
      month: 1,
      role: "major",
      status: "draft",
      verification: "sources_collected",
      title: "Krach des métaux précieux après l’annonce Warsh à la Fed",
      subtitle: "Liquidation forcée or / argent après records de janvier",
      date: "2026-01-30",
      time: "16:00",
      region: "Global / États-Unis",
      primaryDimension: "liquidity",
      dimensions: ["liquidity", "monetary", "macro"],
      assets: ["XAUUSD", "XAGUSD", "DXY", "US10Y", "GLD", "SLV"],
      centralQuestion:
        "Comment le positionnement spéculatif et les anticipations monétaires ont-ils influencé les métaux précieux ?",
      summary:
        "Fin janvier 2026, l’or et l’argent chutent violemment après des records, alors que Donald Trump désigne Kevin Warsh pour diriger la Réserve fédérale. Le dollar se raffermit, les anticipations de baisses de taux agressives s’effritent, et un positionnement très levier se liquide via appels de marge. L’épisode illustre qu’un actif « refuge » peut devenir pro-cyclique quand le crowding domine.",
      historicalContext:
        "L’or et l’argent avaient déjà fortement monté en 2025. En janvier 2026, le rallye s’accélère : gains mensuels extrêmes, liquidité plus mince, spéculation accrue sur l’argent. Les marchés monétaires intégraient encore un scénario de détente monétaire américaine, tandis que des inquiétudes sur l’indépendance de la Fed soutenaient la demande d’or.",
      whatHappened:
        "Le 30 janvier 2026, les métaux précieux basculent après l’annonce selon laquelle Kevin Warsh a été choisi pour succéder à Jerome Powell. Selon Reuters et CNBC, l’or spot perd de l’ordre de 9 % (vers ~4 895 $/oz) et l’argent s’effondre d’environ 26–31 % sur la séance (futures ~78,53 $). Le DXY remonte. Des analystes décrivent une cascade de liquidations et d’appels de marge plutôt qu’un changement soudain des fondamentaux inflationnistes.",
      whyItMatters:
        "L’événement couple un catalyseur monétaire/politique (lecture du futur chair) à une mécanique de marché (levier, stops, liquidité). Il prépare le récit 2026 : transition Fed, dollar, taux réels et vulnérabilité des trades overcrowded.",
      economicMechanics: [
        "Signal politique → révision des anticipations de baisses de taux agressives",
        "Dollar plus fort → métaux libellés en USD plus chers pour non-USD",
        "Positionnement crowded + levier → volatilité → margin calls → ventes forcées",
        "Liquidité fine sur l’argent → amplification asymétrique vs or",
      ],
      marketExpectations: {
        anticipationsBefore:
          "Scénario de baisses de taux US encore largement intégré ; métaux en tendance euphorique janvier.",
        actual:
          "Annonce Warsh perçue comme plus « rationnelle » / moins accommodante immédiate ; hold FOMC déjà acquis deux jours plus tôt.",
        anticipationsAfter:
          "Réduction de la prime « Fed captive » ; vigilance sur le levier dans les métaux ; débat hawk vs dove sur Warsh.",
        surprise:
          "Amplitude journalière extrême (surtout argent) vs simple prise de profits attendue.",
      },
      intermarket: [
        {
          asset: "XAUUSD",
          note: "Chute d’environ 9 % spot le 30 jan. (sources presse) — vérifier ticks officiels pour fenêtre exacte.",
          verified: false,
        },
        {
          asset: "XAGUSD",
          note: "Pire séance depuis des décennies selon CNBC/Morningstar (~26–31 %).",
          verified: false,
        },
        {
          asset: "DXY",
          note: "Hausse intradaily ~0,8 % citée par CNBC.",
          verified: false,
        },
      ],
      consequences: {
        immediate: [
          "Liquidation des positions momentum métaux",
          "Hausse du dollar et compression du narrative « or remplace USD » à court terme",
        ],
        shortTerm: [
          "Volatilité accrue des métaux ; débat « correction saine vs rupture de tendance »",
        ],
        medium: [
          "Ancrage du thème 2026 : indépendance Fed, chair Warsh, taux réels",
        ],
        structural: [],
        uncertain: [
          "Persistance de la tendance haussière structurelle de l’or après flush du levier",
        ],
      },
      pedagogy: {
        question:
          "Pourquoi un actif refuge peut-il chuter le jour où un risque politique semble diminuer ?",
        answer:
          "Parce que le prix intègre aussi le positionnement. Si le trade est overcrowded et levieré, la disparition d’un récit (Fed captive / baisses agressives) peut déclencher des ventes forcées plus fortes que le « fondamental » du jour.",
        distinctions: [
          "Catalyseur (annonce Warsh) vs cause mécanique (margin calls)",
          "Taux nominaux vs taux réels (canal or)",
          "Flux spéculatifs vs demande structurelle (banques centrales / ETF)",
        ],
      },
      sources: [
        source({
          title: "Gold, silver and copper tumble as nervous investors discover gravity",
          org: "Reuters",
          url: "https://www.reuters.com/business/gold-silver-copper-tumble-nervous-investors-discover-gravity-2026-01-30/",
          publishedAt: "2026-01-30",
          eventDate: "2026-01-30",
          verifies: "Chute métaux ; lien avec choix de Warsh ; dollar",
        }),
        source({
          title: "Silver, gold sell off as precious metals markets nosedive",
          org: "CNBC",
          url: "https://www.cnbc.com/2026/01/30/silver-gold-fall-price-usd-dollar-fed-warsh-chair-trump-metals.html",
          publishedAt: "2026-01-30",
          eventDate: "2026-01-30",
          verifies: "Ordres de grandeur prix or/argent ; DXY ; margin calls",
        }),
        source({
          title: "Why Did Gold and Silver Prices Plunge?",
          org: "Morningstar",
          url: "https://global.morningstar.com/en-nd/markets/why-are-gold-silver-plunging",
          publishedAt: "2026-02-03",
          eventDate: "2026-01-30",
          verifies: "Lecture positionnement / liquidité vs reset fondamental",
        }),
      ],
      impactParts: {
        macro: 14,
        monetary: 16,
        intermarket: 22,
        geopolitics: 4,
        persistence: 10,
      },
      impactRationale:
        "Impact intermarket extrême (or/argent) + signal monétaire fort (pricing du futur chair), persistance moyenne (flush vs tendance).",
      openQuestions: [
        "Séries tick-by-tick officielles pour fenêtres 1h / 24h / 5 séances",
        "Données CFTC positioning exactes pré/post événement",
      ],
      missingData: ["FRED / COMEX settlement series à intégrer"],
    }),

    event({
      id: "evt_2026_01_fomc_hold",
      month: 1,
      role: "secondary",
      parentMajorId: MAJOR,
      status: "draft",
      verification: "sources_collected",
      title: "FOMC janvier : maintien à 3,50 %–3,75 % (dissidents Miran/Waller)",
      date: "2026-01-28",
      time: "14:00",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "macro", "debt"],
      assets: ["FF", "US2Y", "US10Y", "DXY", "ES"],
      summary:
        "Le FOMC maintient la fourchette des fed funds à 3,50–3,75 %. L’activité est jugée solide, les créations d’emplois faibles, l’inflation encore quelque peu élevée. Miran et Waller votent pour une baisse de 25 pb. Le communiqué sert de toile de fond au choc métaux deux jours plus tard.",
      historicalContext:
        "Après 75 pb de baisses en 2025, la Fed se situe autour d’estimations de neutre. Le marché scrute le risque d’emploi vs inflation résiduelle.",
      whatHappened:
        "Communiqué Fed du 28 janvier 2026 : maintien 3½–3¾ %. Votes contre : Stephen I. Miran et Christopher J. Waller (préférence pour −25 pb). Le comité reste « data-dependent » sur l’étendue et le timing d’ajustements futurs.",
      whyItMatters:
        "Ancre le niveau de taux avant la transition Warsh et avant le reset des anticipations du 30 janvier.",
      marketExpectations: {
        previous: "Fourchette 3,50–3,75 %",
        consensus: "Hold largement attendu",
        actual: "Hold 3,50–3,75 % ; 10–2",
        surprise: "Dissidence accommodante (Miran/Waller) ; lecture du biais dual mandate",
      },
      pedagogy: {
        question: "Un hold unanime et un hold 10–2 racontent-ils la même histoire ?",
        answer:
          "Non. Les votes dissidents signalent un désaccord interne sur le risque dominant (emploi vs inflation) et peuvent influencer la distribution des anticipations même si le taux officiel ne bouge pas.",
        distinctions: ["Décision vs communication", "Stance vs biais"],
      },
      sources: [
        source({
          title: "Federal Reserve issues FOMC statement",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20260128a.htm",
          publishedAt: "2026-01-28",
          eventDate: "2026-01-28",
          verifies: "Décision, fourchette, votes",
        }),
        source({
          title: "Minutes of the Federal Open Market Committee, January 27-28, 2026",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/monetarypolicy/fomcminutes20260128.htm",
          publishedAt: "2026-02-18",
          eventDate: "2026-01-28",
          verifies: "Débat interne hold vs cut",
        }),
      ],
      impactParts: { macro: 12, monetary: 18, intermarket: 10, geopolitics: 2, persistence: 8 },
      impactRationale: "Décision monétaire pivot du mois, impact prix immédiat moindre que le 30 jan.",
    }),

    event({
      id: "evt_2026_01_warsh_pick_announced",
      month: 1,
      role: "secondary",
      parentMajorId: MAJOR,
      status: "draft",
      verification: "sources_collected",
      title: "Trump désigne Kevin Warsh pour succéder à Powell",
      subtitle: "Annonce de marché (formalisation Fed ultérieure)",
      date: "2026-01-30",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary", "geopolitics", "debt"],
      assets: ["DXY", "US2Y", "XAUUSD"],
      summary:
        "Le 30 janvier, la presse rapporte que Donald Trump a choisi Kevin Warsh comme prochain président de la Fed. Le marché interprète le choix comme réduisant le risque d’une Fed trop politisée / trop accommodante à court terme. La nomination formelle et la prise de fonction suivront plus tard (voir mai).",
      whatHappened:
        "Annonce politique relayée le 30 janvier 2026. Reuters lie explicitement le mouvement des métaux et du dollar à cette désignation. La Fed indiquera ultérieurement une nomination formelle au 4 mars 2026 puis une prestation de serment le 22 mai 2026 — distinguer annonce de marché et calendrier institutionnel.",
      historicalContext:
        "Le mandat de Jerome Powell comme chair arrive à échéance en 2026 ; la succession est un thème dominant de pricing monétaire.",
      economicMechanics: [
        "Réduction perçue du risque d’indépendance → baisse de la demande or « politique »",
        "Warsh lu comme moins favorable à des cuts agressifs immédiats → USD / yields",
      ],
      pedagogy: {
        question: "Annonce, nomination, confirmation, serment : qu’est-ce qui compte pour les marchés ?",
        answer:
          "Les marchés pricent l’information dès qu’elle devient crédible. L’annonce peut donc déplacer le dollar et l’or avant la formalisation administrative.",
        distinctions: ["Signal vs acte juridique", "Sentiment vs procédure"],
      },
      sources: [
        source({
          title: "Gold, silver and copper tumble…",
          org: "Reuters",
          url: "https://www.reuters.com/business/gold-silver-copper-tumble-nervous-investors-discover-gravity-2026-01-30/",
          publishedAt: "2026-01-30",
          eventDate: "2026-01-30",
          verifies: "Trump a choisi Warsh (selon Reuters)",
        }),
        source({
          title: "Kevin Warsh takes oath of office…",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/newsevents/pressreleases/other20260522a.htm",
          publishedAt: "2026-05-22",
          eventDate: "2026-05-22",
          verifies: "Calendrier institutionnel (nomination 4 mars, serment 22 mai)",
        }),
      ],
      impactParts: { macro: 10, monetary: 18, intermarket: 14, geopolitics: 8, persistence: 12 },
      impactRationale: "Catalyseur monétaire/politique structurant pour 2026.",
      openQuestions: ["Texte officiel exact de l’annonce du 30 jan. vs nomination du 4 mars"],
    }),

    event({
      id: "evt_2026_01_gold_january_rally",
      month: 1,
      role: "secondary",
      parentMajorId: MAJOR,
      status: "draft",
      verification: "sources_collected",
      title: "Rallye extrême de l’or et de l’argent en janvier avant le retournement",
      date: "2026-01-28",
      region: "Global",
      primaryDimension: "macro",
      dimensions: ["macro", "liquidity", "debt"],
      assets: ["XAUUSD", "XAGUSD"],
      summary:
        "Avant le krach du 30 janvier, janvier 2026 voit des gains mensuels hors norme sur l’or et l’argent (ordres de grandeur cités : or ~+29 %, argent ~+68 % sur le mois jusqu’aux sommets). Kitco et Morningstar documentent des records et une euphorie technique.",
      whatHappened:
        "Sommets intradaily rapportés près de 5 400–5 600 $/oz pour l’or et au-delà de 115–121 $ pour l’argent selon sources presse. Conditions de liquidité et spéculation se tendent avant la rupture.",
      sources: [
        source({
          title: "Gold, silver selloff was inevitable after January's explosive rally…",
          org: "Kitco News",
          url: "https://www.kitco.com/news/article/2026-01-30/gold-silver-selloff-was-inevitable-after-januarys-explosive-rally-broader",
          publishedAt: "2026-01-30",
          eventDate: "2026-01-28",
          verifies: "Amplitude du rallye janvier et lecture correction",
        }),
        source({
          title: "Why Did Gold and Silver Prices Plunge?",
          org: "Morningstar",
          url: "https://global.morningstar.com/en-nd/markets/why-are-gold-silver-plunging",
          publishedAt: "2026-02-03",
          eventDate: "2026-01-28",
          verifies: "Niveaux records et gains YoY / janvier",
        }),
      ],
      impactParts: { macro: 10, monetary: 8, intermarket: 16, geopolitics: 3, persistence: 6 },
      impactRationale: "Contexte de crowding indispensable pour comprendre le 30 jan.",
      missingData: ["Séries LBMA / COMEX officielles à attacher"],
    }),

    event({
      id: "evt_2026_01_real_rates_dollar",
      month: 1,
      role: "secondary",
      parentMajorId: MAJOR,
      status: "draft",
      verification: "research_pending",
      title: "Dollar et taux réels : canal de transmission vers les métaux",
      date: "2026-01-30",
      region: "États-Unis",
      primaryDimension: "debt",
      dimensions: ["debt", "monetary", "liquidity"],
      assets: ["DFII10", "DXY", "TIPS", "XAUUSD"],
      summary:
        "Brouillon pédagogique : lier mouvement DXY / yields réels au sell-off métaux. Les sources presse confirment le dollar plus fort le 30 jan. ; les séries FRED (DFII10, DTWEXBGS) restent à intégrer pour quantifier.",
      whatHappened:
        "Hausse du dollar citée (~0,8 % DXY, CNBC). Quantification des taux réels 10 ans et breakevens à compléter via FRED.",
      sources: [
        source({
          title: "Silver, gold sell off…",
          org: "CNBC",
          url: "https://www.cnbc.com/2026/01/30/silver-gold-fall-price-usd-dollar-fed-warsh-chair-trump-metals.html",
          publishedAt: "2026-01-30",
          verifies: "DXY en hausse le jour du krach",
        }),
        source({
          title: "Market Yield on U.S. Treasury Securities at 10-Year… Inflation-Indexed (DFII10)",
          org: "FRED",
          url: "https://fred.stlouisfed.org/series/DFII10",
          verifies: "Série taux réel 10 ans (à extraire pour la date)",
        }),
      ],
      impactParts: { macro: 8, monetary: 12, intermarket: 12, geopolitics: 2, persistence: 7 },
      openQuestions: ["Valeurs DFII10 et DXY exactes open/close 30 jan."],
      missingData: ["Pull FRED API / snapshot"],
    }),

    event({
      id: "evt_2026_01_silver_leverage_liquidation",
      month: 1,
      role: "secondary",
      parentMajorId: MAJOR,
      status: "draft",
      verification: "sources_collected",
      title: "Argent métal : levier, liquidité et cascade de margin calls",
      date: "2026-01-30",
      region: "Global",
      primaryDimension: "liquidity",
      dimensions: ["liquidity", "macro"],
      assets: ["XAGUSD", "SI", "SLV"],
      summary:
        "L’argent amplifie le choc : marché plus étroit, spéculation plus dense. Analystes (Equita, Vontobel, Miller Tabak via CNBC/Morningstar) insistent sur ventes forcées et stops plutôt que sur un seul chiffre macro du jour.",
      whatHappened:
        "Chute journalière historique de l’argent ; description d’un événement de liquidité / deleveraging. Fondamentaux inflationnistes non « reset » selon plusieurs analystes cités.",
      pedagogy: {
        question: "Liquidité vs solvabilité : de quoi s’agit-il ici ?",
        answer:
          "D’un choc de liquidité et de positionnement : les acteurs doivent vendre faute de marge/limites, pas nécessairement parce que l’argent « ne vaut plus rien » fondamentalement.",
        distinctions: ["Liquidité vs solvabilité", "Volatilité vs changement de régime"],
      },
      sources: [
        source({
          title: "Why Did Gold and Silver Prices Plunge?",
          org: "Morningstar",
          url: "https://global.morningstar.com/en-nd/markets/why-are-gold-silver-plunging",
          publishedAt: "2026-02-03",
          verifies: "Lecture liquidité / deleveraging",
        }),
      ],
      impactParts: { macro: 8, monetary: 6, intermarket: 18, geopolitics: 2, persistence: 6 },
      impactRationale: "Cas d’école pédagogique sur le levier.",
    }),

    event({
      id: "evt_2026_01_fomc_strategy_statement",
      month: 1,
      role: "secondary",
      parentMajorId: MAJOR,
      status: "draft",
      verification: "sources_collected",
      title: "FOMC : mise à jour de la stratégie monétaire long terme (calendrier Fed)",
      date: "2026-01-28",
      region: "États-Unis",
      primaryDimension: "monetary",
      dimensions: ["monetary"],
      assets: ["FF"],
      summary:
        "Le calendrier Fed 2026 indique qu’avec la réunion de janvier est associée une « Statement on Longer-Run Goals and Monetary Policy Strategy ». Document cadre à lire avec le hold de taux.",
      whatHappened:
        "Publication / association calendaire confirmée sur federalreserve.gov (fomccalendars). Contenu détaillé à résumer après lecture intégrale du PDF stratégique.",
      sources: [
        source({
          title: "Meeting calendars and information",
          org: "Federal Reserve Board",
          url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
          publishedAt: "2026-12-09",
          eventDate: "2026-01-28",
          verifies: "Association stratégie long terme à la réunion janvier 2026",
        }),
      ],
      impactParts: { macro: 6, monetary: 14, intermarket: 6, geopolitics: 1, persistence: 10 },
      openQuestions: ["Extraits clés de la stratégie 2026 vs version antérieure"],
      missingData: ["Résumé éditorial du document stratégie"],
    }),
  ];

  const relations = [
    relation({
      id: "rel_2026_01_fomc_to_warsh",
      from: "evt_2026_01_fomc_hold",
      to: "evt_2026_01_warsh_pick_announced",
      type: "hypothesis",
      subtype: "anticipation_change",
      label: "Hold FOMC puis signal de succession",
      explanation:
        "Le hold ancre le niveau de taux ; l’annonce Warsh réécrit la distribution des trajectoires futures.",
      confidence: 0.55,
      strength: 0.5,
      chainId: "chain_monetary",
    }),
    relation({
      id: "rel_2026_01_warsh_to_metals",
      from: "evt_2026_01_warsh_pick_announced",
      to: MAJOR,
      type: "causality",
      subtype: "trigger",
      label: "Annonce Warsh → catalyseur du sell-off métaux",
      explanation:
        "Sources Reuters/CNBC relient explicitement l’annonce au mouvement dollar/métaux ; l’amplification vient du levier.",
      confidence: 0.75,
      strength: 0.8,
      chainId: "chain_gold_real_rates",
      sources: [
        source({
          title: "Reuters metals tumble",
          org: "Reuters",
          url: "https://www.reuters.com/business/gold-silver-copper-tumble-nervous-investors-discover-gravity-2026-01-30/",
        }),
      ],
    }),
    relation({
      id: "rel_2026_01_rally_to_crash",
      from: "evt_2026_01_gold_january_rally",
      to: MAJOR,
      type: "causality",
      subtype: "amplification",
      label: "Euphorie janvier → vulnérabilité à la liquidation",
      explanation:
        "Sans crowding et extension technique, le même catalyseur n’aurait pas produit la même amplitude.",
      confidence: 0.7,
      strength: 0.75,
      chainId: "chain_gold_real_rates",
    }),
    relation({
      id: "rel_2026_01_leverage_amp",
      from: "evt_2026_01_silver_leverage_liquidation",
      to: MAJOR,
      type: "correlation",
      subtype: "amplification",
      label: "Mécanique argent / levier au cœur du krach",
      explanation: "Composante microstructure du même épisode.",
      confidence: 0.8,
      strength: 0.7,
      chainId: "chain_liquidity",
    }),
    relation({
      id: "rel_2026_01_dollar_channel",
      from: "evt_2026_01_real_rates_dollar",
      to: MAJOR,
      type: "hypothesis",
      subtype: "transmission",
      label: "Canal dollar / taux réels",
      explanation: "À quantifier avec FRED ; hypothèse standard or–real rates.",
      confidence: 0.5,
      strength: 0.55,
      chainId: "chain_gold_real_rates",
    }),
  ];

  const synthesis = monthSynthesis({
    month: 1,
    theme: "Euphorie financière et métaux précieux",
    openingContext:
      "Les marchés entament 2026 avec des métaux en surchauffe et une Fed encore sous Powell, à 3,50–3,75 %.",
    majorEventId: MAJOR,
    secondaryHighlights: [
      "Hold FOMC 28 jan.",
      "Annonce Warsh 30 jan.",
      "Rallye puis liquidation or/argent",
    ],
    macroSurprises: ["Amplitude du sell-off argent (hors normes historiques récentes)"],
    monetaryDecisions: ["FOMC hold 3,50–3,75 % ; dissidence Miran/Waller"],
    sentimentShift:
      "De l’euphorie métaux vers un rappel brutal du risque de positionnement.",
    assetPerformance: [
      "Or/argent : +fort sur le mois puis krach fin mois (ordres de grandeur presse)",
      "Dollar : rebond le 30 jan.",
    ],
    rotations: ["Réduction du trade overcrowded métaux"],
    anticipationChanges: [
      "Moins de crédibilité immédiate à un scénario de cuts agressifs « politiques »",
    ],
    risksIdentified: ["Levier latent sur actifs « refuge »", "Transition Fed"],
    implicationsNextMonth:
      "Le marché entre en février avec un thème monétaire (Warsh) et une sensibilité géopolitique croissante.",
    traderLessons: [
      "Crowding + levier = asymétrie à la baisse",
      "Le catalyseur politique n’est pas la seule cause : regarder la microstructure",
    ],
    closingLine:
      "Janvier a rappelé que les métaux précieux pricent aussi la liquidité et les anticipations de chair Fed — pas seulement l’inflation.",
    status: "draft",
  });

  return { month: 1, events, relations, synthesis };
}

module.exports = { build, MAJOR };
