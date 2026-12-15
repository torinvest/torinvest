"use strict";

/**
 * Module 17 — Chômage, inflation et anticipations
 * Torinvest · L'Intelligence Économique
 */
module.exports = {
  "id": "ie17-chomage-inflation",
  "objectives": [
    "Relier chômage keynésien, rigidités et sous-emploi sans nier le chômage frictionnel / structurel",
    "Présenter la courbe de Phillips originelle et sa version Samuelson–Solow",
    "Introduire la critique des anticipations (Friedman, Phelps) comme contrepoids — pont vers la Partie IV",
    "Expliquer pourquoi la stagflation a ébranlé le Phillips naïf",
    "Présenter Minsky (instabilité financière) comme greffe sur investissement et levier",
    "Traduire u, π et conditions financières en questions de marché conditionnelles"
  ],
  "steps": [
    {
      "title": "Introduction — Au-delà des prix fixes",
      "sub": "Après IS-LM",
      "body": "IS-LM tenait souvent l’inflation hors champ. Or le desk vit sous le régime (croissance, chômage, inflation, bilans). IE17 relie la tradition keynésienne au triangle chômage–inflation–finance : rigidités, Phillips, anticipations, stagflation, Minsky.\n\nMessage Torinvest : le Phillips n’est pas une loi exploitable permanente ; Minsky n’est pas un signal de short quotidien ; le chômage a plusieurs causes. Pluralisme obligatoire — la Partie IV (monétariste) approfondira anticipations et NAIRU.",
      "detail": "",
      "institution": "",
      "error": "Trader un Phillips fixe des années 1960.",
      "example": "",
      "key": "u, π, finance — mécanismes et critiques.",
      "bullets": [
        "Rigidités",
        "Phillips → anticipations",
        "Minsky"
      ],
      "checklist": [
        "IE16 en tête",
        "Je refuse Phillips-loi"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Objectifs d’apprentissage",
      "sub": "Compétences",
      "body": "Vous saurez distinguer types de chômage ; raconter Phillips 1958 et Samuelson–Solow ; énoncer la critique Friedman–Phelps ; définir stagflation comme anomalie pour le trade-off naïf ; résumer hedge/spéculatif/Ponzi chez Minsky ; écrire une note desk u/π/levier.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Histoire intellectuelle + hygiène empirique.",
      "bullets": [
        "Phillips",
        "Anticipations",
        "Minsky"
      ],
      "checklist": [
        "Objectifs lus"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Prérequis",
      "sub": "Demande, IS-LM, données",
      "body": "Prérequis : sous-emploi (IE12–13) ; IS-LM (IE16) ; lecture d’un taux de chômage et d’un IPC. Utile : distinction IPC / PCE / sous-jacent ; taux de participation.",
      "detail": "",
      "institution": "BLS (US) ; Eurostat ; INSEE — séries emploi et prix.",
      "error": "",
      "example": "",
      "key": "Données + modules précédents.",
      "bullets": [
        "u",
        "π",
        "IS-LM"
      ],
      "checklist": [
        "Je définis chômage au sens BLS/BIT",
        "Je définis inflation sous-jacente"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Chômage keynésien et rigidités",
      "sub": "Sous-emploi involontaire",
      "body": "Dans la grille keynésienne / New Keynesian, une partie du chômage peut être involontaire au sens où, aux salaires/prix courants, des travailleurs voudraient travailler davantage mais la demande de travail est insuffisante. Rigidités nominales (contrats, menus costs, normes) et frictions réelles ralentissent l’ajustement.\n\nAutres composantes : frictionnel (recherche), structurel (mismatch compétences/régions), saisonnier. Un taux de chômage unique mélange ces objets. Okun relie variations de chômage et de produit (Okun’s law) — relation empirique approximative, pas une identité.\n\nCritique : mesurer le « bon » plein emploi / NAIRU est fragile ; les Autrichiens insistent sur les distorsions de salaires réels et de structure ; les classiques soulignent les choix intertemporels.\n\nIndicateurs utiles au diagnostic : U3 vs U6 (US), sous-emploi, durée du chômage, taux de postes vacants (JOLTS aux US), enquêtes de difficultés de recrutement. Un u bas avec vacances élevées et salaires accélérés ne se lit pas comme un pur déficit de G. Un u haut avec vacances basses et capacités oisives soutient davantage un récit de demande.",
      "detail": "Arthur Okun — relation empirique chômage / output gap popularisée dans les années 1960.",
      "institution": "",
      "error": "Attribuer tout le chômage à un déficit de G.",
      "example": "u↑ avec capacités oisives et π basse → récit demande plus plausible que si u↑ et π↑ avec goulots.",
      "key": "Chômage multiple ; rigidités = canal possible.",
      "bullets": [
        "Involontaire",
        "Frictionnel/structurel",
        "Okun"
      ],
      "checklist": [
        "3 types nommés",
        "Diagnostic offre/demande"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Phillips 1958 et Samuelson–Solow",
      "sub": "Le trade-off naïf",
      "body": "A. W. Phillips (Economica, 1958) documente une relation empirique négative entre chômage et variation des salaires nominaux sur données UK longues. Samuelson et Solow popularisent aux US un trade-off chômage–inflation utilisable pour la policy : accepter un peu plus d’inflation pour moins de chômage, ou l’inverse.\n\nCe Phillips « naïf » devient un outil de policy des années 1960. Il suppose une relation stable — hypothèse que les années 1970 vont casser.\n\nPour le cours : connaissez l’origine empirique et l’usage politique ; ne le brandissez pas comme menu permanent.",
      "detail": "",
      "institution": "Economica 1958 ; American Economic Review (Samuelson–Solow, 1960) sur le menu policy.",
      "error": "Présenter le trade-off 1960 comme toujours exploitable.",
      "example": "",
      "key": "Phillips originel = empirique + menu policy — stabilité non garantie.",
      "bullets": [
        "Phillips salaires",
        "Samuelson–Solow inflation",
        "Stabilité ?"
      ],
      "checklist": [
        "Je date 1958",
        "Je nomme le risque d’instabilité"
      ],
      "schema": "phillips-naive",
      "readMin": 6
    },
    {
      "title": "Anticipations — Friedman et Phelps",
      "sub": "Contrepoids majeur",
      "body": "Friedman (AER, 1968) et Phelps argumentent que le trade-off naïf ignore les anticipations. À long terme, tenter d’acheter du chômage bas par de l’inflation surprise ne marche que tant que les anticipations n’ont pas ajusté ; ensuite on revient vers un chômage « naturel » (concept) avec inflation plus haute. Court terme : illusions nominales / contrats peuvent créer un trade-off temporaire.\n\nC’est un pilier du tournant monétariste / New Classical — détaillé en Partie IV. Dès IE17, retenez : un Phillips sans anticipations est incomplet.\n\nNew Keynesians intègrent ensuite un Phillips New Keynesian avec anticipations et rigidités — autre objet que 1958.",
      "detail": "« Taux de chômage naturel » / NAIRU : concepts opérationnels débattus et difficilement observables en temps réel.\n\nFormulation pédagogique du long terme vertical : une fois π^e ajustée, accélérer la demande nominale ne réduit plus u sous u* ; cela accélère π. Le court terme peut rester négativement incliné. Les débats portent sur la vitesse d’ajustement des anticipations (adaptatives vs rationnelles) et sur la stabilité de u* — objets centraux de la Partie IV.",
      "institution": "",
      "error": "Croire que Friedman « abolit » tout effet de court terme de la demande.",
      "example": "Surprise d’inflation peut baisser u temporairement — puis les anticipations rattrapent (hypothèse).",
      "key": "Anticipations = borne au trade-off exploitable.",
      "bullets": [
        "Court vs long terme",
        "Naturel / NAIRU",
        "Pont Partie IV"
      ],
      "checklist": [
        "Je reformule Friedman 1968",
        "Je distingue court/long"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Stagflation des années 1970",
      "sub": "Le choc pour le menu",
      "body": "Faits stylisés : chocs pétroliers, hausse simultanée de l’inflation et du chômage dans plusieurs économies avancées — combinaison incompatible avec un trade-off naïf stable « plus d’inflation = moins de chômage ».\n\nLectures : chocs d’offre ; dérive des anticipations ; erreurs de policy monétaire ; rigidités. Le keynésianisme de synthèse perd de la crédibilité politique ; monétarisme et plus tard New Keynesians / règles gagnent du terrain.\n\nLeçon Torinvest : toujours tester si le choc est demande ou offre avant d’invoquer Phillips.\n\nLecture Torinvest de 1973–81 : d’abord faits (prix du pétrole, π, u, politique monétaire). Ensuite hypothèses. Évitez le slogan « Keynes est mort en 1973 » : des branches New Keynesians renaissent précisément pour répondre à la critique tout en gardant des frictions. Évitez aussi « la stagflation prouve que seule l’offre compte » : les erreurs monétaires font partie du dossier historiographique.",
      "detail": "",
      "institution": "Séries historiques Fed / BLS / OECD sur π et u des années 1970.",
      "error": "Dire que la stagflation « réfute Keynes » en bloc sans nuance de branche.",
      "example": "1974–75 : u↑ et π↑ — menu Samuelson–Solow naïf en panne.",
      "key": "Stagflation = alerte offre + anticipations.",
      "bullets": [
        "Chocs pétrole",
        "Trade-off cassé",
        "Recomposition des écoles"
      ],
      "checklist": [
        "Je définis stagflation",
        "Je cite offre vs demande"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "New Keynesians et rigidités modernes",
      "sub": "Après la critique",
      "body": "Plutôt que d’abandonner la demande, les New Keynesians bâtissent des modèles à microfondations où prix/salaires stickiness (Calvo, etc.) créent des effets réels de politique monétaire à court terme, avec Phillips anticipations. C’est le cœur de beaucoup de modèles de BC.\n\nLimites : dépendance aux frictions choisies ; critiques sur l’adéquation aux crises financières ; complexité DSGE. Ce n’est ni la GT ni le Phillips 1958.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "NK = rigidités + anticipations ; pas GT.",
      "bullets": [
        "Stickiness",
        "Phillips NK",
        "Limites DSGE"
      ],
      "checklist": [
        "Je situe NK vs synthèse 1960",
        "Je cite une limite"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Minsky — instabilité financière",
      "sub": "Levier et régimes de financement",
      "body": "Hyman Minsky : durant les phases tranquilles, les agents et banques acceptent plus de levier ; on passe de financement hedge (cash-flows couvrent dettes) à spéculatif (couvrent intérêts, roulent le principal) puis Ponzi (dépend de la hausse d’actifs / nouveau crédit). Un retournement de prix d’actifs ou de crédit déclenche désendettement, chute de I et de la demande.\n\nAprès 2008, « moment Minsky » devient un cliché — utile s’il s’accompagne de données de levier, de spreads, de maturités ; nuisible s’il remplace l’analyse.\n\nLien keynésien : I et anticipations restent centraux, mais le canal est explicitement financier.\n\nProxies minksyens concrets : dette privée/PIB, part des covenant-lite loans, valorisation immobilière vs revenus, durée moyenne des maturités, dépendance au financement court (wholesale). Aucun proxy seul ne « prouve » Ponzi ; le faisceau compte. Reliez à IE11 (spreads) et IE10 (aléa moral) pour la couche AT.",
      "detail": "",
      "institution": "Minsky — Can \"It\" Happen Again? ; Stabilizing an Unstable Economy.",
      "error": "Crier Minsky à chaque correction de 2 % du S&P.",
      "example": "2007–09 : levier immobilier + wholesale funding — faisceau minksyen plausible parmi d’autres lectures.",
      "key": "Minsky = endogénéité de la fragilité ; exiger des proxies de levier.",
      "bullets": [
        "Hedge / spéculatif / Ponzi",
        "Lien I",
        "Proxies"
      ],
      "checklist": [
        "3 régimes définis",
        "Proxies listés"
      ],
      "schema": "minsky-regimes",
      "readMin": 7
    },
    {
      "title": "Déflation par la dette — lien Fisher / Minsky / Keynes",
      "sub": "Spirales",
      "body": "Irving Fisher (1933) sur la déflation par la dette : baisses de prix ↑ fardeau réel des dettes → défauts → nouvelle contraction. Des keynésiens et minksyens retrouvent des spirales proches (demande ↓, bilans ↓). Contrepoints monétaires : éviter l’effondrement monétaire (Friedman–Schwartz).\n\nPour le desk : inflation trop basse + levier élevé ≠ simple « bonne nouvelle de pouvoir d’achat ».",
      "detail": "Fisher 1933 est antérieur à la GT mais dialogue avec les problèmes de Dépression.",
      "institution": "",
      "error": "Célébrer toute désinflation indépendamment du levier.",
      "example": "",
      "key": "Prix ↓ + dettes nominales = risque de spirale.",
      "bullets": [
        "Fisher",
        "Bilans",
        "Demande"
      ],
      "checklist": [
        "Je reformule dette-déflation",
        "Je croise avec levier"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Application marchés — emploi, inflation, crédit",
      "sub": "Faisceau",
      "body": "NFP / chômage / salaires : surprise demande vs offre de travail. IPC / PCE : surprise inflation — réaction MP (IS-MP). Spreads / levier : couche Minsky.\n\nScénario : u↓ et π↑ en surchauffe → resserrement, pression duration ; u↑ et π↓ → récit demande, support possible duration — sauf stress crédit. u↑ et π↑ → stagflationnaire, mauvais pour classique 60/40.\n\nToujours invalidations et lecture AT/monétaire en parallèle.",
      "detail": "Matrice desk rapide : (u↓ π↓) goldilocks fragile ; (u↓ π↑) surchauffe / resserrement ; (u↑ π↓) demande faible / pivot possible ; (u↑ π↑) stagflationnaire / mauvais pour les playbooks 60/40. Ajoutez toujours la colonne crédit (spreads) comme cinquième état.",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Matrice u×π×crédit.",
      "bullets": [
        "NFP",
        "IPC",
        "Spreads"
      ],
      "checklist": [
        "Matrice 2×2 u×π",
        "Couche crédit"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Limites et critiques du module",
      "sub": "Obligatoires",
      "body": "Phillips instable ; NAIRU inobservable ; chômage multifactoriel ; Minsky difficile à timer ; NK frictions ad hoc ; chocs d’offre négligés par récits de demande ; critique AT des salaires et du crédit ; monétarisme sur M et anticipations.\n\nIE17 est un carrefour — pas une chapelle.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Carrefour critique.",
      "bullets": [
        "Instabilité Phillips",
        "Timer Minsky",
        "Offre"
      ],
      "checklist": [
        "4 critiques",
        "Pont Partie IV noté"
      ],
      "schema": "",
      "readMin": 4
    },
    {
      "title": "Erreurs fréquentes",
      "sub": "Pièges",
      "body": "(1) Phillips-loi. (2) Tout chômage = manque de G. (3) Stagflation « tue » tout Keynes. (4) Minsky = signal permanent. (5) Ignorer anticipations. (6) Confondre IPC headline et sous-jacent sans motif. (7) Oublier le crédit.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Anti-pièges.",
      "bullets": [
        "Anticipations",
        "Offre",
        "Levier"
      ],
      "checklist": [
        "7 OK"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Transition — Application marchés (IE18)",
      "sub": "Pont",
      "body": "IE18 operationalise la grille keynésienne sur NFP, PMI, consommation, impulse budgétaire — dashboard et invalidations.\n\nQuestion guide : « Quel faisceau de données ferait basculer mon récit de demande vers un récit d’offre ou de Minsky ? »",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "De la théorie au blotter keynésien.",
      "bullets": [
        "NFP/PMI",
        "Dashboard",
        "Rivales"
      ],
      "checklist": [
        "IE17 objectifs OK"
      ],
      "schema": "",
      "readMin": 3
    }
  ],
  "practice": [
    {
      "q": "Le Phillips « naïf » des années 1960 suggérait surtout :",
      "options": [
        "Une relation stable exploitable chômage–inflation",
        "Que l’inflation n’existe pas",
        "Que Minsky est faux",
        "Que IS = LM"
      ],
      "answer": 0,
      "explain": "Menu policy — stabilité ensuite contestée."
    },
    {
      "q": "Friedman 1968 insiste surtout sur :",
      "options": [
        "L’abolition du court terme",
        "Le rôle des anticipations et les limites du trade-off permanent",
        "L’interdiction du chômage frictionnel",
        "La vérité du triangle de Hayek"
      ],
      "answer": 1,
      "explain": "Anticipations et naturel de long terme."
    },
    {
      "q": "Un régime de financement « Ponzi » chez Minsky signifie surtout :",
      "options": [
        "Cash-flows couvrent aisément capital et intérêts",
        "Le service de la dette dépend de hausses d’actifs / nouveau crédit",
        "L’absence totale de dette",
        "Un multiplicateur k=1"
      ],
      "answer": 1,
      "explain": "Fragilité maximale dans la typologie."
    }
  ],
  "quiz": [
    {
      "q": "Phillips (1958) porte initialement sur :",
      "options": [
        "Le cours de l’or",
        "Chômage et variation des salaires nominaux (UK)",
        "La règle de Taylor",
        "Le Bitcoin"
      ],
      "answer": 1,
      "explain": "Article Economica 1958.",
      "wrongExplain": "Pas Taylor ni crypto."
    },
    {
      "q": "La stagflation désigne surtout :",
      "options": [
        "u bas et π basse seulement",
        "Coexistence de chômage élevé et d’inflation élevée",
        "Un excédent budgétaire",
        "Une LM verticale par définition"
      ],
      "answer": 1,
      "explain": "Anomalie pour le trade-off naïf.",
      "wrongExplain": "Pas u bas / π basse."
    },
    {
      "q": "Okun’s law relie approximativement :",
      "options": [
        "Or et pétrole seulement",
        "Variations de chômage et de produit / output gap",
        "IS et le change fixe",
        "PMC et m"
      ],
      "answer": 1,
      "explain": "Relation empirique approximative.",
      "wrongExplain": "Pas or/pétrole."
    },
    {
      "q": "Le NAIRU / chômage naturel est :",
      "options": [
        "Exactement observable chaque mois sans erreur",
        "Un concept / estimation fragile de long terme",
        "Égal au NFP",
        "Interdit en théorie"
      ],
      "answer": 1,
      "explain": "Inobservable parfaitement en temps réel.",
      "wrongExplain": "Ce n’est pas le NFP."
    },
    {
      "q": "New Keynesian Phillips curve intègre surtout :",
      "options": [
        "L’absence d’anticipations",
        "Anticipations et rigidités de prix",
        "La praxéologie",
        "L’étalon-or"
      ],
      "answer": 1,
      "explain": "NK = anticipations + stickiness.",
      "wrongExplain": "Pas praxéologie."
    },
    {
      "q": "Chez Minsky, le passage hedge → Ponzi décrit :",
      "options": [
        "Une baisse obligatoire d’impôts",
        "Une montée endogène de la fragilité financière",
        "La loi de Say",
        "Une identité Eurostat"
      ],
      "answer": 1,
      "explain": "Instabilité financière endogène.",
      "wrongExplain": "Pas une identité."
    },
    {
      "q": "Déflation par la dette (Fisher) souligne que :",
      "options": [
        "Baisser les prix est toujours bénin si on a des dettes",
        "La baisse des prix alourdit le fardeau réel des dettes nominales",
        "Les dettes sont toujours en termes réels indexés",
        "π ne compte jamais"
      ],
      "answer": 1,
      "explain": "Fardeau réel ↑.",
      "wrongExplain": "Les dettes nominales ne s’indexent pas automatiquement."
    },
    {
      "q": "Avant d’invoquer un Phillips de demande, Torinvest demande de :",
      "options": [
        "Ignorer l’IPC",
        "Tester chocs d’offre / goulots / anticipations",
        "Fixer u=0",
        "Supprimer les spreads"
      ],
      "answer": 1,
      "explain": "Diagnostic d’offre.",
      "wrongExplain": "L’IPC compte."
    },
    {
      "q": "IE18 portera sur :",
      "options": [
        "L’application keynésienne aux marchés (NFP, PMI, conso)",
        "Uniquement Human Action",
        "Le lab quant final",
        "La seule MV=PY"
      ],
      "answer": 0,
      "explain": "Clôture Partie III.",
      "wrongExplain": "Hors sujet."
    }
  ],
  "review": {
    "title": "Fiche révision — Chômage, inflation, anticipations",
    "bullets": [
      "Chômage multifactoriel + rigidités",
      "Phillips 1958 / Samuelson–Solow",
      "Friedman–Phelps : anticipations",
      "Stagflation = offre + anticipations",
      "NK Phillips ≠ 1958",
      "Minsky : hedge/spéculatif/Ponzi",
      "Fisher dette-déflation",
      "Suite IE18 marchés"
    ]
  },
  "glossary": [
    {
      "term": "Courbe de Phillips",
      "def": "Relation empirique / théorique entre chômage (ou output gap) et inflation / salaires — forme et stabilité débattues."
    },
    {
      "term": "Stagflation",
      "def": "Conjonction d’inflation élevée et de stagnation / chômage élevé."
    },
    {
      "term": "NAIRU",
      "def": "Taux de chômage non accélérateur de l’inflation — estimation fragile."
    },
    {
      "term": "Chômage involontaire (sens pédagogique keynésien)",
      "def": "Situation où des agents voudraient travailler au salaire courant mais ne trouvent pas d’emploi faute de demande."
    },
    {
      "term": "Okun’s law",
      "def": "Régularité empirique reliant chômage et écart de produit."
    },
    {
      "term": "Financement hedge / spéculatif / Ponzi (Minsky)",
      "def": "Typologie de fragilité croissante des structures de dette."
    },
    {
      "term": "Déflation par la dette",
      "def": "Spirale où la baisse des prix alourdit les dettes réelles et amplifie défauts et contraction (Fisher)."
    }
  ],
  "sources": [
    "A. W. Phillips — The Relation between Unemployment and the Rate of Change of Money Wage Rates in the United Kingdom, 1861–1957 (Economica, 1958)",
    "Paul A. Samuelson & Robert M. Solow — Analytical Aspects of Anti-Inflation Policy (AER, 1960)",
    "Milton Friedman — The Role of Monetary Policy (AER, 1968)",
    "Edmund Phelps — travaux sur Phillips et anticipations (années 1960–70)",
    "Arthur M. Okun — travaux sur le lien chômage / output (années 1960)",
    "Hyman P. Minsky — Can \"It\" Happen Again? (1982) ; Stabilizing an Unstable Economy (1986)",
    "Irving Fisher — The Debt-Deflation Theory of Great Depressions (Econometrica, 1933)",
    "BLS / Eurostat / INSEE — statistiques de chômage et de prix"
  ],
  "schemas": [
    {
      "id": "phillips-naive",
      "title": "Phillips naïf",
      "caption": "Trade-off u–π des années 1960 — stabilité non garantie."
    },
    {
      "id": "phillips-expectations",
      "title": "Phillips et anticipations",
      "caption": "Déplacement avec anticipations ; long terme vertical (schéma pédagogique)."
    },
    {
      "id": "minsky-regimes",
      "title": "Régimes Minsky",
      "caption": "Hedge → spéculatif → Ponzi."
    }
  ]
};
