"use strict";

/**
 * Module 18 — Application keynésienne aux marchés
 * Torinvest · L'Intelligence Économique
 */
module.exports = {
  "id": "ie18-keynes-marches",
  "objectives": [
    "Traduire la grille keynésienne (demande, multiplicateur, budget, IS-MP, Phillips/Minsky) en questions de marché",
    "Lire NFP, PMI, consommation et impulse budgétaire comme faisceaux — sans signal automatique",
    "Construire un mini-dashboard « K » (demande, output gap proxies, policy mix, levier)",
    "Comparer systématiquement une lecture K à une lecture AT / monétaire sur le même fait",
    "Formuler scénarios equities / rates / FX avec invalidations",
    "Clôturer la Partie III sans dogmatisme avant la Partie IV monétariste"
  ],
  "steps": [
    {
      "title": "Introduction — Du modèle au blotter",
      "sub": "Clôture de la Partie III",
      "body": "IE12–IE17 ont construit une boîte à outils : demande effective, multiplicateur, budget, IS-LM/IS-MP, Phillips, Minsky. IE18 demande : que fait-on de tout cela sur un desk ? Réponse Torinvest : des questions, des régimes, des invalidations — pas une religion « long cycliques parce que Keynes ».\n\nCe module applique la grille à NFP, PMI, consommation, impulses budgétaires, et propose un mini-dashboard. Chaque application reste concurrente d’autres lectures (AT IE11, monétariste à venir IE24).",
      "detail": "",
      "institution": "",
      "error": "Transformer IE18 en watchlist unique non falsifiable.",
      "example": "« PMI new orders ↓ » = vigilance demande — pas short automatique du S&P.",
      "key": "Grille de questions > dogme d’allocation.",
      "bullets": [
        "NFP / PMI / conso",
        "Budget",
        "Dashboard + rivales"
      ],
      "checklist": [
        "Je sais que IE18 clôt la Partie III",
        "Je refuse le portefeuille théologique"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Objectifs d’apprentissage",
      "sub": "Compétences desk",
      "body": "Vous saurez poser six questions keynésiennes sur un régime ; lire une surprise NFP/PMI avec rivales ; estimer qualitativement un impulse budgétaire ; remplir un dashboard K ; écrire une note « K vs AT vs monétaire » en une page ; lister invalidations.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Note macro conditionnelle.",
      "bullets": [
        "Questions",
        "Faisceaux",
        "Comparaison"
      ],
      "checklist": [
        "Objectifs lus",
        "IE11 méthode comparative rappelée"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Prérequis",
      "sub": "Toute la Partie III",
      "body": "Prérequis : IE12–IE17 ; vocabulaire de marché (courbe des taux, spreads, indices cycliques/défensifs). Si multiplicateur ou trappe flous, revisitez IE14–IE16 avant de « trader » le narratif.",
      "detail": "",
      "institution": "",
      "error": "Sauter ici pour les « tips NFP » seulement.",
      "example": "",
      "key": "Partie III entière = prérequis.",
      "bullets": [
        "Demande / k",
        "IS-MP",
        "Minsky"
      ],
      "checklist": [
        "Je définis demande effective",
        "Je définis trappe"
      ],
      "schema": "",
      "readMin": 4
    },
    {
      "title": "Six questions keynésiennes pour un régime",
      "sub": "Checklist permanente",
      "body": "(1) Y est-il sous potentiel (capacités, chômage, goulots) ? (2) La demande privée (C, I) accélère-t-elle ou se contracte-t-elle — avec quelles données ? (3) Quel est l’impulse budgétaire (automatique vs discrétionnaire) ? (4) Où est la MP (taux réels, ZLB, QT/QE) ? (5) Les anticipations d’inflation sont-elles ancrées ? (6) Le levier / crédit montre-t-il une fragilité minksyenne ?\n\nChaque réponse doit citer une série. Sinon ce n’est que du mood.\n\nSi trois réponses sur six sont « données manquantes », votre lecture K est prématurée — dites-le.\n\nComment documenter : pour (1) utilisez u, capacity utilization, indices de goulots (ex. enquêtes). Pour (2) retail, PCE, capex, PMI new orders. Pour (3) soldes et tables de mesures. Pour (4) taux réel approx (nominal − inflation sous-jacente ou BEI), forward guidance. Pour (5) enquêtes de consommateurs / professionnels et BEI. Pour (6) crédit et spreads. La discipline de la citation de série est la même qu’en IE11.",
      "detail": "Ces questions recoupent IE13–IE17 : IE18 les operationalise.",
      "institution": "",
      "error": "Répondre aux six sans ouvrir un seul graphique.",
      "example": "",
      "key": "Six questions + données + invalidation globale.",
      "bullets": [
        "Output gap proxies",
        "C/I",
        "Policy mix",
        "Levier"
      ],
      "checklist": [
        "J’applique les 6 questions à aujourd’hui",
        "J’ajoute une invalidation"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "NFP et marché du travail",
      "sub": "Emploi comme thermomètre de demande — et d’offre",
      "body": "Nonfarm payrolls (BLS), taux de chômage, salaires horaires, taux d’activité : surprises vs consensus meuvent taux et risk assets parce qu’elles révisent la demande et la réaction MP.\n\nLecture K : NFP fort + salaires ↑ en sous-emploi résiduel peut signaler demande robuste → IS droite → MP plus restrictive (IS-MP). Lecture offre : participation, immigration, productivité — un marché du travail « tendu » peut être plus offre que demande. Lecture AT : regarder aussi le crédit qui finance l’emploi cyclique.\n\nProcédure : surprise → hypothèses → réaction courbe → invalidation (révision, grève, bruit saisonnier).\n\nMicrostructure utile (sans en faire un module) : le NFP agite les futures de taux dans la seconde ; votre thèse macro, elle, se construit sur la révision des deux prochains mois et la réaction de la Fed funds path. Séparez horizon intraday et horizon de régime — confusion classique des débutants.",
      "detail": "",
      "institution": "U.S. Bureau of Labor Statistics — Employment Situation.",
      "error": "Trader le headline NFP sans salaires ni révisions.",
      "example": "NFP +200k vs +180k attendu avec salaires faibles ≠ même story qu’avec salaires +0,5 % m/m.",
      "key": "NFP = faisceau emploi ; demande et offre coexistent.",
      "bullets": [
        "Surprise",
        "Salaires",
        "MP"
      ],
      "checklist": [
        "Checklist NFP écrite",
        "Rivale offre notée"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "PMI et enquêtes de demande",
      "sub": "New orders, emploi, prix",
      "body": "PMI / ISM (manufacturier, services) : new orders comme proxy de demande anticipée des firmes ; employment ; prices paid comme tension. Au-dessus/en-dessous de 50 = expansion/contraction d’enquête — pas du PIB.\n\nLecture K : new orders ↓ → vigilance I et Y. Limites : échantillon, exportations, stocks, bruit. Croisez avec commandes de biens durables, crédit, hard data.\n\nErreur : traiter un PMI à 49,7 comme preuve de récession officielle.",
      "detail": "",
      "institution": "ISM (US) ; S&P Global PMI ; enquêtes INSEE / Banques centrales.",
      "error": "Égaler PMI et compte national.",
      "example": "",
      "key": "PMI = enquête ; croiser hard data.",
      "bullets": [
        "New orders",
        "50",
        "Hard data"
      ],
      "checklist": [
        "Je liste 2 hard data de croisement",
        "Je définis le seuil 50"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Consommation, épargne, crédit aux ménages",
      "sub": "Pilier C",
      "body": "Ventes au détail, conso réelle des comptes, taux d’épargne, crédit revolving, confiance : faisceau C. Lecture K : C robuste soutient Y ; désépargne + crédit peut signaler fragilité future ; hausse d’épargne + I faible évoque paradoxe (IE13) en sous-emploi.\n\nRivales : chocs de prix de l’énergie (pouvoir d’achat), richesse immobilière/actions, offre de biens. Ne concluez pas sur la seule confiance.",
      "detail": "",
      "institution": "BEA (Personal Income & Outlays) ; Census retail sales.",
      "error": "Signal risk-on sur hausse de confiance isolée.",
      "example": "",
      "key": "Faisceau C + crédit + rivales.",
      "bullets": [
        "Retail / PCE",
        "Épargne",
        "Crédit"
      ],
      "checklist": [
        "4 séries C listées",
        "1 rivale prix/énergie"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Impulse budgétaire et calendrier",
      "sub": "G dans le blotter",
      "body": "Reprenez la checklist IE15 : composition, lags, automatique vs discrétionnaire, régime monétaire. Sur les marchés : annonces de plans, votes, plafonds de dette US, règles européennes, décaissements d’investissement public.\n\nScénarios : stimulus crédible en sous-emploi → cycliques / rates ↑ possibles ; confrontation plafond de dette → risk-off / volatilité rates ; austérité forcée sous stress → spreads.\n\nInvalidation : non-exécution, jurisprudence politique, offset MP.",
      "detail": "Aux États-Unis, les épisodes de debt ceiling ont montré des effets sur T-bills courts, cash management du Trésor, et parfois risk assets. Ce n’est pas un multiplicateur ; c’est un risque opérationnel et politique. En Europe, les annonces de cadre budgétaire ou de dettes communes (selon les périodes) déplacent les narratifs de spreads — toujours lire le texte juridique / communiqué BCE en regard.",
      "institution": "",
      "error": "Acheter l’indice sur le mot « plan ».",
      "example": "",
      "key": "Budget = chronogramme + MP.",
      "bullets": [
        "Annonce vs cash",
        "Spreads",
        "Offset"
      ],
      "checklist": [
        "Un impulse en cours cartographié",
        "Invalidation"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Mini-dashboard « K »",
      "sub": "Ce que vous suivez chaque semaine",
      "body": "Bloc demande : PMI new orders, retail, capex proxies, export orders. Bloc capacité : u, U6, capacity utilization, goulots enquêtes. Bloc prix : IPC/PCE core, anticipations (surveys / market). Bloc policy : taux réel approx, bilan BC, impulse budgétaire qualitatif. Bloc Minsky : crédit privé, spreads IG/HY, leverage loans, delinquencies.\n\nLivrable hebdo : 10 lignes « régime + 2 scénarios + invalidation » — pas 40 slides.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Dashboard court > encyclopédie.",
      "bullets": [
        "5 blocs",
        "10 lignes",
        "Invalidation"
      ],
      "checklist": [
        "Dashboard template créé",
        "Première semaine remplie"
      ],
      "schema": "dashboard-keynes",
      "readMin": 6
    },
    {
      "title": "Comparaison K vs AT vs monétaire",
      "sub": "Même fait, trois grilles",
      "body": "Exemple : crédit immobilier chaud + taux bas + emploi fort. Lecture K : demande et I logement soutiennent Y ; risque de surchauffe π → MP. Lecture AT : malinvestment / durée / Cantillon — vigilance structure. Lecture monétaire : impulsions M / taux réels / crédibilité de l’ancre π.\n\nExercice obligatoire de fin de Partie III : une page sur un fait contemporain avec trois colonnes. C’est la méthode qui préparera IE25.\n\nModèle de page comparative (à réutiliser en IE25) :\nFait : …\nDonnées : …\nLecture K : mécanisme + implication assets\nLecture AT : mécanisme + implication assets\nLecture monétaire : mécanisme + implication assets\nCommun : …\nCe qui départagerait : … (prochaine publication / seuil de spread / décision BC)",
      "detail": "",
      "institution": "",
      "error": "Choisir la grille qui flatte votre portefeuille déjà ouvert.",
      "example": "",
      "key": "Trois colonnes > une chapelle.",
      "bullets": [
        "Fait unique",
        "3 lectures",
        "Commun (levier ?)"
      ],
      "checklist": [
        "Page comparative rédigée",
        "Point commun identifié"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Scénarios equities / rates / FX",
      "sub": "Conditionnels",
      "body": "Demande forte + MP derrière la courbe : cycliques, steepener ou bear steepening selon π, FX devise selon différentiels. Demande faible + ZLB : duration, qualité, budget devient narratif dominant. Stagflationnaire : cash/réels relatifs, difficile pour 60/40 classique. Stress minksyen : credit first, puis equities, flight-to-quality rates.\n\nChaque scénario porte une invalidation datée (chiffre, spread, décision BC).",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Scénario = if/then + invalidation.",
      "bullets": [
        "4 régimes",
        "Assets",
        "Invalidations"
      ],
      "checklist": [
        "4 régimes × assets table",
        "Invalidations"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Limites de l’application keynésienne aux marchés",
      "sub": "Obligatoires",
      "body": "(1) Sur-pondération de la demande. (2) Sous-estimation de l’offre et de la géopolitique. (3) Multiplicateurs mal calibrés. (4) Timer Minsky. (5) Anachronisme IS-LM. (6) Biais de confirmation sur NFP. (7) Ignorance de la microstructure et du positionnement (hors scope IE mais réel en desk).\n\nLa Partie IV ajoutera une hygiène monétaire plus stricte ; la Partie V croisera tout.",
      "detail": "Emportez aussi l’humilité : la Partie III n’épuise pas la macro. Les chaînes d’offre, la démographie, la géopolitique énergétique, et la réglementation bancaire (Bâle) pèsent hors label d’école. Un desk robuste empile sans croire qu’une étiquette suffit.",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Application ≠ vérité.",
      "bullets": [
        "Offre",
        "Timer",
        "Microstructure"
      ],
      "checklist": [
        "5 limites",
        "Pont IE19 noté"
      ],
      "schema": "",
      "readMin": 4
    },
    {
      "title": "Erreurs fréquentes + synthèse Partie III",
      "sub": "Clôture",
      "body": "Pièges IE18 : signal automatique ; dashboard trop long ; une seule école ; oublier MP ; moraliser le budget.\n\nSynthèse Partie III à emporter : demande effective conditionnelle ; k contextuel ; budget ⊗ monnaie ; IS-LM/IS-MP comme cartes ; Phillips avec anticipations ; Minsky avec proxies ; pluralisme avec AT.\n\nVous n’êtes pas « keynésien » : vous savez parler keynésien.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Parler keynésien ≠ être keynésien.",
      "bullets": [
        "Outils",
        "Critiques",
        "Pluralisme"
      ],
      "checklist": [
        "Synthèse 7 points écrite",
        "Identité d’école refusée"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Transition — Vers le monétarisme (IE19)",
      "sub": "Pont Partie IV",
      "body": "IE19 ouvre l’école monétariste : Fisher, Friedman, stagflation, MV=PY. Vous n’abandonnez pas la grille K : vous ajoutez une grille centrée sur monnaie, inflation et règles.\n\nQuestion guide : « Quel fait des années 1970 ou de 2021–23 chaque école éclaire-t-elle le mieux — et lequel laisse-t-elle dans l’ombre ? »",
      "detail": "",
      "institution": "",
      "error": "Entrer en Partie IV pour « détruire » Keynes ou pour l’oublier.",
      "example": "",
      "key": "Empilement de grilles, pas remplacement cultuel.",
      "bullets": [
        "Friedman",
        "MV=PY",
        "Anticipations"
      ],
      "checklist": [
        "Posture pluraliste pour IE19",
        "Partie III auto-évaluée"
      ],
      "schema": "",
      "readMin": 4
    }
  ],
  "practice": [
    {
      "q": "Un PMI manufacturier à 49,5 signifie surtout :",
      "options": [
        "Une récession NBER officielle",
        "Une enquête signalant une légère contraction d’activité perçue — à croiser",
        "Que k=0",
        "Que la BC doit forcément faire du QE"
      ],
      "answer": 1,
      "explain": "Seuil 50 d’enquête ≠ chronologie NBER."
    },
    {
      "q": "Quelle question appartient au checklist keynésien Torinvest ?",
      "options": [
        "Le prix de l’or est-il une identité ?",
        "Y est-il sous potentiel et que font C/I, budget, MP, levier ?",
        "La praxéologie interdit-elle le NFP ?",
        "IS-LM est-il un ordre de Bourse ?"
      ],
      "answer": 1,
      "explain": "Six questions de régime."
    },
    {
      "q": "Face à un NFP fort, la bonne hygiène est :",
      "options": [
        "Long S&P automatique",
        "Séparer surprise, salaires, offre de travail, réaction MP, invalidations",
        "Ignorer les salaires",
        "Conclure que Minsky est réfuté"
      ],
      "answer": 1,
      "explain": "Faisceau + rivales + MP."
    }
  ],
  "quiz": [
    {
      "q": "Le mini-dashboard K doit surtout être :",
      "options": [
        "Une encyclopédie de 200 séries sans conclusion",
        "Court, avec régime, scénarios et invalidation",
        "Réservé à l’or",
        "Identique au triangle de Hayek"
      ],
      "answer": 1,
      "explain": "Actionnable et falsifiable.",
      "wrongExplain": "Pas une encyclopédie."
    },
    {
      "q": "New orders dans un PMI approximent surtout :",
      "options": [
        "La dette publique exacte",
        "La demande anticipée des firmes (enquête)",
        "Le taux directeur",
        "La PMC légale"
      ],
      "answer": 1,
      "explain": "Proxy d’enquête de demande.",
      "wrongExplain": "Pas le taux directeur."
    },
    {
      "q": "Comparer K / AT / monétaire sur un même fait sert à :",
      "options": [
        "Choisir une religion",
        "Éviter le monopole causal et préparer IE25",
        "Interdire les données",
        "Fixer k=5"
      ],
      "answer": 1,
      "explain": "Méthode pluraliste.",
      "wrongExplain": "Pas une religion."
    },
    {
      "q": "Un plafond de dette US devient un objet de marché surtout via :",
      "options": [
        "Son absence totale d’effet historique",
        "Risque politique / cash management / volatilité rates et risk assets",
        "La suppression du BLS",
        "L’identité IS=LM"
      ],
      "answer": 1,
      "explain": "Stress institutionnel et taux.",
      "wrongExplain": "Des effets de marché ont été observés lors de confrontations."
    },
    {
      "q": "Invalidation d’un récit de demande faible pourrait être :",
      "options": [
        "Ignorer toutes les données",
        "Rebond large des hard data C/I et tension claire sur capacités/prix",
        "La seule opinion d’un éditorial",
        "La disparition de la BC"
      ],
      "answer": 1,
      "explain": "Hard data + capacités.",
      "wrongExplain": "Pas un éditorial seul."
    },
    {
      "q": "IE18 clôt :",
      "options": [
        "La Partie I seulement",
        "La Partie III keynésienne",
        "Tout le curriculum IE30",
        "La seule école autrichienne"
      ],
      "answer": 1,
      "explain": "Modules 12–18.",
      "wrongExplain": "Partie II = AT ; IE30 plus loin."
    },
    {
      "q": "Parler keynésien sur un desk signifie :",
      "options": [
        "Adhérer à un parti",
        "Savoir mobiliser mécanismes et critiques sans dogme",
        "Refuser les données BLS",
        "Égaler Keynes et QE"
      ],
      "answer": 1,
      "explain": "Compétence de langage et de modèle.",
      "wrongExplain": "Pas une adhésion partisane."
    },
    {
      "q": "Une couche Minsky dans le dashboard regarde surtout :",
      "options": [
        "Le seul PMI prices",
        "Crédit, spreads, levier, delinquencies",
        "La couleur du logo Torinvest",
        "La PMC légale"
      ],
      "answer": 1,
      "explain": "Fragilité financière.",
      "wrongExplain": "Pas le logo."
    },
    {
      "q": "IE19 ouvrira surtout :",
      "options": [
        "Le monétarisme / Friedman / quantitativisme",
        "Uniquement Minsky",
        "Le certificat final immédiat",
        "L’ABCT seule"
      ],
      "answer": 0,
      "explain": "Partie IV.",
      "wrongExplain": "ABCT = Partie II."
    }
  ],
  "review": {
    "title": "Fiche révision — Keynes aux marchés",
    "bullets": [
      "6 questions K + données",
      "NFP/PMI/conso en faisceaux",
      "Budget : chronogramme ⊗ MP",
      "Dashboard 5 blocs",
      "K vs AT vs monétaire",
      "Scénarios if/then + invalidation",
      "Limites d’application",
      "Pont IE19 monétarisme"
    ]
  },
  "glossary": [
    {
      "term": "NFP (Nonfarm payrolls)",
      "def": "Emplois non agricoles US publiés par le BLS — indicateur très suivi des surprises d’emploi."
    },
    {
      "term": "PMI / ISM",
      "def": "Enquêtes de directeurs d’achat ; seuil 50 approx. expansion/contraction perçue."
    },
    {
      "term": "Impulse budgétaire",
      "def": "Orientation discrétionnaire (et parfois automatique) du budget sur l’activité — à qualifier et dater."
    },
    {
      "term": "Output gap (proxy)",
      "def": "Écart estimé entre Y et potentiel — fragile ; approché via chômage, capacités, goulots."
    },
    {
      "term": "Dashboard macro",
      "def": "Tableau court de séries et régimes pour discipline de note de marché."
    },
    {
      "term": "Invalidation",
      "def": "Condition observable qui force à abandonner ou réviser un scénario."
    },
    {
      "term": "Lecture comparative",
      "def": "Méthode Torinvest : même fait, plusieurs grilles d’école, point commun et divergences."
    }
  ],
  "sources": [
    "U.S. Bureau of Labor Statistics — The Employment Situation (NFP et annexes)",
    "U.S. Bureau of Economic Analysis — Personal Income and Outlays",
    "Institute for Supply Management — ISM Report On Business",
    "S&P Global — PMI releases (méthodologie d’enquête)",
    "Federal Reserve / BCE — statements et projections (réaction MP)",
    "John Maynard Keynes — The General Theory (1936) — cadre de demande (théorie, non signal)",
    "Hyman P. Minsky — Stabilizing an Unstable Economy (1986)",
    "Modules IE13–IE17 — mécanismes (demande, k, budget, IS-MP, Phillips)"
  ],
  "schemas": [
    {
      "id": "dashboard-keynes",
      "title": "Mini-dashboard K",
      "caption": "Demande · capacités · prix · policy · levier."
    },
    {
      "id": "compare-schools",
      "title": "Fait × trois grilles",
      "caption": "K / AT / monétaire — méthode comparative."
    }
  ]
};
