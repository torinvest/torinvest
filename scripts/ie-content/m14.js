"use strict";

/**
 * Module 14 — Le multiplicateur keynésien
 * Torinvest · L'Intelligence Économique
 */
module.exports = {
  "id": "ie14-multiplicateur",
  "objectives": [
    "Dériver pédagogiquement le multiplicateur simple k = 1/(1−c) et ses extensions avec fuites",
    "Relier dépenses autonomes (I, G, exportations) à l’amplification via revenus successifs",
    "Identifier fuites : épargne, fiscalité, importations — et l’effet sur k",
    "Discuter multiplicateur budgétaire équilibré (Haavelmo) sans en faire une loi",
    "Lire le débat empirique (récessions, ZLB, Auerbach–Gorodnichenko, travaux FMI) avec prudence",
    "Énoncer limites : offre, offset monétaire, crédibilité, lags, Ricardien"
  ],
  "steps": [
    {
      "title": "Introduction — De la PMC à l’amplification",
      "sub": "Suite naturelle d’IE13",
      "body": "Si une dépense autonome augmente et que les agents consomment une fraction du revenu créé, des ronds successifs de dépenses apparaissent. Le multiplicateur résume cette amplification en un facteur k : ΔY ≈ k·ΔA sous hypothèses fortes.\n\nIE14 enseigne la mécanique, puis la démonte : fuites, contraintes d’offre, réaction monétaire, ouverture, crédibilité. Un desk qui cite « le » multiplicateur sans adjectifs contextuels cite un mythe.\n\nLe Macro Lab Torinvest inclut déjà un simulateur multiplicateur : traitez-le comme laboratoire d’hypothèses, pas comme oracle.",
      "detail": "",
      "institution": "",
      "error": "Mémoriser k=5 et l’appliquer partout.",
      "example": "",
      "key": "Multiplicateur = amplification conditionnelle.",
      "bullets": [
        "Formule simple",
        "Fuites",
        "Empirique + limites"
      ],
      "checklist": [
        "PMC d’IE13 revue",
        "Je refuse k universel"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Objectifs d’apprentissage",
      "sub": "Compétences",
      "body": "Vous saurez dériver k=1/(1−c) ; écrire k=1/(1−c(1−t)+m) en version pédagogique ouverte ; expliquer pourquoi k baisse avec t et m ; discuter Haavelmo ; citer pourquoi les estimations empiriques divergent ; lister invalidations de marché.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Mécanique + scepticisme empirique.",
      "bullets": [
        "Dérivation",
        "Fuites",
        "Débat empirique"
      ],
      "checklist": [
        "Objectifs lus"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Prérequis",
      "sub": "PMC et identité",
      "body": "Prérequis : PMC (IE13) ; Y=C+I+G+NX ; notion de sous-emploi. Maths : suites géométriques élémentaires (intuition des ronds). Utile : taux marginal d’imposition, propension à importer.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "IE13 obligatoire.",
      "bullets": [
        "PMC",
        "Sous-emploi",
        "Ouverture"
      ],
      "checklist": [
        "Je calcule une suite 1+c+c²",
        "Je définis fuite"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Histoire brève — Kahn et Keynes",
      "sub": "Origine du concept",
      "body": "Richard Kahn (Economic Journal, 1931) formalise un multiplicateur d’emploi / dépenses dans le débat britannique de l’entre-deux-guerres. Keynes intègre et popularise le multiplicateur d’investissement dans la General Theory.\n\nRetenez : le multiplicateur n’est pas une invention médiatique de 2009. C’est un outil des années 1930, ensuite estimé, critiqué, recalibré. Les chiffres « k=1,5 » des notes de crise sont des estimations conditionnelles, pas le texte de Kahn.",
      "detail": "",
      "institution": "Economic Journal 1931 (Kahn) ; GT 1936 (Keynes).",
      "error": "Attribuer le multiplicateur à un tweet de crise contemporaine.",
      "example": "",
      "key": "Kahn/Keynes = origine ; empirique moderne = autre chapitre.",
      "bullets": [
        "Kahn 1931",
        "Keynes GT",
        "Estimations ≠ origine"
      ],
      "checklist": [
        "Je cite Kahn/Keynes",
        "Je sépare origine et calibration"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Dérivation pédagogique k = 1/(1−c)",
      "sub": "Économie fermée, sans État, prix fixes",
      "body": "Supposons Y = C + I, C = C0 + cY, I = I0 (autonome). Alors Y = C0 + cY + I0 ⇒ Y(1−c) = C0+I0 ⇒ Y = (C0+I0)/(1−c). Donc ΔY/ΔI0 = 1/(1−c) = k.\n\nIntuition des ronds : dépense initiale 1 → revenu 1 → consommation c → revenu c → consommation c² → … Somme 1+c+c²+… = 1/(1−c) si |c|<1.\n\nExemple : c=0,8 ⇒ k=5 ; c=0,5 ⇒ k=2. Plus on épargne à la marge, plus l’amplification est faible.\n\nHypothèses cachées : ressources oisives, pas d’inflation d’offre, pas de hausse de taux qui étouffe I, pas d’impôts, pas d’importations, c stable, anticipations non ricardiennes, etc.\n\nVariante utile pour l’intuition desk : si une partie de la dépense initiale est importée d’emblée, le premier rond domestique est déjà amputé. Autrement dit, la composition sectorielle du stimulus (bâtiment local vs biens importés high-tech) change le k effectif avant même d’évoquer la PMC. Les études de multiplicateurs sectoriels des banques centrales insistent souvent sur ce point — sans converger vers un unique chiffre magique.",
      "detail": "",
      "institution": "",
      "error": "Oublier les hypothèses après avoir calculé k.",
      "example": "ΔI=10, c=0,6 ⇒ k=2,5 ⇒ ΔY=25 dans le modèle — pas dans le monde réel automatique.",
      "key": "k=1/(1−c) sous hypothèses extrêmes.",
      "bullets": [
        "Algèbre",
        "Série géométrique",
        "Hypothèses"
      ],
      "checklist": [
        "Je dérive k",
        "Je liste 5 hypothèses"
      ],
      "schema": "multiplicateur-ronds",
      "readMin": 7
    },
    {
      "title": "Fuites : fiscalité et importations",
      "sub": "k plus réaliste",
      "body": "Avec impôt marginal t et consommation sur revenu disponible : la fuite fiscale réduit le revenu qui alimente C. Avec propension à importer m, une part des ronds fuit vers l’étranger.\n\nForme pédagogique courante : k ≈ 1 / (1 − c(1−t) + m) (selon écriture exacte du modèle d’importations ; les manuels varient). L’essentiel : plus t et m sont élevés, plus k est bas, toutes choses égales par ailleurs dans ces modèles.\n\nImplication desk : petite économie très ouverte → multiplicateur budgétaire souvent plus faible (hypothèse) qu’une grande économie fermée en sous-emploi profond — encore une fois, empirique nuancée.",
      "detail": "Ne mémorisez pas une seule formule comme dogme ; retenez la direction des fuites.",
      "institution": "",
      "error": "Ignorer les importations dans une économie européenne intégrée.",
      "example": "Stimulus qui tire surtout des biens importés : soutien à Y domestique plus faible que le titre du plan ne le suggère.",
      "key": "Fuites fiscales et d’import = freins à k.",
      "bullets": [
        "t",
        "m",
        "Ouverture"
      ],
      "checklist": [
        "Je explique pourquoi m baisse k",
        "Je cite un pays ouvert vs fermé"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Multiplicateur des dépenses publiques et Haavelmo",
      "sub": "Budget",
      "body": "ΔG entre comme dépense autonome : dans le modèle simple, même k que pour I. Mais financer G par l’impôt change le résultat. Le théorème d’Haavelmo (multiplicateur du budget équilibré) suggère pédagogiquement qu’une hausse de G financée par une hausse égale d’impôts peut encore augmenter Y (souvent d’un facteur proche de 1 dans le modèle le plus simple) parce que la propension à consommer du secteur privé n’est pas 1.\n\nLimites : anticipations, distorsions fiscales, composition de G (transferts vs investissement public), et réaction monétaire peuvent altérer fortement le résultat. Traitez Haavelmo comme curiosité pédagogique utile, pas comme permission de hausses permanentes G=T.",
      "detail": "",
      "institution": "Trygve Haavelmo — travaux sur le multiplicateur du budget équilibré (années 1940).",
      "error": "Transformer Haavelmo en slogan « hausse d’impôts = toujours expansion ».",
      "example": "",
      "key": "Haavelmo = résultat de modèle ; fragiles hors hypothèses.",
      "bullets": [
        "ΔG",
        "G=T pédagogique",
        "Limites"
      ],
      "checklist": [
        "Je reformule Haavelmo",
        "J’ajoute 2 limites"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Composition et timing des dépenses",
      "sub": "Ce que le k agrégé cache",
      "body": "Tous les euros de G ne se valent pas : investissement public productif vs consommation courante vs transferts ciblés vs baisses d’impôts aux ménages contraints vs aux ménages non contraints. Les délais (reconnaissance, décision, mise en œuvre) peuvent faire arriver le stimulus après le retournement du cycle.\n\nPour un trader : le titre « plan de 100 Mds » sans chronogramme ni composition est du bruit. Lisez les annexes budgétaires et le profil trimestriel.",
      "detail": "Sur le plan institutionnel, les offices budgétaires publient parfois des chronogrammes de mesures (CBO scorekeeping, annexes de PLF). Apprenez à chercher la distinction « autorisation / engagement / paiement ». Un trader qui confond autorisation pluriannuelle et paiement de l’année N surestime l’impulse immédiat sur le PIB.",
      "institution": "",
      "error": "Réagir au chiffre headline sans lags.",
      "example": "Annonce politique année N, décaissement effectif N+1/N+2 : le marché d’actifs peut pricer avant le PIB.",
      "key": "Composition + lags > headline.",
      "bullets": [
        "Ciblage",
        "Lags",
        "Profil"
      ],
      "checklist": [
        "Je demande le chronogramme",
        "Je sépare annonce et décaissement"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Débat empirique — estimations conditionnelles",
      "sub": "Pas une constante",
      "body": "La littérature empirique (VAR, projections locales, études de guerres/épisodes, travaux de banques centrales et du FMI) trouve des multiplicateurs qui varient : plus élevés en récession / sous-emploi / taux bas selon plusieurs études ; plus bas en expansion ou avec resserrement monétaire ; dépendants du type de dépense et du pays.\n\nAuerbach et Gorodnichenko ont notamment documenté une asymétrie cyclique des multiplicateurs dans des travaux souvent cités. Le FMI a publié des réévaluations après 2010 sur les multiplicateurs en austérité — débat politique intense, chiffres révisés, critiques méthodologiques des deux côtés.\n\nTorinvest : citez « multiplicateur estimé dans tel régime » — jamais « le multiplicateur est ».\n\nAutre précaution : les multiplicateurs estimés sur guerres ou épisodes militaires (souvent utilisés comme « chocs exogènes » de G) ne se transposent pas mécaniquement à un plan de transferts sociaux ou à une baisse d’impôts sur les sociétés. L’instrument n’est pas neutre. De même, un pays en crise de change n’a pas le même espace qu’un émetteur en monnaie de réserve.",
      "detail": "Restez prudents : identification causale difficile (G répond à Y, anticipations, guerres, etc.).",
      "institution": "FMI (WEO et notes sur multiplicateurs) ; travaux académiques Auerbach–Gorodnichenko.",
      "error": "Choisir l’étude qui confirme votre camp politique.",
      "example": "Note desk : « k budgétaire plausible 0,5–1,5 selon régime ; scénario central 0,8 ; invalidation si BC resserre vite ».",
      "key": "Empirique = intervalle conditionnel.",
      "bullets": [
        "Cyclique",
        "ZLB / taux bas",
        "Identification"
      ],
      "checklist": [
        "Je cite l’asymétrie cyclique",
        "Je refuse le point unique"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Offset monétaire, Ricardien, offre",
      "sub": "Trois tueurs de k",
      "body": "(1) Offset monétaire : si la banque centrale relève les taux pour contrer l’impulse budgétaire, I privé peut chuter (éviction financière) — k effectif ↓. (2) Équivalence ricardienne (Barro et débats) : ménages anticipent impôts futurs et épargnent le transfert — efficacité de ΔG ou −T réduite (hypothèse contestée empiriquement, surtout avec contraintes de liquidité). (3) Offre : au potentiel, Δ demande → prix / importations plus que Y réel.\n\nCes trois canaux suffisent à expliquer pourquoi le même plan « sur le papier » produit des résultats différents selon le régime.",
      "detail": "Dominance budgétaire (lien avec IE15) : si les marchés doutent que la BC puisse relever les taux sans déstabiliser la dette, le canal d’offset monétaire se complique. Ce n’est plus le multiplicateur scolaire ; c’est un régime de risques souverains et d’ancrage. Distinguez toujours le modèle à P fixe du régime de crédibilité réel.",
      "institution": "",
      "error": "Ignorer la réaction de la BC dans un scénario de stimulus.",
      "example": "",
      "key": "Monétaire + anticipations + offre = bornes de k.",
      "bullets": [
        "Taux",
        "Ricardo/Barro",
        "Potentiel"
      ],
      "checklist": [
        "Je scénarise un offset",
        "Je scénarise une offre contrainte"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Application marchés — impulse budgétaire",
      "sub": "Scénarios conditionnels",
      "body": "Annonce de stimulus : éventuel risk-on sur cycliques domestiques, steepening ou rise des taux nominaux si croissance/inflation anticipées, FX ambigu (croissance vs déficits). Austérité surprise : miroir conditionnel.\n\nToujours : taille, financement, BC, ouverture, point de cycle. Invalidations : non-décaissement, capture politique, choc d’offre simultané.\n\nExercice : prenez un plan de relance récent (US CARES / IRA au niveau des titres publics, ou un plan européen) et classez chaque volet : transfert, investissement, crédit d’impôt, timing. Puis assignez un k qualitatif (bas/moyen/haut) avec justification de régime — sans prétendre à une décimale fallacieuse.",
      "detail": "",
      "institution": "",
      "error": "Acheter l’indice sur le seul mot « plan de relance ».",
      "example": "",
      "key": "Impulse ≠ ordre de trade.",
      "bullets": [
        "Cycliques",
        "Taux",
        "Invalidations"
      ],
      "checklist": [
        "Matrice 2×2 stimulus×régime",
        "Invalidation écrite"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Limites et critiques — synthèse du module",
      "sub": "Obligatoires",
      "body": "Liste à maîtriser : hypothèses de prix fixes ; c stable ; fuites ; lags ; identification empirique ; politique (stimulus permanent déguisé) ; négligence de la qualité de G ; lecture AT (malinvestment financé par déficit) ; lecture monétariste (nominal).\n\nLe multiplicateur reste un outil pédagogique et empirique utile — s’il est adjectivé.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Outil conditionnel, pas totem.",
      "bullets": [
        "Hypothèses",
        "Empirique",
        "Politique"
      ],
      "checklist": [
        "Fiche limites complète",
        "k jamais nu"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Erreurs fréquentes",
      "sub": "Pièges",
      "body": "(1) k universel. (2) Oublier m et t. (3) Confondre annonce et décaissement. (4) Ignorer la BC. (5) Haavelmo hors contexte. (6) Choisir l’étude partisane. (7) Trader le headline.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Anti-pièges.",
      "bullets": [
        "Contexte",
        "Fuites",
        "BC"
      ],
      "checklist": [
        "7 pièges OK"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Transition — Politiques budgétaires (IE15)",
      "sub": "Pont",
      "body": "IE14 a donné k. IE15 place k dans la politique : déficits, austérité, stabilisateurs automatiques, éviction, règles budgétaires.\n\nQuestion guide : « Quand un déficit est-il stabilisateur, et quand devient-il un risque de régime ? »",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Du mécanisme à la politique.",
      "bullets": [
        "Déficits",
        "Austérité",
        "Éviction"
      ],
      "checklist": [
        "IE14 objectifs OK"
      ],
      "schema": "",
      "readMin": 3
    }
  ],
  "practice": [
    {
      "q": "Si c=0,8 dans le modèle fermé sans État ni import, k vaut :",
      "options": [
        "0,8",
        "1,25",
        "5",
        "8"
      ],
      "answer": 2,
      "explain": "k=1/(1−0,8)=5."
    },
    {
      "q": "Tout égal par ailleurs dans le modèle pédagogique, une hausse de la propension à importer m :",
      "options": [
        "Augmente k",
        "Diminue k",
        "Fixe k=1",
        "Supprime G"
      ],
      "answer": 1,
      "explain": "Les fuites d’import réduisent l’amplification domestique."
    },
    {
      "q": "Quelle formulation empirique est acceptable Torinvest ?",
      "options": [
        "Le multiplicateur est 1,5",
        "Plusieurs études trouvent des multiplicateurs plus élevés en récession qu’en expansion, avec incertitude d’estimation",
        "Haavelmo prouve que toute hausse d’impôt est expansionniste en 2024",
        "k est une constante physique"
      ],
      "answer": 1,
      "explain": "Intervalle conditionnel + incertitude."
    }
  ],
  "quiz": [
    {
      "q": "La formule simple k=1/(1−c) suppose notamment :",
      "options": [
        "Inflation d’offre immédiate",
        "Ressources oisives et absence de fuites fiscales/import (modèle)",
        "PMC = 0",
        "Change flexible obligatoire"
      ],
      "answer": 1,
      "explain": "Sous-emploi et modèle sans fuites.",
      "wrongExplain": "Ce n’est pas un modèle d’offre immédiatement contrainte."
    },
    {
      "q": "Kahn (1931) est associé à :",
      "options": [
        "La règle de Taylor",
        "Une formalisation précoce du multiplicateur",
        "Le triangle de Hayek",
        "MV=PY"
      ],
      "answer": 1,
      "explain": "Article Economic Journal 1931.",
      "wrongExplain": "Taylor, Hayek, quantitativisme = autres traditions."
    },
    {
      "q": "Haavelmo (budget équilibré) suggère pédagogiquement que :",
      "options": [
        "G et T ne peuvent jamais bouger ensemble",
        "Une hausse G financée par T peut encore soutenir Y dans le modèle simple",
        "Le multiplicateur est toujours nul",
        "L’épargne privée est interdite"
      ],
      "answer": 1,
      "explain": "Résultat de modèle classique d’enseignement.",
      "wrongExplain": "Ce n’est pas une loi empirique universelle."
    },
    {
      "q": "Un offset monétaire signifie surtout :",
      "options": [
        "La BC ignore l’inflation",
        "La BC resserre et peut réduire l’effet réel du stimulus",
        "Les importations disparaissent",
        "k devient infini"
      ],
      "answer": 1,
      "explain": "Éviction via taux.",
      "wrongExplain": "Ce n’est pas k infini."
    },
    {
      "q": "Auerbach–Gorodnichenko sont souvent cités pour :",
      "options": [
        "L’étalon-or 1925",
        "L’asymétrie cyclique des multiplicateurs fiscaux",
        "La praxéologie",
        "Le Bitcoin"
      ],
      "answer": 1,
      "explain": "Multiplicateurs plus élevés en récession dans leurs travaux.",
      "wrongExplain": "Hors sujet : or, praxéologie, crypto."
    },
    {
      "q": "Pourquoi les lags comptent pour un desk ?",
      "options": [
        "Parce que le PIB n’existe pas",
        "Parce que l’annonce, la décision et le décaissement ne coïncident pas",
        "Parce que k=1 toujours",
        "Parce que la PMC est illégale"
      ],
      "answer": 1,
      "explain": "Profil temporel ≠ headline.",
      "wrongExplain": "Le PIB existe ; k n’est pas toujours 1."
    },
    {
      "q": "Dans une petite économie très ouverte, toutes choses égales dans le modèle, k tend à être :",
      "options": [
        "Plus élevé via m",
        "Plus faible via fuites d’import",
        "Indépendant de m",
        "Exactement égal à la PMC"
      ],
      "answer": 1,
      "explain": "m augmente les fuites.",
      "wrongExplain": "k n’est pas la PMC."
    },
    {
      "q": "L’équivalence ricardienne (version pédagogique) met en garde contre :",
      "options": [
        "Toute mesure de PIB",
        "L’idée que les agents ignorent toujours les impôts futurs",
        "L’existence de G",
        "Les comptes nationaux"
      ],
      "answer": 1,
      "explain": "Anticipations d’impôts futurs peuvent neutraliser partiellement.",
      "wrongExplain": "Elle ne nie pas G ni le PIB."
    },
    {
      "q": "IE15 traitera surtout :",
      "options": [
        "Les politiques budgétaires (déficits, austérité, éviction)",
        "Uniquement le Bitcoin",
        "La seule ABCT",
        "Le glossaire quant"
      ],
      "answer": 0,
      "explain": "Suite Partie III.",
      "wrongExplain": "Hors scope immédiat."
    }
  ],
  "review": {
    "title": "Fiche révision — Multiplicateur",
    "bullets": [
      "k=1/(1−c) sous hypothèses fortes",
      "Fuites t et m réduisent k",
      "Haavelmo = pédagogie budget équilibré",
      "Composition + lags",
      "Empirique cyclique / ZLB — intervalles",
      "Offset monétaire, Ricardo, offre",
      "Marchés : scénarios conditionnels",
      "Suite IE15 politiques budgétaires"
    ]
  },
  "glossary": [
    {
      "term": "Multiplicateur keynésien",
      "def": "Facteur d’amplification d’une dépense autonome sur le revenu sous hypothèses de sous-emploi et de propensions données."
    },
    {
      "term": "Dépenses autonomes",
      "def": "Composantes de la demande traitées comme exogènes à Y dans le modèle simple (I0, G, etc.)."
    },
    {
      "term": "Fuites",
      "def": "Épargne, impôts, importations qui réduisent les ronds de dépenses domestiques."
    },
    {
      "term": "Multiplicateur du budget équilibré (Haavelmo)",
      "def": "Résultat pédagogique : hausse simultanée de G et T pouvant augmenter Y dans le modèle simple."
    },
    {
      "term": "Offset monétaire",
      "def": "Réaction de la banque centrale qui contrebalance l’impulse budgétaire via les taux / conditions financières."
    },
    {
      "term": "Équivalence ricardienne",
      "def": "Hypothèse selon laquelle les agents anticipent les impôts futurs et neutralisent certains effets de déficit."
    },
    {
      "term": "Propension à importer",
      "def": "Part d’une hausse de revenu (ou de dépense) qui se traduit en importations."
    }
  ],
  "sources": [
    "R. F. Kahn — The Relation of Home Investment to Unemployment (Economic Journal, 1931)",
    "John Maynard Keynes — The General Theory (1936) : multiplicateur d’investissement",
    "Trygve Haavelmo — travaux sur le multiplicateur du budget équilibré (années 1940)",
    "Alan J. Auerbach & Yuriy Gorodnichenko — Measuring the Output Responses to Fiscal Policy (AEJ: Economic Policy, 2012) et travaux connexes",
    "FMI — World Economic Outlook et notes sur les multiplicateurs budgétaires (réévaluations post-2010)",
    "Robert J. Barro — Are Government Bonds Net Wealth? (Journal of Political Economy, 1974) — équivalence ricardienne",
    "Banque centrale européenne / Federal Reserve — études sur transmission budgétaire et interactions avec la politique monétaire"
  ],
  "schemas": [
    {
      "id": "multiplicateur-ronds",
      "title": "Ronds de dépenses",
      "caption": "1 + c + c² + … = 1/(1−c) sous |c|<1."
    },
    {
      "id": "fuites-multiplicateur",
      "title": "Fuites et k",
      "caption": "Épargne, fiscalité, importations réduisent l’amplification."
    }
  ]
};
