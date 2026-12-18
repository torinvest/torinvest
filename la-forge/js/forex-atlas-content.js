/**
 * Contenu pédagogique Atlas Forex — économies détaillées + schémas.
 * Structure : overview, modules[], cases[], exercises[], correlations[].
 * schema types : flow | bars | dual
 */
(function (global) {
  "use strict";

  function flowSchema(title, steps) {
    return { type: "flow", title: title, steps: steps };
  }
  function barsSchema(title, bars) {
    return { type: "bars", title: title, bars: bars };
  }

  var CONTENT = {
    /* ═══════════════ USA ═══════════════ */
    usa: {
      overview: {
        thesis:
          "Les USA fixent le coût du dollar mondial. Comprendre Fed, Treasuries, dollar et risk appetite, c’est lire environ 70 % du forex : presque chaque paire majeure est un miroir (direct ou via risk) de la politique monétaire américaine et du cycle US.",
        pillars: [
          {
            title: "USD = ancre de réserve",
            detail:
              "Facturation du pétrole, dettes EM en dollar, réserves des banques centrales. Un USD fort resserre le crédit mondial hors USA.",
          },
          {
            title: "Fed — dual mandate",
            detail:
              "Emploi maximum + inflation ~2 % (PCE). Le FOMC trade l’écart vs pricing des fed funds futures, pas le niveau absolu.",
          },
          {
            title: "Courbe Treasuries",
            detail:
              "2Y = Fed / 10Y = croissance + fiscal + term premium. La courbe guide EURUSD, GBPUSD, USDJPY.",
          },
          {
            title: "Risk-on / risk-off",
            detail:
              "En stress, le cash USD et parfois JPY/CHF sont bid. En risk-on, AUD, NZD, EM et equities montent — USD cyclique peut baisser.",
          },
          {
            title: "Fiscal & plafond de dette",
            detail:
              "Déficits, émissions de Treasuries et episodes de debt ceiling bougent term premium et parfois le dollar de façon ambiguë.",
          },
        ],
        traderLens:
          "Avant NFP / CPI / FOMC : (1) ce que le marché price en bp, (2) scénario hawkish vs dovish, (3) paires + XAU + indices, (4) invalidation sur 2Y US et DXY.",
        schema: flowSchema("Canal classique USA → FX", [
          { label: "Data US", sub: "CPI · NFP · PCE" },
          { label: "Yields", sub: "2Y / 10Y" },
          { label: "USD", sub: "DXY · real rates" },
          { label: "FX", sub: "EUR · GBP · JPY · XAU" },
        ]),
        bars: barsSchema("Poids relatif pour le desk FX", [
          { label: "Fed", h: 92 },
          { label: "CPI/PCE", h: 78 },
          { label: "NFP", h: 70 },
          { label: "Fiscal", h: 48 },
          { label: "Géo", h: 42 },
        ]),
      },
      modules: [
        {
          id: "usa-m1",
          title: "Le dollar comme ancre mondiale",
          minutes: 18,
          body:
            "Le USD n’est pas « une devise de plus » : c’est le numéraire du système. Quand le dollar monte, les bilans hors USA qui doivent du dollar souffrent — d’où la pression sur EM, commodités et souvent EUR/AUD.",
          sections: [
            {
              title: "Pourquoi le monde a besoin de dollars",
              paragraphs: [
                "Commerce international, pétrole (pétrodollar), financement syndiqué et réserves FX restent largement en USD. Les banques centrales détiennent des Treasuries ; les entreprises EM émettent de la dette en dollar.",
                "Conséquence trading : un resserrement US (taux ↑ ou bilans Fed ↓) se propage via le canal du dollar — ce n’est pas seulement « EURUSD baisse », c’est un choc de liquidité globale.",
              ],
            },
            {
              title: "USD fort vs USD faible — lecture desk",
              bullets: [
                "USD fort : pression EUR, GBP, AUD, NZD, EM ; or souvent sous pression via taux réels ; pétrole parfois en USD/baril mixte.",
                "USD faible : support risk-on et commodities currencies ; or plus confortable si taux réels baissent.",
                "Nuance : flight-to-safety peut faire monter le USD même si la Fed est dovish — sépare USD cyclique et USD refuge.",
              ],
            },
          ],
          schema: flowSchema("Transmission dollar mondial", [
            { label: "Fed / US yields" },
            { label: "USD liquidity" },
            { label: "EM debt & trade" },
            { label: "Risk FX" },
          ]),
          keyTerms: [
            { term: "DXY", def: "Indice dollar vs panier (EUR, JPY, GBP, CAD, SEK, CHF)." },
            { term: "Real rate", def: "Taux nominal moins inflation attendue — clé pour l’or et le USD." },
            { term: "Petrodollar", def: "Facturation énergie en USD → demande structurelle de dollars." },
          ],
        },
        {
          id: "usa-m2",
          title: "Fed, FOMC et guidance",
          minutes: 20,
          body:
            "Le FOMC fixe le fed funds target range et communique via statement, SEP (dots) et press conference. Le marché trade surtout la surprise vs ce qui était déjà dans les prix.",
          sections: [
            {
              title: "Ce que tu lis vraiment",
              paragraphs: [
                "Avant la décision : regarde le pricing des fed funds futures / OIS (combien de cuts ou hikes sont déjà pricés). Après : compare le statement (mots sur inflation, emploi, balance sheet) et le ton de Powell.",
                "Hawkish = biais resserrement ou « higher for longer ». Dovish = porte ouverte à l’assouplissement. Un hold peut être hawkish si les dots montent.",
              ],
              bullets: [
                "Dot plot / SEP : distribution des projections de taux des membres.",
                "QT / QE : variation de la taille du bilan — liquidité systémique.",
                "Forward guidance : phrases qui ancrent les attentes sur plusieurs réunions.",
              ],
            },
          ],
          schema: flowSchema("Surprise FOMC", [
            { label: "Pricing", sub: "futures" },
            { label: "Décision", sub: "± dots" },
            { label: "Écart", sub: "surprise" },
            { label: "USD / yields" },
          ]),
          keyTerms: [
            { term: "Hawkish", def: "Biais contre l’inflation, taux plus hauts / plus longtemps." },
            { term: "Dovish", def: "Biais croissance/emploi, taux plus bas ou cuts plus tôt." },
            { term: "Terminal rate", def: "Pic de taux pricé dans ce cycle." },
            { term: "Pivot", def: "Basculement perçu de hike/hold vers cuts." },
          ],
        },
        {
          id: "usa-m3",
          title: "Inflation US : CPI, PCE, expectations",
          minutes: 16,
          body:
            "L’inflation pilote la Fed. CPI (BLS) fait le bruit de marché ; PCE est la cible préférée de la Fed. Core vs headline, services vs goods, shelter stickiness — chaque couche a un impact FX différent.",
          sections: [
            {
              title: "Mécanique surprise → FX",
              paragraphs: [
                "CPI hot → yields ↑ → USD ↑ → EURUSD ↓, souvent risk-off sur EM. CPI soft → inverse, avec confirmation sur 2Y et breakevens.",
                "Les expectations (breakevens Tipps, surveys) importent : une Fed peut ignorer un print bruité si les anticipations restent ancrées.",
              ],
            },
          ],
          schema: barsSchema("Sensibilité desk (ordre typique)", [
            { label: "Core CPI", h: 88 },
            { label: "PCE", h: 80 },
            { label: "Shelter", h: 62 },
            { label: "Energy", h: 45 },
          ]),
          keyTerms: [
            { term: "Headline", def: "Inflation totale incluant énergie et alimentaire." },
            { term: "Core", def: "Hors énergie/alimentaire — plus suivi pour la tendance." },
            { term: "Stickiness", def: "Composantes lentes à baisser (services, shelter)." },
          ],
        },
        {
          id: "usa-m4",
          title: "Marché du travail : NFP, chômage, wages",
          minutes: 15,
          body:
            "Le dual mandate passe par l’emploi. NFP, unemployment rate et average hourly earnings forment le triptyque. Un marché du travail trop chaud soutient le biais hawkish.",
          sections: [
            {
              title: "Lire un NFP sans se faire piéger",
              bullets: [
                "Regarde le print + révisions des mois précédents (souvent le vrai signal).",
                "Unemployment rate et participation : un chômage qui monte avec participation peut être moins dovish qu’il n’y paraît.",
                "Wages : AHE élevé = pression inflation services → Fed attentive.",
                "Narrative soft vs hard landing : la courbe et les equities te disent comment le marché l’interprète.",
              ],
            },
          ],
          schema: flowSchema("Canal emploi → USD", [
            { label: "NFP / AHE" },
            { label: "Fed path" },
            { label: "2Y US" },
            { label: "USD pairs" },
          ]),
        },
        {
          id: "usa-m5",
          title: "Treasuries, courbe et term premium",
          minutes: 18,
          body:
            "La courbe des taux est le tableau de bord. 2Y suit la Fed ; 10Y digère croissance, inflation longue et offre de Treasuries (fiscal). L’écart 2s10s et les différentiels vs Europe/UK/Japon pilotent les crosses.",
          sections: [
            {
              title: "Différentiels FX",
              paragraphs: [
                "EURUSD corrélé souvent à US 2Y − DE 2Y (ou swap). GBPUSD à US−UK. USDJPY aux yields US et au policy gap BoJ, avec risque d’intervention MoF.",
                "Courbe inversée = signal récession historique, pas un timer. Fiscal packages peuvent monter le 10Y (term premium) sans hawkish Fed — USD parfois ambigu.",
              ],
            },
          ],
          schema: flowSchema("Courbe → paires", [
            { label: "2Y US", sub: "Fed" },
            { label: "Diff. 2Y", sub: "DE / UK" },
            { label: "EUR / GBP" },
            { label: "Confirme DXY" },
          ]),
          keyTerms: [
            { term: "Term premium", def: "Surcroît de rendement exigé pour prêter long — sensible au fiscal." },
            { term: "2s10s", def: "Écart 2 ans − 10 ans ; inversé si 2Y > 10Y." },
          ],
        },
        {
          id: "usa-m6",
          title: "Interdépendances : Chine, pétrole, Europe",
          minutes: 14,
          body:
            "Les USA ne vivent pas en vase clos. Choc Chine → risk-off et USD cash. Choc pétrole → inflation importée et dynamique OPEC. Europe faible → EURUSD soft mais aussi demande d’export US.",
          sections: [
            {
              title: "Toujours nommer le canal",
              bullets: [
                "Canal taux : différentiels de policy rates / yields.",
                "Canal risk : appetite, VIX, crédit, EM spreads.",
                "Canal commodité : pétrole, cuivre, soja → inflation et termes de l’échange.",
              ],
            },
          ],
          schema: flowSchema("Choc externe → desk US", [
            { label: "Choc", sub: "Chine / oil / EU" },
            { label: "Canal", sub: "risk · taux · CPI" },
            { label: "USD" },
            { label: "Crosses" },
          ]),
        },
      ],
      cases: [
        {
          id: "usa-c1",
          title: "FOMC hawkish surprise",
          setup: "Marché price −25 bp. Fed hold + dots plus hauts + ton « higher for longer ».",
          impact: "USD ↑, yields ↑, equities ↓, EURUSD ↓, or souvent ↓ via taux réels.",
          lesson: "Trade l’écart vs pricing, jamais le niveau absolu du fed funds.",
          chain: [
            { label: "Pricing cut", tone: "down" },
            { label: "Hold + dots ↑", tone: "up" },
            { label: "USD ↑", tone: "up" },
            { label: "EURUSD ↓", tone: "down" },
          ],
        },
        {
          id: "usa-c2",
          title: "CPI soft + NFP soft",
          setup: "Deux prints dovish d’affilée, breakevens en baisse.",
          impact: "Pricing de cuts accélère → USD ↓, EURUSD ↑, XAU souvent ↑.",
          lesson: "Confirme sur 2Y US et DXY — un seul print ne fait pas un régime.",
          chain: [
            { label: "CPI soft", tone: "down" },
            { label: "2Y ↓", tone: "down" },
            { label: "USD ↓", tone: "down" },
            { label: "XAU ↑", tone: "up" },
          ],
        },
        {
          id: "usa-c3",
          title: "Risk-off géopolitique",
          setup: "Choc externe, flight to safety, equities −risk.",
          impact: "USD et souvent JPY/CHF bid ; AUD/NZD/EM sous pression.",
          lesson: "Sépare safe-haven USD et USD cyclique (risk-on).",
          chain: [
            { label: "Shock", tone: "down" },
            { label: "Risk-off", tone: "down" },
            { label: "USD/JPY bid", tone: "up" },
            { label: "AUD ↓", tone: "down" },
          ],
        },
      ],
      exercises: [
        {
          id: "usa-e1",
          title: "Cartographier un FOMC",
          type: "journal",
          prompt:
            "Avant le prochain FOMC : note (1) bp pricés, (2) scénario hawkish/dovish, (3) paires + XAU, (4) invalidation. Après : compare statement + dots + réaction 30 min.",
        },
        {
          id: "usa-e2",
          title: "Corrélation 2Y US vs EURUSD",
          type: "analysis",
          prompt:
            "Sur 3 mois, observe 2Y US et EURUSD. Décris 2 périodes alignées et 1 décorrélation. Quel canal a cassé (taux, risk, fiscal) ?",
        },
        {
          id: "usa-e3",
          title: "Quiz vocabulaire Fed",
          type: "quiz",
          prompt:
            "Définis en une phrase : dual mandate, dot plot, higher for longer, terminal rate, QT, term premium.",
        },
        {
          id: "usa-e4",
          title: "Schéma canal CPI",
          type: "schema",
          prompt:
            "Dessine sur papier : CPI surprise → breakevens → 2Y → DXY → EURUSD / XAU. Ajoute une branche « risk » si equities cassent.",
        },
      ],
      correlations: [
        { with: "eu", channel: "Différentiels 2Y / growth relative", note: "EURUSD = miroir classique USD vs Europe (BCE vs Fed)." },
        { with: "japan", channel: "Carry / policy gap Fed–BoJ", note: "USDJPY : yields US + interventions MoF." },
        { with: "china", channel: "Risk appetite / commodités", note: "Stress Chine → USD cash + pression EM." },
        { with: "saudi", channel: "Pétrole / inflation importée", note: "Chocs OPEC+ via energy CPI et risk." },
        { with: "australia", channel: "Risk-on / demande Chine", note: "AUDUSD vs DXY + iron ore narrative." },
        { with: "uk", channel: "Différentiels gilts / Fed", note: "GBPUSD sensible US−UK 2Y et risk City." },
      ],
    },

    /* ═══════════════ ZONE EURO ═══════════════ */
    eu: {
      overview: {
        thesis:
          "La zone euro est une union monétaire hétérogène : une devise (EUR), une BCE, mais des budgets nationaux. Le trader lit BCE + Allemagne (moteur) + fragmentation périphérie + énergie.",
        pillars: [
          { title: "BCE & dual mandate de facto", detail: "Stabilité des prix (~2 %) ; outil : rates, PEPP/APP legacy, TPI (anti-fragmentation)." },
          { title: "Allemagne = cyclique EU", detail: "Industrie, export, gaz/énergie — proxy de la croissance euro." },
          { title: "Fragmentation", detail: "Spreads IT−DE / peripheral : stress souverain → EUR et risk EU." },
          { title: "Énergie & termes de l’échange", detail: "Chocs gaz/pétrole pèsent sur inflation et surplus commercial." },
          { title: "Vs Fed", detail: "EURUSD = surtout différentiel de policy / growth US−EU." },
        ],
        traderLens: "Avant BCE : pricing cuts, tone Lagarde, inflation flash CPI UE, et spread vs Fed funds path.",
        schema: flowSchema("EURUSD — moteur principal", [
          { label: "Fed path" },
          { label: "BCE path" },
          { label: "Diff. yields" },
          { label: "EURUSD" },
        ]),
      },
      modules: [
        {
          id: "eu-m1",
          title: "BCE : rates, bilan, fragmentation",
          minutes: 16,
          body: "La BCE fixe les taux directeurs et gère le risque de fragmentation via instruments (ex. TPI). Le marché trade le rythme de cuts vs Fed et la crédibilité anti-inflation.",
          sections: [
            {
              title: "Ce qui bouge l’euro",
              bullets: [
                "Décision + press conference (data-dependent language).",
                "Staff projections inflation / growth.",
                "Spreads souverains et stress bancaire périphérique.",
              ],
            },
          ],
          schema: flowSchema("Canal BCE", [
            { label: "CPI euro" },
            { label: "BCE" },
            { label: "DE 2Y" },
            { label: "EURUSD" },
          ]),
          keyTerms: [
            { term: "TPI", def: "Outil anti-fragmentation — achats ciblés si stress injustifié." },
            { term: "Deposit facility", def: "Taux de dépôt — ancre du corridor BCE." },
          ],
        },
        {
          id: "eu-m2",
          title: "Hétérogénéité Nord / Sud",
          minutes: 12,
          body: "L’euro moyenne des économies divergentes. Un choc italien ou bancaire peut faire baisser l’EUR même si l’Allemagne tient — le canal risk se superpose au canal taux.",
          sections: [
            {
              title: "Lecture trader",
              paragraphs: [
                "Quand les spreads périphériques s’écartent, l’EURUSD peut découpler du seul différentiel Fed−BCE. Surveille IT−Bund et indices bancaires EU.",
              ],
            },
          ],
        },
        {
          id: "eu-m3",
          title: "Énergie et balance commerciale",
          minutes: 12,
          body: "L’Europe est importatrice nette d’énergie. Un choc gaz/pétrole dégrade les termes de l’échange, soutient l’inflation et peut peser sur l’EUR via growth et current account.",
          schema: flowSchema("Choc énergie EU", [
            { label: "Gas / oil ↑" },
            { label: "CPI ↑" },
            { label: "Growth ↓" },
            { label: "EUR ?" },
          ]),
        },
      ],
      cases: [
        {
          id: "eu-c1",
          title: "BCE dovish vs Fed hold",
          setup: "BCE ouvre la porte aux cuts ; Fed reste higher for longer.",
          impact: "Différentiel s’élargit contre l’EUR → EURUSD ↓.",
          lesson: "Toujours pricer le couple BCE−Fed, jamais la BCE seule.",
          chain: [
            { label: "BCE dovish", tone: "down" },
            { label: "Fed hold", tone: "up" },
            { label: "Diff ↑ US", tone: "up" },
            { label: "EURUSD ↓", tone: "down" },
          ],
        },
        {
          id: "eu-c2",
          title: "Stress spreads IT−DE",
          setup: "Écart souverain s’élargit sur peur budgétaire / banques.",
          impact: "Risk-off EU, EUR sous pression, equities EU ↓.",
          lesson: "Le canal fragmentation peut dominer le canal taux court.",
          chain: [
            { label: "Spread ↑", tone: "up" },
            { label: "Risk EU ↓", tone: "down" },
            { label: "EUR ↓", tone: "down" },
          ],
        },
      ],
      exercises: [
        {
          id: "eu-e1",
          title: "Carte différentiel Fed−BCE",
          type: "analysis",
          prompt: "Sur 1 mois, note US 2Y, DE 2Y et EURUSD. Le différentiel explique-t-il 80 % du move ? Sinon, quel canal (énergie, spreads) ?",
        },
        {
          id: "eu-e2",
          title: "Fiche fragmentation",
          type: "journal",
          prompt: "Liste 3 indicateurs de stress EU (spread IT−DE, banques, PMI). Seuil perso pour réduire risque EUR.",
        },
      ],
      correlations: [
        { with: "usa", channel: "Policy differential", note: "EURUSD piloté d’abord par Fed vs BCE." },
        { with: "germany", channel: "Cycle industriel", note: "Allemagne = proxy growth euro." },
        { with: "uk", channel: "Risk Europe / rates", note: "EURGBP = relative BoE vs BCE." },
        { with: "norway", channel: "Énergie", note: "Chocs gaz/pétrole couplés NOK / EU terms of trade." },
      ],
    },

    /* ═══════════════ CHINE ═══════════════ */
    china: {
      overview: {
        thesis:
          "La Chine est le 2ᵉ pôle mondial : yuan géré, immobilier, export manufacturing, demande de commodités. Pour le FX, la Chine agit surtout via le canal risk et les monnaies commodities (AUD, NZD, ZAR, cuivre) plus que via un float pur USDCNY.",
        pillars: [
          { title: "PBOC & bande de change", detail: "Fixing CNY, bande, interventions — régime géré, pas free float." },
          { title: "Immobilier & confiance", detail: "Property stress → growth → risk Asia / EM." },
          { title: "Export & supply chain", detail: "PMI manufactures, ports, FDI — signal cycle global." },
          { title: "Commodités", detail: "Demande fer, cuivre, pétrole → AUD, minerais, risk." },
          { title: "Géo & tech", detail: "Sanctions, semis, Taiwan narrative → risk premium Asia." },
        ],
        traderLens: "USDCNH + AUDUSD + cuivre + CSI/ Hang Seng : un package « Chine ». Le CNY seul sous-estime le spillover.",
        schema: flowSchema("Choc Chine → FX", [
          { label: "China data" },
          { label: "Risk / Cu" },
          { label: "AUD · EM" },
          { label: "USD cash" },
        ]),
      },
      modules: [
        {
          id: "cn-m1",
          title: "Régime de change et PBOC",
          minutes: 14,
          body: "Le yuan est géré. Le fixing quotidien et la tolérance de dépréciation/appreciation signalent le confort de la PBOC. USDCNH (offshore) est plus expressif que USDCNY onshore.",
          sections: [
            {
              title: "Points desk",
              bullets: [
                "Fixing vs expectation overnight.",
                "Écart CNH−CNY (stress offshore).",
                "Réserves FX et rhétorique « stable yuan ».",
              ],
            },
          ],
          keyTerms: [
            { term: "CNH", def: "Yuan offshore (Hong Kong) — plus libre, plus tradé." },
            { term: "Fixing", def: "Référence quotidienne PBOC pour la bande onshore." },
          ],
        },
        {
          id: "cn-m2",
          title: "Immobilier, stimulus, PMI",
          minutes: 14,
          body: "Property + LGFP + consumer confidence pilotent la croissance. Stimulus crédit / taux → espoir risk-on Asia. Déception data → AUD et EM sous pression.",
          schema: flowSchema("Stimulus → risk", [
            { label: "Policy ease" },
            { label: "Credit / PMI" },
            { label: "Cu · Fe" },
            { label: "AUD ↑?" },
          ]),
        },
        {
          id: "cn-m3",
          title: "Spillover mondial",
          minutes: 12,
          body: "La Chine exporte le cycle via manufacturing et commodités. Un soft patch chinois = vent contraire pour Allemagne export, Australie, Chili cuivre, et souvent support défensif USD/JPY.",
        },
      ],
      cases: [
        {
          id: "cn-c1",
          title: "Property scare",
          setup: "Défaut promoteur + data crédit faible.",
          impact: "Risk-off Asia, AUD ↓, USDCNH ↑, USD bid.",
          lesson: "Trade le package risk, pas seulement USDCNY.",
          chain: [
            { label: "Property ↓", tone: "down" },
            { label: "Risk Asia", tone: "down" },
            { label: "AUD ↓", tone: "down" },
            { label: "USD ↑", tone: "up" },
          ],
        },
      ],
      exercises: [
        {
          id: "cn-e1",
          title: "Package Chine",
          type: "journal",
          prompt: "Chaque lundi : note USDCNH, AUDUSD, copper, et un PMI/ news property. Une phrase : risk-on ou off Chine cette semaine ?",
        },
      ],
      correlations: [
        { with: "australia", channel: "Iron ore / risk", note: "AUD = satellite classique de la demande Chine." },
        { with: "usa", channel: "Risk & trade", note: "Stress Chine → USD cash ; tensions trade → CNH." },
        { with: "japan", channel: "Asia risk", note: "Risk-off régional couple souvent JPY et USD." },
        { with: "germany", channel: "Export cycle", note: "Allemagne exposée manufacturing Chine." },
      ],
    },

    /* ═══════════════ JAPON ═══════════════ */
    japan: {
      overview: {
        thesis:
          "Le yen est à la fois devise de carry et safe haven. BoJ (longtemps ultra-dovish / YCC), MoF interventions, et yields US expliquent l’essentiel de USDJPY.",
        pillars: [
          { title: "BoJ & normalisation", detail: "Sortie progressive du cadre ultra-accommodant — chaque tweak = volatilité JPY." },
          { title: "Carry trade", detail: "Emprunter JPY pour acheter risk / USD — unwinds violents en stress." },
          { title: "MoF / interventions", detail: "Verbal + spot quand USDJPY « trop vite / trop loin »." },
          { title: "Safe haven", detail: "En risk-off aigu, JPY peut s’apprécier même si yields US hauts." },
          { title: "Démographie & fiscal", detail: "Dette élevée, vieillissement — contrainte long terme sur policy." },
        ],
        traderLens: "USDJPY = f(US yields, BoJ, risk). Avant data US : taille du carry et niveau d’intervention implicite.",
        schema: flowSchema("USDJPY — 3 forces", [
          { label: "US yields" },
          { label: "BoJ / YCC" },
          { label: "Risk / MoF" },
          { label: "USDJPY" },
        ]),
      },
      modules: [
        {
          id: "jp-m1",
          title: "BoJ, YCC et communication",
          minutes: 15,
          body: "La BoJ a longtemps ancré les yields JGB. Tout assouplissement du YCC ou hausse de taux est un choc de régime pour le carry mondial.",
          keyTerms: [
            { term: "YCC", def: "Yield Curve Control — plafond implicite sur yields JGB." },
            { term: "JGB", def: "Japanese Government Bonds." },
          ],
        },
        {
          id: "jp-m2",
          title: "Carry et unwind",
          minutes: 14,
          body: "Le carry JPY finance positions risk. Quand la vol explose ou que la BoJ surprise, le rachats de JPY est violent — cascades sur equities et FX EM.",
          schema: flowSchema("Unwind carry", [
            { label: "Shock vol" },
            { label: "Close carry" },
            { label: "JPY ↑" },
            { label: "Risk ↓" },
          ]),
        },
        {
          id: "jp-m3",
          title: "Interventions MoF",
          minutes: 10,
          body: "Le ministère des Finances peut intervenir sur le spot. Signes : checks de taux, rhétorique « excessive moves », puis prints dans le marché. Ne « fade » pas une intervention à la légère.",
        },
      ],
      cases: [
        {
          id: "jp-c1",
          title: "US yields ↑ + BoJ hold",
          setup: "2Y US monte, BoJ ne bouge pas.",
          impact: "USDJPY ↑ (carry confortable) jusqu’à zone d’alerte MoF.",
          lesson: "Le trend yields peut dominer jusqu’au seuil politique.",
          chain: [
            { label: "US 2Y ↑", tone: "up" },
            { label: "BoJ hold", tone: "down" },
            { label: "USDJPY ↑", tone: "up" },
          ],
        },
      ],
      exercises: [
        {
          id: "jp-e1",
          title: "Carte intervention",
          type: "journal",
          prompt: "Note les 3 derniers niveaux où le MoF a parlé ou agi. Quelle vitesse de hausse USDJPY précède les checks ?",
        },
      ],
      correlations: [
        { with: "usa", channel: "Yields & risk", note: "USDJPY hypersensible aux yields US." },
        { with: "china", channel: "Asia risk", note: "Risk-off Asie → JPY souvent demandé." },
        { with: "australia", channel: "Risk vs carry", note: "AUDJPY = baromètre risk Asie." },
      ],
    },

    /* ═══════════════ UK ═══════════════ */
    uk: {
      overview: {
        thesis:
          "Le sterling mélange City (flux financiers), inflation sticky post-Brexit, BoE et sensibilité au risk Europe. GBPUSD est un différentiel US−UK + premium politique.",
        pillars: [
          { title: "BoE & inflation UK", detail: "Services inflation et wages — BoE souvent « sticky » vs Fed." },
          { title: "Gilts & budget", detail: "Crédibilité fiscale (souvenir mini-budget) = prime de risque GBP." },
          { title: "Brexit / structure", detail: "Commerce UE, régulation, main-d’œuvre — trend growth." },
          { title: "City flows", detail: "Flux de capital et risk appetite sur actifs UK." },
        ],
        traderLens: "Avant BoE : inflation services UK, wages, et US−UK 2Y. Surveille gilt volatility.",
        schema: flowSchema("GBPUSD", [
          { label: "BoE vs Fed" },
          { label: "2Y diff" },
          { label: "Risk UK" },
          { label: "GBPUSD" },
        ]),
      },
      modules: [
        {
          id: "uk-m1",
          title: "BoE et inflation sticky",
          minutes: 12,
          body: "La BoE navigue entre inflation des services et croissance molle. Un ton hawkish UK vs Fed dovish soutient GBPUSD — et inversement.",
        },
        {
          id: "uk-m2",
          title: "Gilts et risque fiscal",
          minutes: 12,
          body: "Le marché des gilts punit les surprises budgétaires. Spike yields + GBP ↓ = cocktail toxique (LDI 2022). Surveille OBR, budgets, et vol gilts.",
          schema: flowSchema("Choc fiscal UK", [
            { label: "Budget shock" },
            { label: "Gilts ↑" },
            { label: "GBP ↓" },
            { label: "Risk premium" },
          ]),
        },
      ],
      cases: [
        {
          id: "uk-c1",
          title: "BoE hawkish, Fed pause",
          setup: "BoE tient rates ; Fed signale cuts.",
          impact: "Différentiel favorise GBP → GBPUSD ↑ si risk stable.",
          lesson: "Le relative policy path prime sur le niveau absolu BoE.",
          chain: [
            { label: "BoE hold", tone: "up" },
            { label: "Fed ease bias", tone: "down" },
            { label: "GBPUSD ↑", tone: "up" },
          ],
        },
      ],
      exercises: [
        {
          id: "uk-e1",
          title: "US−UK 2Y",
          type: "analysis",
          prompt: "Compare US 2Y − UK 2Y à GBPUSD sur 2 mois. Où le risk UK (gilts, politique) a cassé la corrélation ?",
        },
      ],
      correlations: [
        { with: "usa", channel: "Rate differential", note: "GBPUSD ≈ US−UK yields + risk." },
        { with: "eu", channel: "EURGBP", note: "Relative BoE vs BCE et growth UK/EU." },
      ],
    },

    /* ═══════════════ CANADA ═══════════════ */
    canada: {
      overview: {
        thesis:
          "Le Canada est un satellite US + pétrole. BoC, oil, et corridor commercial US pilotent USDCAD. Rarement une histoire « pure Canada » sans la Fed.",
        pillars: [
          { title: "BoC vs Fed", detail: "Différentiel de rates — USDCAD suit souvent Fed−BoC." },
          { title: "Pétrole", detail: "WTI / Western Canada Select — termes de l’échange CAD." },
          { title: "Immobilier & crédit", detail: "Taux sensibles via households endettés." },
          { title: "US demand", detail: "Export corridor — ISM US / croissance US = CAD." },
        ],
        traderLens: "USDCAD = oil + Fed/BoC. Avant BoC : pricing relatif Fed et courbe WTI.",
        schema: flowSchema("USDCAD", [
          { label: "Fed / BoC" },
          { label: "Oil" },
          { label: "US growth" },
          { label: "USDCAD" },
        ]),
      },
      modules: [
        {
          id: "ca-m1",
          title: "BoC et sensibilité ménages",
          minutes: 12,
          body: "Endettement des ménages et immobilier rendent la BoC attentive aux rates. Un pivot BoC avant la Fed peut faire bouger USDCAD vite.",
        },
        {
          id: "ca-m2",
          title: "Pétrole et CAD",
          minutes: 10,
          body: "Hausse WTI soutient souvent le CAD (USDCAD ↓) si risk stable. Choc pétrole + risk-off global peut brouiller le signal.",
          schema: barsSchema("Drivers USDCAD (ordre typique)", [
            { label: "Fed", h: 85 },
            { label: "Oil", h: 70 },
            { label: "BoC", h: 65 },
            { label: "Risk", h: 40 },
          ]),
        },
      ],
      cases: [
        {
          id: "ca-c1",
          title: "Oil ↑ + Fed hold",
          setup: "WTI +8 % en une semaine, Fed inchangée.",
          impact: "CAD souvent plus ferme → USDCAD ↓.",
          lesson: "Vérifie que le move oil n’est pas purement risk-off USD.",
          chain: [
            { label: "WTI ↑", tone: "up" },
            { label: "CAD ↑", tone: "up" },
            { label: "USDCAD ↓", tone: "down" },
          ],
        },
      ],
      exercises: [
        {
          id: "ca-e1",
          title: "Triangle Fed–Oil–BoC",
          type: "journal",
          prompt: "Pour 5 séances : note WTI, US 2Y, USDCAD. Quelle variable domine cette semaine ?",
        },
      ],
      correlations: [
        { with: "usa", channel: "Policy & trade", note: "USDCAD hypersensible Fed / US data." },
        { with: "saudi", channel: "Oil complex", note: "Chocs OPEC → oil → CAD." },
      ],
    },

    /* ═══════════════ ALLEMAGNE ═══════════════ */
    germany: {
      overview: {
        thesis:
          "L’Allemagne est le cœur cyclique de l’euro : industrie, autos, chimie, export Asie. Pas de devise propre — on trade l’EUR et les actifs EU via le pulse allemand (IFO, PMI, orders).",
        pillars: [
          { title: "Industrie & export", detail: "PMI manufacturing, factory orders, autos." },
          { title: "Énergie", detail: "Gaz, compétitivité — choc 2022 encore dans les mémoires." },
          { title: "Budget / Schuldenbremse", detail: "Règles fiscales — débat stimulus vs frein." },
          { title: "BCE via Bunds", detail: "Bund 10Y = ancre rates euro." },
        ],
        traderLens: "IFO / PMI DE faibles → EUR soft et risk EU, surtout si US data tiennent.",
        schema: flowSchema("Pulse allemand", [
          { label: "IFO / PMI" },
          { label: "Growth EU" },
          { label: "BCE bias" },
          { label: "EUR" },
        ]),
      },
      modules: [
        {
          id: "de-m1",
          title: "Pourquoi l’Allemagne meut l’EUR",
          minutes: 12,
          body: "Les surprises DE déplacent les anticipations de croissance euro et parfois le timing BCE. Un IFO soft répété = vent contraire EURUSD si la Fed reste restrictive.",
        },
        {
          id: "de-m2",
          title: "Chine et chaîne auto",
          minutes: 10,
          body: "Exposition export Chine + EV competition : un soft patch chinois se lit souvent dans les equities DE et le sentiment EUR.",
        },
      ],
      cases: [
        {
          id: "de-c1",
          title: "IFO soft + US CPI hot",
          setup: "Double choc growth EU faible / inflation US.",
          impact: "EURUSD sous pression via différentiel et risk.",
          lesson: "Les data DE amplifient le canal Fed quand elles divergent.",
          chain: [
            { label: "IFO ↓", tone: "down" },
            { label: "US CPI ↑", tone: "up" },
            { label: "EURUSD ↓", tone: "down" },
          ],
        },
      ],
      exercises: [
        {
          id: "de-e1",
          title: "Calendrier DE",
          type: "journal",
          prompt: "Liste IFO, PMI manufacturing, factory orders, ZEW. Pour chacun : impact typique EUR et equities EU.",
        },
      ],
      correlations: [
        { with: "eu", channel: "Same currency", note: "Allemagne = sous-jacent de l’EUR." },
        { with: "china", channel: "Export demand", note: "Cycle DE lié à la Chine industrielle." },
        { with: "usa", channel: "Relative growth", note: "Growth US−DE dans EURUSD." },
      ],
    },

    /* ═══════════════ AUSTRALIE ═══════════════ */
    australia: {
      overview: {
        thesis:
          "L’AUD est une monnaies commodities / risk-on : Chine, fer, RBA, et appétit pour le risque global. AUDUSD ≈ f(DXY, China, iron ore, RBA−Fed).",
        pillars: [
          { title: "Chine & iron ore", detail: "Demande minerais → termes de l’échange AUD." },
          { title: "RBA", detail: "Inflation housing / services — path vs Fed." },
          { title: "Risk-on beta", detail: "AUD monte avec equities / baisse VIX souvent." },
          { title: "Immobilier", detail: "Taux et households — contrainte RBA." },
        ],
        traderLens: "Avant data Chine ou RBA : package AUD = iron ore + USDCNH + DXY.",
        schema: flowSchema("AUDUSD", [
          { label: "China / Fe" },
          { label: "Risk" },
          { label: "RBA−Fed" },
          { label: "AUDUSD" },
        ]),
      },
      modules: [
        {
          id: "au-m1",
          title: "Commodités et Chine",
          minutes: 12,
          body: "Iron ore et sentiment Chine dominent les swings AUD au-delà du seul différentiel de rates. Un stimulus chinois crédible = vent porteur AUD.",
        },
        {
          id: "au-m2",
          title: "RBA vs Fed",
          minutes: 10,
          body: "Si la RBA reste restrictive plus longtemps que la Fed, l’AUD peut surperformer même avec China data mitigés — mais le beta risk reste le filtre n°1.",
          schema: barsSchema("Poids desk AUD", [
            { label: "China", h: 88 },
            { label: "Risk", h: 75 },
            { label: "DXY", h: 70 },
            { label: "RBA", h: 55 },
          ]),
        },
      ],
      cases: [
        {
          id: "au-c1",
          title: "China stimulus surprise",
          setup: "Annonce crédit / property support plus forte qu’attendu.",
          impact: "AUD ↑, copper ↑, risk Asia ↑.",
          lesson: "Trade le package, confirme sur iron ore et USDCNH.",
          chain: [
            { label: "Stimulus", tone: "up" },
            { label: "Fe / Cu ↑", tone: "up" },
            { label: "AUD ↑", tone: "up" },
          ],
        },
      ],
      exercises: [
        {
          id: "au-e1",
          title: "Matrice AUD",
          type: "analysis",
          prompt: "Construis un tableau 2×2 : China strong/weak × Fed hawkish/dovish. Scénario AUDUSD pour chaque case.",
        },
      ],
      correlations: [
        { with: "china", channel: "Demand / iron ore", note: "AUD = satellite Chine." },
        { with: "usa", channel: "DXY / Fed", note: "AUDUSD inverse souvent le dollar." },
        { with: "japan", channel: "AUDJPY risk", note: "Baromètre risk Asie." },
      ],
    },
  };

  function stubFor(country) {
    var id = (country && country.id) || "xx";
    var name = (country && country.name) || "Cette économie";
    return {
      overview: {
        thesis:
          (country && country.blurb) ||
          "Contenu détaillé en cours — structure Atlas prête.",
        pillars: [
          { title: "Banque centrale & mandat", detail: "Qui fixe les taux, quelle cible d’inflation / change." },
          { title: "Moteurs export / growth", detail: "3 secteurs qui font le PIB et la devise." },
          { title: "Régime de change", detail: "Float, peg, managed — contraintes pour le trader." },
          { title: "Lien dollar / voisins", detail: "Corridors commerciaux et différentiels de rates." },
          { title: "Calendrier data", detail: "3 prints qui bougent vraiment la paire." },
        ],
        traderLens:
          "Fiche express : banque centrale, 3 data, 2 corrélations, 1 risque politique. Puis compare au modèle USA.",
        schema: flowSchema("Grille de lecture " + name, [
          { label: "Banque centrale" },
          { label: "Data clés" },
          { label: "Canaux" },
          { label: "Devise" },
        ]),
      },
      modules: [
        {
          id: id + "-m1",
          title: "Mécanique nationale — cadre",
          minutes: 8,
          body:
            "Les modules complets arrivent pays par pays. En attendant, utilise cette grille et l’exercice fiche pays. Le modèle USA / Zone euro / Chine / Japon montre le niveau de détail cible.",
          sections: [
            {
              title: "Comment étudier cette économie",
              bullets: [
                "Lis le blurb + banque centrale du catalogue.",
                "Ouvre 2 corrélations proches (même région ou même commodité).",
                "Note 3 événements calendrier sur ton mois.",
              ],
            },
          ],
        },
      ],
      cases: [],
      exercises: [
        {
          id: id + "-e0",
          title: "Fiche pays trader",
          type: "journal",
          prompt:
            "Liste : banque centrale, devise, 3 exports, 2 partenaires, 3 data calendrier, 1 risque politique. Colle dans le journal.",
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
