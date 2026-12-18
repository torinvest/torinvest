/**
 * Atlas Forex — fiche desk par économie (paires, sessions, drivers, calendrier, risques).
 * Couvre les 21 économies du catalogue v1.
 */
(function (global) {
  "use strict";

  function d(partial) {
    return partial;
  }

  var DESK = {
    usa: d({
      quote: "USD",
      role: "Monnaie de réserve / numéraire mondial",
      pairs: {
        majors: ["EURUSD", "GBPUSD", "USDJPY", "USDCHF", "USDCAD", "AUDUSD", "NZDUSD"],
        crosses: ["EURJPY", "GBPJPY", "AUDJPY", "EURGBP"],
        related: ["XAUUSD", "DXY", "US10Y", "US02Y"],
      },
      sessions: {
        best: "Londres–New York overlap (12h–16h UTC)",
        hoursUTC: "NY ~13:00–21:00 UTC (heure d’été US : −1h)",
        liquidity: "Maximale",
        notes: "NFP / CPI / FOMC = spikes les plus tradés du calendrier mondial.",
      },
      drivers: [
        { name: "Fed / fed funds", weight: "critique", why: "Ancre les yields mondiaux et le pricing FX." },
        { name: "CPI / PCE", weight: "très haut", why: "Surprises → 2Y → DXY → majors." },
        { name: "NFP / wages", weight: "très haut", why: "Dual mandate ; path de cuts/hikes." },
        { name: "Treasuries / courbe", weight: "haut", why: "Différentiels vs EU/UK/JP." },
        { name: "Risk appetite", weight: "haut", why: "USD refuge vs USD cyclique." },
        { name: "Fiscal / debt ceiling", weight: "moyen", why: "Term premium, parfois USD ambigu." },
      ],
      calendar: [
        { event: "FOMC + press", freq: "8×/an", impact: "extrême" },
        { event: "CPI / Core CPI", freq: "mensuel", impact: "extrême" },
        { event: "NFP + AHE", freq: "mensuel", impact: "extrême" },
        { event: "PCE / Core PCE", freq: "mensuel", impact: "très élevé" },
        { event: "ISM Mfg / Services", freq: "mensuel", impact: "élevé" },
        { event: "Retail sales", freq: "mensuel", impact: "élevé" },
        { event: "GDP (advance)", freq: "trimestriel", impact: "élevé" },
        { event: "Beige Book / minutes", freq: "régulier", impact: "moyen–élevé" },
      ],
      centralBank: {
        name: "Federal Reserve (FOMC)",
        mandate: "Emploi max + inflation stable (~2 % PCE)",
        tools: "Fed funds, QT/QE, forward guidance, dot plot / SEP",
        watch: "Écart vs pricing OIS / fed funds futures",
      },
      regime: {
        type: "Free float",
        intervention: "Très rare (Trésor / Fed)",
        convertibility: "Libre",
        notes: "Le monde est long ou short USD via bilans, pas seulement via spot DXY.",
      },
      correlations: [
        { vs: "EURUSD", relation: "inverse DXY (fort)", note: "Miroir classique vs Europe." },
        { vs: "USDJPY", relation: "lié yields US", note: "Carry + policy gap BoJ." },
        { vs: "XAUUSD", relation: "souvent inverse real rates", note: "Taux réels ↑ → or ↓ souvent." },
        { vs: "AUDUSD", relation: "inverse risk/DXY", note: "Risk-on + Chine." },
      ],
      carry: {
        long: "Financer en JPY/CHF pour acheter USD/risk si gap de taux",
        short: "USD short = souvent risk-on / cuts pricés",
        risk: "Unwind risk-off : USD cash peut monter violemment",
      },
      volatility: {
        typical: "Majors liquides, spreads serrés",
        spikes: "NFP, CPI, FOMC — gap et slippage",
      },
      traps: [
        "Trader le niveau Fed, pas la surprise vs pricing",
        "Confondre USD refuge et USD cyclique",
        "Ignorer les révisions NFP",
      ],
      checklist: [
        "Bp déjà pricés (OIS)",
        "2Y US + DXY direction",
        "Calendrier 24h (CPI/NFP/FOMC)",
        "Corrélation XAU / indices si risk",
      ],
    }),

    canada: d({
      quote: "CAD",
      role: "Commodity currency (pétrole) + satellite US",
      pairs: {
        majors: ["USDCAD"],
        crosses: ["EURCAD", "GBPCAD", "CADJPY", "AUDCAD"],
        related: ["WTI", "US02Y", "BoC overnight"],
      },
      sessions: {
        best: "Londres fin + NY (overlap pétrole + data US/CA)",
        hoursUTC: "NY session dominante pour USDCAD",
        liquidity: "Haute sur USDCAD",
        notes: "BoC souvent dans le sillage Fed ; oil peut découpler.",
      },
      drivers: [
        { name: "Fed vs BoC", weight: "critique", why: "Différentiel de rates = USDCAD." },
        { name: "Pétrole (WTI)", weight: "très haut", why: "Termes de l’échange CAD." },
        { name: "Data US", weight: "haut", why: "Corridor commercial / risk US." },
        { name: "Emploi / CPI CA", weight: "haut", why: "Path BoC." },
        { name: "Immobilier / crédit", weight: "moyen", why: "Sensibilité ménages aux taux." },
      ],
      calendar: [
        { event: "BoC rate decision", freq: "8×/an", impact: "extrême" },
        { event: "CPI Canada", freq: "mensuel", impact: "très élevé" },
        { event: "Employment CA", freq: "mensuel", impact: "très élevé" },
        { event: "GDP CA", freq: "mensuel/trim.", impact: "élevé" },
        { event: "WTI / inventaires US", freq: "hebdo", impact: "élevé (indirect)" },
      ],
      centralBank: {
        name: "Bank of Canada (BoC)",
        mandate: "Inflation ~2 % (cible flexible)",
        tools: "Overnight rate, forward guidance, bilan",
        watch: "Écart vs Fed + rhétorique housing",
      },
      regime: { type: "Free float", intervention: "Rare", convertibility: "Libre", notes: "Très corrélé au cycle US." },
      correlations: [
        { vs: "WTI", relation: "CAD souvent ↑ si oil ↑", note: "Sauf risk-off USD global." },
        { vs: "EURUSD", relation: "via USD", note: "USDCAD et DXY souvent liés." },
      ],
      carry: { long: "CAD vs low-yielder si BoC restrictive", short: "CAD short si oil ↓ + Fed hawkish", risk: "Choc oil + risk-off simultanés" },
      volatility: { typical: "Bonne liquidité USDCAD", spikes: "BoC + NFP US + oil gaps" },
      traps: ["Lire oil sans le filtre Fed", "Oublier que data US meuvent USDCAD"],
      checklist: ["WTI trend", "Fed−BoC pricing", "Calendrier BoC/CPI CA", "Risk US (NFP/CPI)"],
    }),

    brazil: d({
      quote: "BRL",
      role: "Émergent LatAm — taux élevés, flux, soja/fer",
      pairs: {
        majors: ["USDBRL"],
        crosses: ["EURBRL"],
        related: ["DI futures BR", "soy", "iron ore", "CDS Brazil"],
      },
      sessions: {
        best: "NY (overlap B3 / flux US)",
        hoursUTC: "Liquidité concentrée session US",
        liquidity: "Moyenne — spreads + gaps news",
        notes: "Élections et fiscal = régimes de vol élevés.",
      },
      drivers: [
        { name: "BCB Selic", weight: "critique", why: "Carry & ancrage inflation." },
        { name: "Flux étrangers / fiscal", weight: "très haut", why: "Risk premium BRL." },
        { name: "Commodités (soja, fer)", weight: "haut", why: "Termes de l’échange." },
        { name: "USD global / risk", weight: "haut", why: "EM beta." },
        { name: "Politique intérieure", weight: "haut", why: "Réformes, budget, banques." },
      ],
      calendar: [
        { event: "Copom (Selic)", freq: "8×/an", impact: "extrême" },
        { event: "IPCA inflation", freq: "mensuel", impact: "très élevé" },
        { event: "GDP / activité", freq: "régulier", impact: "élevé" },
        { event: "Budget / notation", freq: "événementiel", impact: "extrême" },
      ],
      centralBank: {
        name: "Banco Central do Brasil",
        mandate: "Cible d’inflation",
        tools: "Selic, interventions FX possibles, communication",
        watch: "Courbe DI + ton fiscal gouvernement",
      },
      regime: { type: "Float (interventions ponctuelles)", intervention: "Possible", convertibility: "Libre avec frictions", notes: "Carry attractif mais risk politique." },
      correlations: [
        { vs: "USDBRL", relation: "core pair", note: "Tout passe souvent par le dollar." },
        { vs: "AUD / fer", relation: "commodités", note: "Chine demand spillover." },
      ],
      carry: { long: "Long BRL vs USD si Selic >> Fed et risk OK", short: "Short BRL en risk-off EM", risk: "Gap week-end politiques" },
      volatility: { typical: "Plus large que majors", spikes: "Copom surprise, fiscal, élections" },
      traps: ["Carry sans hedge politique", "Ignorer CDS / flux"],
      checklist: ["Selic vs Fed", "IPCA trend", "News fiscal", "Risk EM / DXY"],
    }),

    argentina: d({
      quote: "ARS",
      role: "Régime de change contraint — inflation structurelle",
      pairs: {
        majors: ["USDARS (officiel)", "USDARS blue/parallel (informel)"],
        crosses: [],
        related: ["réserves BCRA", "breakeven inflation", "bonds hard currency"],
      },
      sessions: {
        best: "Horaires locaux BA + NY (news policy)",
        hoursUTC: "Liquidité officielle limitée",
        liquidity: "Faible / fragmentée",
        notes: "Multiples taux (officiel, MEP, CCL, blue) — pas un float standard.",
      },
      drivers: [
        { name: "Contrôles de change", weight: "critique", why: "Le régime domine le « prix »." },
        { name: "Inflation / émission", weight: "critique", why: "Dépréciation attendue." },
        { name: "Réserves BCRA", weight: "très haut", why: "Capacité à défendre le peg/bandes." },
        { name: "FMI / politique", weight: "très haut", why: "Accords et élections." },
      ],
      calendar: [
        { event: "Décisions BCRA / bandes", freq: "événementiel", impact: "extrême" },
        { event: "Inflation INDEC", freq: "mensuel", impact: "très élevé" },
        { event: "Réserves / interventions", freq: "continu", impact: "extrême" },
      ],
      centralBank: {
        name: "BCRA",
        mandate: "Stabilisation (contexte haute inflation)",
        tools: "Taux, contrôles, bandes, réserves",
        watch: "Écart officiel vs parallèle",
      },
      regime: { type: "Contrôlé / multiple rates", intervention: "Permanente", convertibility: "Restreinte", notes: "Trading retail classique limité ; focus macro/risk." },
      correlations: [
        { vs: "USD", relation: "demande structurelle USD", note: "Dollarisation de facto." },
        { vs: "EM LatAm", relation: "sentiment régional", note: "Spillover limité vs BRL." },
      ],
      carry: { long: "Théorique élevé, souvent non accessible / illiquide", short: "N/A desk spot classique", risk: "Gap de régime / gels" },
      volatility: { typical: "Dislocée entre marchés", spikes: "Annonces de unifications / dévaluations" },
      traps: ["Traiter USDARS officiel comme free float", "Ignorer le parallèle"],
      checklist: ["Régime en vigueur", "Écart blue/officiel", "Réserves", "Calendrier politique"],
    }),

    eu: d({
      quote: "EUR",
      role: "2ᵉ devise de réserve — union monétaire",
      pairs: {
        majors: ["EURUSD", "EURJPY", "EURGBP", "EURCHF"],
        crosses: ["EURCAD", "EURAUD", "EURNOK", "EURSEK", "EURPLN"],
        related: ["DE10Y", "EU CPI", "EU banks"],
      },
      sessions: {
        best: "Londres (et overlap NY pour EURUSD)",
        hoursUTC: "Francfort/Londres ~07:00–16:00 UTC cœur",
        liquidity: "Maximale sur EURUSD",
        notes: "BCE + data DE/UE ; fragmentation = risque spécifique.",
      },
      drivers: [
        { name: "BCE vs Fed", weight: "critique", why: "EURUSD = différentiel." },
        { name: "CPI euro / core", weight: "très haut", why: "Path cuts BCE." },
        { name: "Growth DE / PMI", weight: "haut", why: "Cycle euro." },
        { name: "Spreads souverains", weight: "haut", why: "Fragmentation." },
        { name: "Énergie", weight: "moyen–haut", why: "Terms of trade." },
      ],
      calendar: [
        { event: "BCE decision + press", freq: "8×/an", impact: "extrême" },
        { event: "CPI flash eurozone", freq: "mensuel", impact: "extrême" },
        { event: "IFO / PMI DE", freq: "mensuel", impact: "très élevé" },
        { event: "GDP eurozone", freq: "trim.", impact: "élevé" },
        { event: "ECB minutes / speeches", freq: "régulier", impact: "élevé" },
      ],
      centralBank: {
        name: "BCE / ECB",
        mandate: "Stabilité des prix (~2 %)",
        tools: "Rates, APP/PEPP legacy, TPI, TLTROs (selon cycle)",
        watch: "Deposit facility + language Lagarde vs Fed",
      },
      regime: { type: "Free float", intervention: "Rare (BCE collective)", convertibility: "Libre", notes: "Une devise, 20 budgets — risque politique union." },
      correlations: [
        { vs: "EURUSD", relation: "pair phare", note: "Vs DXY / US yields." },
        { vs: "EURGBP", relation: "relative BoE", note: "Policy UK vs EU." },
        { vs: "EURJPY", relation: "risk + rates", note: "Beta risk Europe/Asie." },
      ],
      carry: { long: "EUR vs JPY si gap rates + risk OK", short: "EUR short si Fed >> BCE", risk: "Stress spreads IT−DE" },
      volatility: { typical: "Très liquide", spikes: "BCE, CPI UE, crises souveraines" },
      traps: ["Lire BCE sans Fed", "Ignorer fragmentation"],
      checklist: ["Fed−BCE pricing", "CPI UE", "IFO/PMI DE", "Spreads IT−Bund"],
    }),

    france: d({
      quote: "EUR",
      role: "Membre eurosystème — dette, politique, services",
      pairs: {
        majors: ["EURUSD (via EUR)"],
        crosses: ["EURGBP", "EURCHF"],
        related: ["OAT−Bund spread", "CAC40", "France CPI"],
      },
      sessions: {
        best: "Londres / Francfort",
        hoursUTC: "Session Europe",
        liquidity: "Via EUR (excellente)",
        notes: "Pas de devise propre — impact via EUR et spreads OAT.",
      },
      drivers: [
        { name: "BCE (partagé)", weight: "critique", why: "EUR commun." },
        { name: "Spread OAT−Bund", weight: "haut", why: "Risk fiscal/politique FR." },
        { name: "CPI / activité FR", weight: "moyen–haut", why: "Input BCE + sentiment." },
        { name: "Politique intérieure", weight: "haut", why: "Budgets, élections, rue." },
      ],
      calendar: [
        { event: "CPI France", freq: "mensuel", impact: "élevé (input UE)" },
        { event: "INSEE / PIB", freq: "régulier", impact: "moyen–élevé" },
        { event: "Budget / S&P outlook", freq: "événementiel", impact: "élevé sur spreads" },
      ],
      centralBank: {
        name: "Banque de France (Eurosystème)",
        mandate: "Cadre BCE",
        tools: "Vote BCE + supervision nationale",
        watch: "OAT−Bund + ton budgétaire",
      },
      regime: { type: "EUR float", intervention: "Via BCE", convertibility: "Libre", notes: "Trader FR = trader EUR + prime politique." },
      correlations: [
        { vs: "EURUSD", relation: "même devise", note: "Chocs FR via risk EUR." },
        { vs: "OAT-Bund", relation: "stress → EUR soft possible", note: "Canal fragmentation." },
      ],
      carry: { long: "N/A isolé — via EUR", short: "—", risk: "Élargissement OAT" },
      volatility: { typical: "Comme EUR", spikes: "Crises politiques FR" },
      traps: ["Chercher une « paire France » hors EUR", "Ignorer OAT−Bund"],
      checklist: ["Spread OAT", "Calendrier BCE", "News budget FR", "EURUSD levels"],
    }),

    germany: d({
      quote: "EUR",
      role: "Moteur industriel de l’euro",
      pairs: {
        majors: ["EURUSD"],
        crosses: ["EURJPY", "EURGBP"],
        related: ["Bund 10Y", "DAX", "IFO", "ZEW"],
      },
      sessions: {
        best: "Londres / ouverture Europe",
        hoursUTC: "07:00–16:00 UTC cœur data DE",
        liquidity: "Via EUR",
        notes: "IFO/PMI DE = surprise growth euro #1.",
      },
      drivers: [
        { name: "IFO / PMI / orders", weight: "critique", why: "Proxy cycle EUR." },
        { name: "BCE / Bunds", weight: "critique", why: "Ancre rates." },
        { name: "Énergie / industrie", weight: "haut", why: "Compétitivité." },
        { name: "Chine export", weight: "haut", why: "Demande Asie." },
      ],
      calendar: [
        { event: "IFO Business Climate", freq: "mensuel", impact: "très élevé" },
        { event: "PMI Manufacturing DE", freq: "mensuel", impact: "très élevé" },
        { event: "Factory orders / IP", freq: "mensuel", impact: "élevé" },
        { event: "ZEW", freq: "mensuel", impact: "élevé" },
        { event: "CPI DE (input UE)", freq: "mensuel", impact: "élevé" },
      ],
      centralBank: {
        name: "Bundesbank (Eurosystème)",
        mandate: "Cadre BCE — voix hawkish historique",
        tools: "Influence Governing Council",
        watch: "Bund + data industrielles",
      },
      regime: { type: "EUR float", intervention: "Via BCE", convertibility: "Libre", notes: "DE faible = EUR soft vs Fed hold." },
      correlations: [
        { vs: "EURUSD", relation: "growth relative", note: "IFO soft + US CPI hot = EUR↓." },
        { vs: "DAX", relation: "risk EU", note: "Souvent couplé sentiment." },
      ],
      carry: { long: "Via EUR", short: "—", risk: "Récession industrielle" },
      volatility: { typical: "EUR", spikes: "IFO + BCE same week" },
      traps: ["Traiter DE comme devise séparée", "Ignorer lien Chine"],
      checklist: ["IFO/PMI", "Bund 10Y", "Fed differential", "Energy news"],
    }),

    uk: d({
      quote: "GBP",
      role: "Devise G10 — City, BoE, post-Brexit",
      pairs: {
        majors: ["GBPUSD", "EURGBP"],
        crosses: ["GBPJPY", "GBPCAD", "GBPAUD"],
        related: ["UK 2Y/10Y gilts", "UK CPI services", "FTSE"],
      },
      sessions: {
        best: "Londres (et overlap NY pour GBPUSD)",
        hoursUTC: "07:00–16:30 UTC cœur",
        liquidity: "Très haute",
        notes: "BoE + inflation services + risk gilts.",
      },
      drivers: [
        { name: "BoE vs Fed", weight: "critique", why: "GBPUSD différentiel." },
        { name: "CPI / services / wages", weight: "très haut", why: "Stickiness UK." },
        { name: "Gilts / fiscal", weight: "haut", why: "Prime de risque (2022)." },
        { name: "PMI / growth", weight: "moyen–haut", why: "Soft landing UK." },
      ],
      calendar: [
        { event: "BoE MPC", freq: "8×/an", impact: "extrême" },
        { event: "UK CPI", freq: "mensuel", impact: "extrême" },
        { event: "Labour / wages", freq: "mensuel", impact: "très élevé" },
        { event: "GDP / retail", freq: "régulier", impact: "élevé" },
        { event: "Budget / OBR", freq: "événementiel", impact: "extrême" },
      ],
      centralBank: {
        name: "Bank of England",
        mandate: "Inflation 2 %",
        tools: "Bank Rate, QT, guidance",
        watch: "Services inflation + vote MPC",
      },
      regime: { type: "Free float", intervention: "Rare", convertibility: "Libre", notes: "Sensibilité politique/fiscale élevée." },
      correlations: [
        { vs: "GBPUSD", relation: "US−UK 2Y", note: "Core." },
        { vs: "EURGBP", relation: "BoE vs BCE", note: "Relative Europe." },
      ],
      carry: { long: "GBP vs JPY si rates UK élevés", short: "GBP short si fiscal shock", risk: "Gilt volatility" },
      volatility: { typical: "Liquide", spikes: "BoE, CPI, budgets" },
      traps: ["Oublier les gilts", "Lire BoE sans Fed"],
      checklist: ["US−UK 2Y", "CPI services", "BoE pricing", "Gilt vol"],
    }),

    poland: d({
      quote: "PLN",
      role: "CEE — UE/OTAN, taux NBP, flux régionaux",
      pairs: {
        majors: ["USDPLN", "EURPLN"],
        crosses: ["GBPPLN", "CHFPLN"],
        related: ["NBP rate", "EU funds", "WIG"],
      },
      sessions: {
        best: "Londres / Europe",
        hoursUTC: "Session EU",
        liquidity: "Bonne en EURPLN/USDPLN heures EU",
        notes: "Sensibilité risk UE et geopolitics Est.",
      },
      drivers: [
        { name: "NBP rates", weight: "critique", why: "Carry PLN." },
        { name: "EUR / BCE", weight: "très haut", why: "EURPLN ancre régionale." },
        { name: "Inflation PL", weight: "haut", why: "Path NBP." },
        { name: "Risk UE / géo", weight: "haut", why: "Front Est, fonds UE." },
      ],
      calendar: [
        { event: "NBP decision", freq: "mensuel", impact: "extrême" },
        { event: "CPI Poland", freq: "mensuel", impact: "très élevé" },
        { event: "GDP / PMI PL", freq: "régulier", impact: "élevé" },
      ],
      centralBank: {
        name: "NBP",
        mandate: "Stabilité des prix",
        tools: "Reference rate, communication",
        watch: "Écart vs BCE + ton Glapiński / MPC",
      },
      regime: { type: "Float", intervention: "Occasionnelle possible", convertibility: "Libre", notes: "Beta EM Europe." },
      correlations: [
        { vs: "EURPLN", relation: "paire cœur régionale", note: "Souvent plus stable que USDPLN." },
        { vs: "EURUSD", relation: "via EUR", note: "Risk Europe." },
      ],
      carry: { long: "PLN vs EUR/USD si NBP restrictive", short: "Risk-off CEE", risk: "Chocs géopolitiques" },
      volatility: { typical: "Supérieure aux majors", spikes: "NBP + risk Est" },
      traps: ["Ignorer EURPLN au profit du seul USDPLN"],
      checklist: ["NBP path", "EURPLN", "CPI PL", "Risk UE"],
    }),

    russia: d({
      quote: "RUB",
      role: "Énergie + sanctions — marché contraint",
      pairs: {
        majors: ["USDRUB", "EURRUB (selon accessibilité)"],
        crosses: [],
        related: ["Urals / oil", "budget rule", "réserves"],
      },
      sessions: {
        best: "Selon places accessibles (souvent limité)",
        hoursUTC: "Variable / OTC",
        liquidity: "Réduite pour beaucoup de desks occidentaux",
        notes: "Sanctions et contrôles — vérifier accès légal/broker.",
      },
      drivers: [
        { name: "Pétrole/gaz & budget", weight: "critique", why: "Recettes FX." },
        { name: "Sanctions / contrôles", weight: "critique", why: "Régime de change." },
        { name: "CBR rates", weight: "très haut", why: "Inflation & rouble." },
        { name: "Géopolitique", weight: "extrême", why: "Risk discontinu." },
      ],
      calendar: [
        { event: "CBR decision", freq: "régulier", impact: "extrême" },
        { event: "Inflation RU", freq: "mensuel", impact: "très élevé" },
        { event: "Oil / OPEC+", freq: "continu", impact: "très élevé" },
      ],
      centralBank: {
        name: "Bank of Russia",
        mandate: "Inflation / stabilité financière (contexte sanctions)",
        tools: "Key rate, contrôles FX, interventions",
        watch: "Oil + mesures capital controls",
      },
      regime: { type: "Contrôlé / restreint", intervention: "Fréquente", convertibility: "Restreinte", notes: "Pas un G10 — compliance first." },
      correlations: [
        { vs: "Oil", relation: "souvent liée", note: "Budget énergie." },
        { vs: "EM energy", relation: "sentiment", note: "Spillover limité." },
      ],
      carry: { long: "Souvent inaccessible / non compliant", short: "—", risk: "Gap politique extrême" },
      volatility: { typical: "Disloquée", spikes: "Sanctions, oil, CBR" },
      traps: ["Trader sans cadre compliance", "Comparer à un free float"],
      checklist: ["Accès légal broker", "Oil", "CBR", "Contrôles en vigueur"],
    }),

    norway: d({
      quote: "NOK",
      role: "Petrocurrency + Norges Bank + fonds souverain",
      pairs: {
        majors: ["USDNOK", "EURNOK"],
        crosses: ["NOKSEK", "GBPNOK"],
        related: ["Brent", "Norges Bank rate"],
      },
      sessions: {
        best: "Londres",
        hoursUTC: "Session Europe",
        liquidity: "Bonne en EURNOK/USDNOK heures EU",
        notes: "Oil + relative rates vs BCE/Fed.",
      },
      drivers: [
        { name: "Brent / énergie", weight: "critique", why: "Terms of trade NOK." },
        { name: "Norges Bank", weight: "très haut", why: "Path rates." },
        { name: "BCE / EUR", weight: "haut", why: "EURNOK liquide." },
        { name: "Risk Europe", weight: "moyen", why: "Beta régional." },
      ],
      calendar: [
        { event: "Norges Bank decision", freq: "régulier", impact: "extrême" },
        { event: "CPI Norway", freq: "mensuel", impact: "très élevé" },
        { event: "Brent moves", freq: "continu", impact: "très élevé" },
      ],
      centralBank: {
        name: "Norges Bank",
        mandate: "Inflation ~2 %",
        tools: "Policy rate, FX purchases liées au fonds (contexte)",
        watch: "Oil + relative BCE",
      },
      regime: { type: "Float", intervention: "Cadre fonds / ponctuel", convertibility: "Libre", notes: "NOK = oil + rates." },
      correlations: [
        { vs: "Brent", relation: "NOK ↑ souvent si oil ↑", note: "Filtrer risk USD." },
        { vs: "EURNOK", relation: "paire liquide", note: "Vs BCE." },
      ],
      carry: { long: "NOK vs low yielder si hawkish + oil firme", short: "Oil soft + risk-off", risk: "Choc pétrole" },
      volatility: { typical: "Supérieure EUR", spikes: "Norges + oil gaps" },
      traps: ["Oil sans Norges", "Ignorer EURNOK"],
      checklist: ["Brent", "Norges pricing", "EURNOK", "Risk EU"],
    }),

    sweden: d({
      quote: "SEK",
      role: "Export / immobilier — Riksbank flexible",
      pairs: {
        majors: ["USDSEK", "EURSEK"],
        crosses: ["NOKSEK", "GBPSEK"],
        related: ["Riksbank rate", "Swedish housing"],
      },
      sessions: {
        best: "Londres",
        hoursUTC: "Session Europe",
        liquidity: "Correcte EURSEK/USDSEK EU hours",
        notes: "Souvent tradée vs EUR ; sensible risk Scandinavie.",
      },
      drivers: [
        { name: "Riksbank", weight: "critique", why: "Path SEK." },
        { name: "BCE / EUR", weight: "très haut", why: "EURSEK." },
        { name: "Inflation / housing", weight: "haut", why: "Contrainte policy." },
        { name: "Risk EU", weight: "moyen–haut", why: "Beta export." },
      ],
      calendar: [
        { event: "Riksbank decision", freq: "régulier", impact: "extrême" },
        { event: "CPI Sweden", freq: "mensuel", impact: "très élevé" },
        { event: "GDP / labour", freq: "régulier", impact: "élevé" },
      ],
      centralBank: {
        name: "Riksbank",
        mandate: "Inflation 2 %",
        tools: "Policy rate, bilan, guidance",
        watch: "Écart vs BCE + housing",
      },
      regime: { type: "Float", intervention: "Rare", convertibility: "Libre", notes: "SEK peut être « soft » en risk-off EU." },
      correlations: [
        { vs: "EURSEK", relation: "paire cœur", note: "Relative Riksbank−BCE." },
        { vs: "NOKSEK", relation: "oil vs non-oil", note: "Scandinavie relative." },
      ],
      carry: { long: "SEK si Riksbank restrictive vs BCE", short: "Risk-off / dovish surprise", risk: "Housing shock" },
      volatility: { typical: "Modérée–haute", spikes: "Riksbank" },
      traps: ["Trader USDSEK sans EURSEK"],
      checklist: ["Riksbank", "EURSEK", "CPI SE", "Risk EU"],
    }),

    china: d({
      quote: "CNY / CNH",
      role: "Yuan géré — fixing PBOC, spillover mondial",
      pairs: {
        majors: ["USDCNH", "USDCNY"],
        crosses: ["EURCNH", "JPYCNH", "AUDCNH"],
        related: ["PBOC fixing", "copper", "CSI / Hang Seng"],
      },
      sessions: {
        best: "Asie + overlap Londres (CNH)",
        hoursUTC: "Fixing onshore matin Asie ; CNH plus large",
        liquidity: "Bonne CNH ; CNY onshore plus contraint",
        notes: "Trade le package Chine (AUD, Cu, CNH), pas le seul print.",
      },
      drivers: [
        { name: "PBOC fixing / bande", weight: "critique", why: "Signal officiel." },
        { name: "Property / crédit", weight: "très haut", why: "Growth & risk." },
        { name: "PMI / export", weight: "haut", why: "Cycle global." },
        { name: "USD / Fed", weight: "haut", why: "Pression USDCNH." },
        { name: "Géo / tech", weight: "haut", why: "Risk premium." },
      ],
      calendar: [
        { event: "PBOC fixing", freq: "quotidien", impact: "élevé" },
        { event: "PMI (NBS/Caixin)", freq: "mensuel", impact: "très élevé" },
        { event: "Credit / loan data", freq: "mensuel", impact: "très élevé" },
        { event: "GDP / retail / FAIF", freq: "régulier", impact: "élevé" },
        { event: "Politburo / stimulus", freq: "événementiel", impact: "extrême" },
      ],
      centralBank: {
        name: "PBOC",
        mandate: "Croissance + stabilité FX / financière",
        tools: "MLF/LPR, RRR, fixing, interventions",
        watch: "Fixing vs mid-market + property easing",
      },
      regime: { type: "Managed float", intervention: "Fréquente", convertibility: "Partielle (CNH plus libre)", notes: "CNH = expression offshore." },
      correlations: [
        { vs: "AUDUSD", relation: "demande Chine", note: "Satellite commodités." },
        { vs: "Copper", relation: "growth China", note: "Risk package." },
        { vs: "USDCNH", relation: "paire cœur", note: "Vs DXY + PBOC." },
      ],
      carry: { long: "CNH vs high-beta si stimulus crédible", short: "Property scare", risk: "Fixing surprise" },
      volatility: { typical: "Gérée onshore", spikes: "Stimulus, géo, Fed" },
      traps: ["Ignorer le fixing", "Trader CNY comme free float"],
      checklist: ["Fixing", "USDCNH", "AUD/Cu", "Property/credit news"],
    }),

    japan: d({
      quote: "JPY",
      role: "Safe haven + carry — BoJ / MoF",
      pairs: {
        majors: ["USDJPY", "EURJPY", "GBPJPY"],
        crosses: ["AUDJPY", "CADJPY", "NZDJPY"],
        related: ["US10Y", "JGB", "BoJ YCC"],
      },
      sessions: {
        best: "Tokyo + Londres ; interventions à tout moment",
        hoursUTC: "Tokyo ~00:00–06:00 UTC + overlaps",
        liquidity: "Très haute USDJPY",
        notes: "MoF checks quand « too fast / too far ».",
      },
      drivers: [
        { name: "US yields", weight: "critique", why: "USDJPY #1." },
        { name: "BoJ policy / YCC", weight: "critique", why: "Regime shift." },
        { name: "Risk / unwind carry", weight: "très haut", why: "JPY bid en stress." },
        { name: "MoF intervention", weight: "élevé", why: "Discontinuité spot." },
        { name: "Inflation JP / wages", weight: "moyen–haut", why: "Normalisation." },
      ],
      calendar: [
        { event: "BoJ decision / outlook", freq: "8×/an", impact: "extrême" },
        { event: "CPI Japan / Tokyo CPI", freq: "mensuel", impact: "très élevé" },
        { event: "US data (via yields)", freq: "continu", impact: "extrême sur USDJPY" },
        { event: "MoF verbal / intervention", freq: "événementiel", impact: "extrême" },
      ],
      centralBank: {
        name: "Bank of Japan",
        mandate: "Stabilité des prix (cible 2 %)",
        tools: "Rates, YCC/JGB, guidance, ETF (legacy)",
        watch: "US 2Y/10Y + ton Ueda + MoF",
      },
      regime: { type: "Float (interventions MoF)", intervention: "Ponctuelle mais réelle", convertibility: "Libre", notes: "Carry global financé en JPY." },
      correlations: [
        { vs: "USDJPY", relation: "yields US", note: "Core." },
        { vs: "AUDJPY", relation: "risk Asia", note: "Baromètre." },
        { vs: "VIX / risk", relation: "JPY haven", note: "Unwind." },
      ],
      carry: { long: "Short JPY / long risk si vol basse", short: "Long JPY en risk-off", risk: "BoJ surprise + MoF" },
      volatility: { typical: "Liquide", spikes: "BoJ, MoF, US CPI" },
      traps: ["Fade intervention MoF", "Ignorer yields US"],
      checklist: ["US yields", "BoJ calendar", "Speed USDJPY", "Risk/vol"],
    }),

    india: d({
      quote: "INR",
      role: "Émergent — RBI gère, IT services, pétrole importé",
      pairs: {
        majors: ["USDINR"],
        crosses: ["EURINR", "GBPINR"],
        related: ["RBI FX reserves", "Brent", "Nifty"],
      },
      sessions: {
        best: "Asie + Londres",
        hoursUTC: "Session Inde / early London",
        liquidity: "Bonne USDINR onshore hours",
        notes: "RBI active sur le dollar — managed.",
      },
      drivers: [
        { name: "RBI / USDINR defense", weight: "critique", why: "Régime géré." },
        { name: "Oil import bill", weight: "très haut", why: "CAD / inflation." },
        { name: "Fed / DXY", weight: "haut", why: "Pression EM." },
        { name: "FII flows / risk", weight: "haut", why: "Equity & bond flows." },
        { name: "CPI / growth IN", weight: "haut", why: "Path RBI." },
      ],
      calendar: [
        { event: "RBI MPC", freq: "bi-mensuel env.", impact: "extrême" },
        { event: "CPI India", freq: "mensuel", impact: "très élevé" },
        { event: "Trade / CAD data", freq: "mensuel", impact: "élevé" },
        { event: "Budget", freq: "annuel", impact: "élevé" },
      ],
      centralBank: {
        name: "RBI",
        mandate: "Inflation + stabilité financière / FX",
        tools: "Repo rate, CRR, interventions USDINR",
        watch: "Oil + FII + Fed",
      },
      regime: { type: "Managed float", intervention: "Fréquente", convertibility: "Partielle (CAD)", notes: "Ne pas trader comme free float." },
      correlations: [
        { vs: "USDINR", relation: "paire cœur", note: "Vs DXY + RBI." },
        { vs: "Brent", relation: "INR soft si oil ↑ souvent", note: "Importateur net." },
      ],
      carry: { long: "INR si RBI restrictive + oil calme", short: "Fed hawkish + oil spike", risk: "Intervention gaps" },
      volatility: { typical: "Modérée (gérée)", spikes: "RBI, Fed, oil, élections" },
      traps: ["Fade RBI trop tôt", "Ignorer oil"],
      checklist: ["USDINR vs fixing/range", "Brent", "RBI", "FII/risk"],
    }),

    indonesia: d({
      quote: "IDR",
      role: "ASEAN — BI, nickel/charbon, flux",
      pairs: {
        majors: ["USDIDR"],
        crosses: [],
        related: ["BI rate", "coal/nickel", "JCI"],
      },
      sessions: {
        best: "Asie",
        hoursUTC: "Session Asie",
        liquidity: "Correcte heures locales",
        notes: "Sensibilité Fed EM + commodités.",
      },
      drivers: [
        { name: "Bank Indonesia", weight: "critique", why: "Rates + FX stability." },
        { name: "Fed / EM flows", weight: "très haut", why: "USDIDR beta." },
        { name: "Commodités", weight: "haut", why: "Export revenues." },
        { name: "Inflation / fiscal", weight: "haut", why: "Credibility." },
      ],
      calendar: [
        { event: "BI rate decision", freq: "mensuel", impact: "extrême" },
        { event: "CPI ID", freq: "mensuel", impact: "très élevé" },
        { event: "Trade balance", freq: "mensuel", impact: "élevé" },
      ],
      centralBank: {
        name: "Bank Indonesia",
        mandate: "Rupiah stability + inflation",
        tools: "BI rate, interventions, macroprudential",
        watch: "Fed path + commodity prices",
      },
      regime: { type: "Managed float", intervention: "Active", convertibility: "Avec frictions", notes: "EM ASEAN classic." },
      correlations: [
        { vs: "USDIDR", relation: "core", note: "Vs DXY." },
        { vs: "AUD / China", relation: "commodités Asie", note: "Spillover." },
      ],
      carry: { long: "IDR si BI hawkish + risk OK", short: "EM risk-off", risk: "Fed surprise" },
      volatility: { typical: "EM", spikes: "BI + Fed" },
      traps: ["Ignorer interventions BI"],
      checklist: ["BI", "DXY", "Commodités", "Risk EM"],
    }),

    vietnam: d({
      quote: "VND",
      role: "Manufacturing hub — SBV, dong géré",
      pairs: {
        majors: ["USDVND"],
        crosses: [],
        related: ["SBV rate", "FDI", "export electronics"],
      },
      sessions: {
        best: "Asie",
        hoursUTC: "Session Asie",
        liquidity: "Modérée / locale",
        notes: "Régime géré — moins de free float trading.",
      },
      drivers: [
        { name: "SBV / bande", weight: "critique", why: "Managed FX." },
        { name: "USD / Fed", weight: "très haut", why: "Pression dépréciation." },
        { name: "FDI / export", weight: "haut", why: "Supply chain Asia." },
        { name: "Chine / risk Asia", weight: "moyen–haut", why: "Corridor régional." },
      ],
      calendar: [
        { event: "SBV policy / FX", freq: "événementiel", impact: "extrême" },
        { event: "Trade / FDI prints", freq: "régulier", impact: "élevé" },
        { event: "Inflation VN", freq: "mensuel", impact: "élevé" },
      ],
      centralBank: {
        name: "State Bank of Vietnam (SBV)",
        mandate: "Stabilité macro / FX",
        tools: "Rates, bande USDVND, réserves",
        watch: "USD strength + export orders",
      },
      regime: { type: "Managed", intervention: "Active", convertibility: "Contrôlée", notes: "Focus macro plus que scalp spot." },
      correlations: [
        { vs: "USDVND", relation: "core", note: "Vs DXY." },
        { vs: "CNH / Asia FX", relation: "régional", note: "Risk Asia." },
      ],
      carry: { long: "Limité / local", short: "—", risk: "Ajustements de bande" },
      volatility: { typical: "Gérée", spikes: "SBV adjust + Fed" },
      traps: ["Traiter comme free float G10"],
      checklist: ["Régime SBV", "DXY", "Export/FDI", "Risk Asia"],
    }),

    thailand: d({
      quote: "THB",
      role: "Tourisme + export — BoT, baht",
      pairs: {
        majors: ["USDTHB"],
        crosses: ["EURTHB", "JPYTHB"],
        related: ["BoT rate", "tourism arrivals", "SET"],
      },
      sessions: {
        best: "Asie",
        hoursUTC: "Session Asie",
        liquidity: "Correcte heures locales",
        notes: "Sensibilité risk Asia + tourisme.",
      },
      drivers: [
        { name: "BoT", weight: "critique", why: "Rates & FX." },
        { name: "Tourism / CAD", weight: "haut", why: "FX inflows." },
        { name: "Fed / DXY", weight: "haut", why: "USDTHB." },
        { name: "Politique intérieure", weight: "moyen–haut", why: "Risk premium." },
      ],
      calendar: [
        { event: "BoT decision", freq: "régulier", impact: "extrême" },
        { event: "CPI TH", freq: "mensuel", impact: "élevé" },
        { event: "Trade / tourism", freq: "régulier", impact: "élevé" },
      ],
      centralBank: {
        name: "Bank of Thailand",
        mandate: "Inflation + stabilité",
        tools: "Policy rate, interventions",
        watch: "Tourism recovery + Fed",
      },
      regime: { type: "Managed float", intervention: "Possible", convertibility: "Avec cadre", notes: "ASEAN FX." },
      correlations: [
        { vs: "USDTHB", relation: "core", note: "Vs DXY." },
        { vs: "Asia EM FX", relation: "risk", note: "Corrélé région." },
      ],
      carry: { long: "THB si BoT restrictive + tourism OK", short: "Risk-off Asia", risk: "Politique" },
      volatility: { typical: "EM Asia", spikes: "BoT + politics" },
      traps: ["Ignorer tourisme / CAD"],
      checklist: ["BoT", "DXY", "Tourism", "Risk Asia"],
    }),

    australia: d({
      quote: "AUD",
      role: "Commodity / China beta — RBA",
      pairs: {
        majors: ["AUDUSD", "EURAUD", "GBPAUD", "AUDJPY"],
        crosses: ["AUDCAD", "AUDNZD", "AUDCHF"],
        related: ["Iron ore", "USDCNH", "RBA rate", "ASX"],
      },
      sessions: {
        best: "Sydney/Tokyo + Londres ; NY pour AUDUSD",
        hoursUTC: "Asie + overlaps",
        liquidity: "Très bonne AUDUSD",
        notes: "Package Chine = fer + CNH + risk.",
      },
      drivers: [
        { name: "Chine / iron ore", weight: "critique", why: "Terms of trade." },
        { name: "Risk-on beta", weight: "très haut", why: "AUD = risk currency." },
        { name: "DXY / Fed", weight: "très haut", why: "AUDUSD." },
        { name: "RBA", weight: "haut", why: "Relative Fed." },
        { name: "Housing / CPI AU", weight: "moyen–haut", why: "Path RBA." },
      ],
      calendar: [
        { event: "RBA decision", freq: "mensuel", impact: "extrême" },
        { event: "CPI Australia", freq: "trim./mensuel", impact: "très élevé" },
        { event: "Employment AU", freq: "mensuel", impact: "très élevé" },
        { event: "China PMI / property", freq: "régulier", impact: "très élevé (indirect)" },
        { event: "Iron ore price", freq: "continu", impact: "élevé" },
      ],
      centralBank: {
        name: "RBA",
        mandate: "Inflation 2–3 %, emploi",
        tools: "Cash rate, guidance",
        watch: "China package + Fed differential",
      },
      regime: { type: "Free float", intervention: "Rare", convertibility: "Libre", notes: "High beta G10." },
      correlations: [
        { vs: "AUDUSD", relation: "inverse DXY + China", note: "Core." },
        { vs: "AUDJPY", relation: "risk Asia", note: "Baromètre." },
        { vs: "Iron ore / CNH", relation: "demande Chine", note: "Package." },
      ],
      carry: { long: "AUD vs JPY si risk-on", short: "China scare + Fed hawkish", risk: "China gap" },
      volatility: { typical: "Plus volatile qu’EUR", spikes: "RBA + China + NFP" },
      traps: ["RBA only without China", "Ignorer iron ore"],
      checklist: ["China/Fe/CNH", "DXY", "RBA pricing", "Risk/vol"],
    }),

    saudi: d({
      quote: "SAR",
      role: "Peg dollar — pétrole OPEC+, Vision 2030",
      pairs: {
        majors: ["USDSAR (≈ peg)"],
        crosses: [],
        related: ["Brent", "OPEC+", "SAMA reserves", "USD rates"],
      },
      sessions: {
        best: "Oil hours + NY (USD rates)",
        hoursUTC: "Peg : peu de « trade » spot vs USD",
        liquidity: "Spot vs USD très serré autour du peg",
        notes: "Le trade utile = oil, USD, risk régional — pas le break du peg au quotidien.",
      },
      drivers: [
        { name: "Peg USD", weight: "critique", why: "SAR suit le dollar." },
        { name: "Oil / OPEC+", weight: "critique", why: "Budget & liquidité régionale." },
        { name: "Fed rates", weight: "très haut", why: "Peg → importe la Fed." },
        { name: "Vision 2030 / fiscal", weight: "moyen", why: "Diversification long terme." },
      ],
      calendar: [
        { event: "OPEC+ meetings", freq: "régulier", impact: "extrême (oil)" },
        { event: "Fed (via peg)", freq: "FOMC", impact: "élevé" },
        { event: "Budget / Aramco news", freq: "événementiel", impact: "élevé" },
      ],
      centralBank: {
        name: "SAMA",
        mandate: "Peg & stabilité monétaire",
        tools: "Peg management, rates alignés USD",
        watch: "Oil + Fed — pas un float SAR",
      },
      regime: { type: "Currency peg (USD)", intervention: "Structurelle", convertibility: "Cadre local", notes: "Trader l’huile et le USD, pas « short SAR » naïf." },
      correlations: [
        { vs: "USD", relation: "peg", note: "SAR ≈ USD." },
        { vs: "Brent", relation: "budget & risk", note: "Spillover FX energy exporters." },
      ],
      carry: { long: "N/A vs USD (peg)", short: "—", risk: "Stress peg (rare) / oil collapse" },
      volatility: { typical: "Spot USDSAR très basse", spikes: "Rumeurs depeg (rares)" },
      traps: ["Trader SAR comme float", "Oublier que Fed = policy importée"],
      checklist: ["Peg intact ?", "Oil/OPEC+", "Fed", "Risk MENA"],
    }),

    algeria: d({
      quote: "DZD",
      role: "Hydrocarbures — dinar géré, Maghreb",
      pairs: {
        majors: ["USDDZD", "EURDZD (selon access)"],
        crosses: [],
        related: ["oil/gas export", "réserves", "budget énergie"],
      },
      sessions: {
        best: "Selon liquidité locale / EUR",
        hoursUTC: "Limitée",
        liquidity: "Faible sur le marché international retail",
        notes: "Focus macro énergie + régime de change.",
      },
      drivers: [
        { name: "Oil & gas revenues", weight: "critique", why: "Budget FX." },
        { name: "Régime de change / Banque d’Algérie", weight: "critique", why: "Managed." },
        { name: "EUR (commerce)", weight: "haut", why: "Partenaire UE." },
        { name: "Inflation / subventions", weight: "haut", why: "Pression sociale & FX." },
      ],
      calendar: [
        { event: "Oil/gas prices", freq: "continu", impact: "extrême" },
        { event: "Budget / réserves", freq: "événementiel", impact: "très élevé" },
        { event: "Décisions change", freq: "événementiel", impact: "extrême" },
      ],
      centralBank: {
        name: "Bank of Algeria",
        mandate: "Stabilité monétaire / change",
        tools: "Taux, gestion dinar, réserves",
        watch: "Hydrocarbures + EUR",
      },
      regime: { type: "Managed", intervention: "Active", convertibility: "Contrôlée", notes: "Pas un G10 liquid." },
      correlations: [
        { vs: "Oil/gas", relation: "revenus FX", note: "Choc énergie." },
        { vs: "EUR", relation: "commerce UE", note: "Corridor Maghreb-EU." },
      ],
      carry: { long: "Limité / local", short: "—", risk: "Ajustement de change" },
      volatility: { typical: "Marché local", spikes: "Ajustements officiels + oil" },
      traps: ["Comparer à un float liquide"],
      checklist: ["Oil/gas", "Régime DZD", "Réserves", "EUR link"],
    }),
  };

  function getDesk(countryId) {
    return DESK[countryId] || null;
  }

  global.FOREX_ATLAS_DESK = DESK;
  global.forexAtlasGetDesk = getDesk;
})(typeof window !== "undefined" ? window : globalThis);
