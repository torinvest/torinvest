"use strict";

/**
 * Module 15 — Les politiques budgétaires
 * Torinvest · L'Intelligence Économique
 */
module.exports = {
  "id": "ie15-politiques-budgetaires",
  "objectives": [
    "Distinguer stabilisateurs automatiques et politique discrétionnaire",
    "Analyser déficits, dette et soutenabilité sans slogans",
    "Exposer le débat austérité vs stimulus avec mécanismes et critiques des deux camps",
    "Expliquer l’éviction (crowding out) et ses conditions",
    "Relier règles budgétaires (ex. européennes) aux contraintes de policy mix",
    "Traduire un impulse budgétaire en scénarios de marché conditionnels"
  ],
  "steps": [
    {
      "title": "Introduction — Du multiplicateur à la politique",
      "sub": "IE14 → IE15",
      "body": "Le multiplicateur est un mécanisme. La politique budgétaire est un ensemble d’instruments — dépenses, impôts, transferts, investissement public — utilisés dans un cadre institutionnel (parlement, règles, banques centrales indépendantes, marchés de dette).\n\nIE15 traite déficits, austérité, éviction, stabilisateurs, et la lecture desk. Aucune conclusion du type « les déficits sont toujours bons/mauvais » n’est acceptable dans ce cours.",
      "detail": "",
      "institution": "",
      "error": "Transformer IE15 en meeting partisan.",
      "example": "",
      "key": "Instruments + contraintes + régimes.",
      "bullets": [
        "Automatique vs discrétionnaire",
        "Dette",
        "Éviction / marchés"
      ],
      "checklist": [
        "k d’IE14 en tête",
        "Posture F/T/H/N"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Objectifs d’apprentissage",
      "sub": "Compétences",
      "body": "Vous saurez définir stabilisateur automatique ; lire un solde nominal vs structurel (avec prudence) ; exposer crowding out ; comparer arguments pro-stimulus et pro-consolidation ; lire une règle type Maastricht / SGP au niveau conceptuel ; écrire une note impulse budgétaire → taux/FX/équities.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Lecture de policy, pas de tract.",
      "bullets": [
        "Soldes",
        "Éviction",
        "Règles"
      ],
      "checklist": [
        "Objectifs lus"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Prérequis",
      "sub": "Multiplicateur et monétaire",
      "body": "Prérequis : IE14 ; notion de taux d’intérêt et de banque centrale (IE03) ; identité des comptes. Utile : service de la dette, maturités, banques primaires.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "IE14 + monnaie de base.",
      "bullets": [
        "k",
        "Taux",
        "Dette"
      ],
      "checklist": [
        "Je définis déficit",
        "Je définis dette"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Stabilisateurs automatiques vs discrétionnaire",
      "sub": "Deux modes",
      "body": "Stabilisateurs automatiques : sans nouvelle loi, le budget se détériore en récession (moins de recettes, plus de chômage/transferts) et s’améliore en expansion. Ils amortissent le cycle — magnitude selon barème fiscal et filets sociaux.\n\nPolitique discrétionnaire : votes de plans de relance, hausses d’impôts, coupes, programmes d’investissement. Avantage : ciblage possible. Inconvénient : lags, erreurs de diagnostic, capture politique.\n\nDesk : ne confondez pas « le déficit a augmenté » (fait) avec « un plan de relance a été voté » (discrétionnaire) — le premier peut être largement automatique.\n\nPoint méthodologique : les soldes « one-off » (recettes exceptionnelles, mesures temporaires COVID, etc.) brouillent la lecture. Les autorités publient parfois des soldes hors mesures temporaires — utiles, mais sujets à jugement. Votre note desk doit signaler explicitement si vous parlez de solde total, primaire, ou « sous-jacent » maison.",
      "detail": "",
      "institution": "Commissions européennes / CBO / autorités budgétaires nationales — publications sur soldes structurels (estimations fragiles).",
      "error": "Lire tout déficit comme stimulus discrétionnaire.",
      "example": "Récession → déficit ↑ via stabilisateurs même sans nouveau plan.",
      "key": "Automatique ≠ discrétionnaire.",
      "bullets": [
        "Filets / impôts",
        "Lags du discrétionnaire",
        "Lecture du solde"
      ],
      "checklist": [
        "Je sépare les deux modes",
        "Je méfie du solde structurel comme vérité"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Soldes, dette, soutenabilité",
      "sub": "Comptabilité et risques",
      "body": "Déficit = flux ; dette = stock. Un déficit primaire exclut les intérêts. La dynamique de dette dépend du taux d’intérêt implicite, de la croissance du PIB nominal, du primaire, et parfois de réévaluations / aides.\n\nSoutenabilité n’est pas un seuil magique unique (60 % du PIB ou autre). C’est un jugement sur trajectoire, crédibilité, devise d’endettement, base fiscale, et appétit des investisseurs. Un même ratio peut être bénin ou toxique selon le régime monétaire et la croissance.\n\nTorinvest : refusez les seuils talismaniques ; exigez un scénario de taux, croissance et primaire.",
      "detail": "Les critères de Maastricht (3 % déficit / 60 % dette) sont des règles politiques européennes historiques — pas des lois économiques naturelles.\n\nArithmétique de base à mémoriser : Δ(D/Y) dépend approximativement de (r−g)·(D/Y) − primaire (en ratios). Si r>g durablement et primaire insuffisant, le ratio grimpe ; si g>r et primaire clos de zéro, le ratio peut baisser même avec dette élevée. Cette arithmétique n’est pas une garantie de marché : un doute de rollover peut faire monter r brutalement.",
      "institution": "",
      "error": "« Dette/PIB > X ⇒ défaut immédiat » sans trajectoire.",
      "example": "Dette élevée + taux < croissance nominale + primaire maîtrisé peut stabiliser le ratio — hypothèse, pas promesse.",
      "key": "Flux, stock, trajectoire — pas fétiche de seuil.",
      "bullets": [
        "Déficit vs dette",
        "r et g",
        "Crédibilité"
      ],
      "checklist": [
        "Je définis primaire",
        "Je cite r−g"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Le débat stimulus vs austérité",
      "sub": "Mécanismes, pas camps",
      "body": "Camp stimulus (version keynésienne de sous-emploi) : en récession profonde / ZLB, k élevé, austérité aggrave Y et peut même détériorer le ratio de dette via dénominateur. Camp consolidation : déficits persistants → risques de taux, éviction, crédibilité, et stimulations mal ciblées ; consolidation crédible peut restaurer confiance (hypothèse « expansionary austerity » — très contestée empiriquement).\n\nFaits d’après 2010 en Europe : consolidations, tensions souveraines périphériques, révisions de multiplicateurs FMI, débats Alesina vs critiques. Aucun camp n’a « gagné la science » de façon définitive ; les résultats dépendent du régime monétaire (euro vs monnaies propres), de l’ouverture, et de la composition.\n\nMéthode : pour chaque épisode, tableau faits / multiplicateur allégué / monétaire / résultat dette / lecture rivale.\n\nComposition des consolidations : coupures d’investissement public vs hausses d’impôts vs réduction de transferts n’ont pas les mêmes effets distributifs ni les mêmes k allégués. La littérature d’Alesina insiste parfois sur le caractère « plus favorable » de consolidations centrées dépenses — résultats contestés et sensibles à l’échantillon. Lisez toujours la critique méthodologique en regard.",
      "detail": "",
      "institution": "FMI WEO ; Commission européenne ; travaux d’Alesina et coauteurs sur consolidations — à lire avec leurs critiques.",
      "error": "Résumer 2010–2015 en un tweet moral.",
      "example": "",
      "key": "Stimulus/austérité = débat conditionnel.",
      "bullets": [
        "ZLB / euro",
        "Composition",
        "Crédibilité"
      ],
      "checklist": [
        "Tableau d’épisode rempli",
        "Deux lectures"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Éviction (crowding out)",
      "sub": "Canaux",
      "body": "Crowding out classique : hausse de G financée par emprunt → taux ↑ → I privé ↓. Plus probable si plein emploi, BC non accommodante, épargne nationale limitée.\n\nCrowding out financier / crédibilité : spreads souverains ↑, banques chargées de dette publique, credit crunch privé. Crowding out externe : déficit public ↔ déficit courant (identité Twin deficits — pas une loi causale unique).\n\nCrowding in possible en sous-emploi : G soutient Y et donc I (accélérateur) si taux ne montent pas trop.\n\nEncore le régime.",
      "detail": "",
      "institution": "",
      "error": "Affirmer crowding out total en ZLB avec ressources oisives sans argument.",
      "example": "2009 US : débat sur taille du crowding out vs stimulus — empirique disputé.",
      "key": "Éviction = canal conditionnel.",
      "bullets": [
        "Taux",
        "Spreads",
        "Crowding in"
      ],
      "checklist": [
        "3 canaux d’éviction",
        "1 crowding in"
      ],
      "schema": "crowding-out",
      "readMin": 6
    },
    {
      "title": "Policy mix budgétaire–monétaire",
      "sub": "IS-LM en avant-goût",
      "body": "L’effet d’un déficit dépend crucialement de la BC : accommodante, neutre, restrictive. En union monétaire (zone euro), un État n’a pas de BC nationale : la contrainte est différente (spreads, règles, Union bancaire).\n\nIE16 formalisera IS-LM / IS-MP. Dès IE15, retenez : parler budget sans monétaire est une demi-analyse.\n\nIllustration zone euro : un stimulus national en Italie ou Espagne n’a pas le même degré de liberté monétaire qu’un stimulus US. Les canaux passent par spreads BTP/Bund, règles du PSC / nouveau cadre, et éventuelle réaction de l’eurosystème aux conditions financières globales. D’où l’erreur de copier-coller un slide IS-LM US fermé.",
      "detail": "",
      "institution": "",
      "error": "Analyser un plan français ou italien comme s’il avait une Fed nationale.",
      "example": "",
      "key": "Budget ⊗ monnaie ⊗ régime de change.",
      "bullets": [
        "Accommodement",
        "Euro",
        "Spreads"
      ],
      "checklist": [
        "Je nomme le régime monétaire avant de juger un déficit",
        "Je distingue US et zone euro"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Règles budgétaires et institutions",
      "sub": "Cadres",
      "body": "Règles (plafonds de déficit/dette, dettes frein, golden rules d’investissement) cherchent à limiter le biais déficitiaire politique. Coût : rigidité en crise, contingence imparfaite, ingénierie comptable.\n\nInstitutions : conseils budgétaires indépendants, offices parlementaires (CBO, OBR, etc.) produisent des projections — utiles, révisables, parfois politisées à la marge.\n\nPour le desk : une rupture de règle crédible (ou un PNRR / plan UE) est un objet de marché ; une règle purement cosmétique ne l’est pas.",
      "detail": "",
      "institution": "CBO (US) ; OBR (UK) ; European Fiscal Board / Commission — projections et surveillance.",
      "error": "Prendre une projection de dette à 30 ans comme fait.",
      "example": "",
      "key": "Règles = trade-off crédibilité / flexibilité.",
      "bullets": [
        "Plafonds",
        "Institutions",
        "Crédibilité"
      ],
      "checklist": [
        "Je cite une institution de projection",
        "Je sache qu’une règle n’est pas une loi naturelle"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Cas desk — lire un budget",
      "sub": "Checklist opérationnelle",
      "body": "(1) Solde nominal et variation. (2) Part automatique vs mesures nouvelles. (3) Composition (invest / fonctionnement / impôts). (4) Profil annuel. (5) Hypothèses de croissance et de taux du Trésor. (6) Réaction probable de la BC / des spreads. (7) Lecture rivale (offre, confiance, AT).\n\nLivrable : une page, pas un éditorial moral.",
      "detail": "Documents utiles : annexes du projet de loi de finances ; green budget / tax expenditures ; tables de mesures discrétionnaires des programmes de stabilité UE. La qualité de la source prime sur le titre du communiqué politique.",
      "institution": "",
      "error": "S’arrêter au déficit headline en % du PIB.",
      "example": "",
      "key": "Checklist > slogan.",
      "bullets": [
        "7 points",
        "Une page",
        "Rivale"
      ],
      "checklist": [
        "Checklist appliquée à un budget récent",
        "Scénario marchés en 5 lignes"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Application marchés",
      "sub": "Taux, crédit, actions, FX",
      "body": "Stimulus crédible en sous-emploi : support cycliques, taux nominaux possiblement ↑ (croissance/inflation), steepening possible, FX mixte. Consolidation forcée sous stress souverain : risk-off local, spreads ↑, banques exposées, equity sous pression — jusqu’à éventuel pivot.\n\nInvalidations : non-exécution, veto politique, choc d’offre, pivot monétaire contraire.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Matrice régime × impulse.",
      "bullets": [
        "Taux/spreads",
        "Équities",
        "Invalidations"
      ],
      "checklist": [
        "Matrice remplie",
        "Invalidation"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Limites et critiques",
      "sub": "Obligatoires",
      "body": "Politique budgétaire : lags et erreurs ; capture ; qualité de la dépense ; illusions de solde structurel ; sous/estimation de k ; négligence de l’offre ; risques de dominance budgétaire sur la BC ; critique AT du déficit finançant le malinvestment ; critique monétariste des impulsions nominales.\n\nMaîtrisez les critiques anti-stimulus et anti-austérité.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Critiques bilatérales obligatoires.",
      "bullets": [
        "Lags",
        "Dominance",
        "Rivaux"
      ],
      "checklist": [
        "3 critiques anti-stimulus",
        "3 critiques anti-austérité naïve"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Erreurs fréquentes",
      "sub": "Pièges",
      "body": "(1) Déficit = stimulus. (2) Seuil magique dette. (3) Austérité toujours expansionniste. (4) Stimulus toujours efficace. (5) Budget sans BC. (6) Headline sans composition. (7) Moralisation du desk.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Anti-pièges.",
      "bullets": [
        "Comptabilité",
        "Régime",
        "Pluralisme"
      ],
      "checklist": [
        "7 OK"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Transition — IS-LM (IE16)",
      "sub": "Pont",
      "body": "IE15 a lié budget et monnaie qualitativement. IE16 formalise IS-LM, la trappe à liquidité, et IS-MP.\n\nQuestion guide : « Si LM est plate (trappe), que devient l’efficacité relative de G vs politique monétaire classique ? »",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Vers la carte IS-LM.",
      "bullets": [
        "IS",
        "LM",
        "Trappe"
      ],
      "checklist": [
        "IE15 objectifs OK"
      ],
      "schema": "",
      "readMin": 3
    }
  ],
  "practice": [
    {
      "q": "En récession, sans nouvelle loi, le déficit se dégrade souvent via :",
      "options": [
        "Uniquement un plan discrétionnaire obligatoire",
        "Les stabilisateurs automatiques",
        "La suppression du PIB",
        "La règle de Taylor"
      ],
      "answer": 1,
      "explain": "Recettes ↓ et transferts ↑ amortissent le cycle et creusent le solde."
    },
    {
      "q": "Le crowding out via taux est plus plausible si :",
      "options": [
        "ZLB durable et ressources très oisives sans réaction de taux",
        "Économie au potentiel et BC non accommodante",
        "PMC = 0 et m = 0 seulement",
        "Il n’existe pas de marché obligataire"
      ],
      "answer": 1,
      "explain": "Plein emploi + taux qui montent → éviction de I plus crédible."
    },
    {
      "q": "Déficit vs dette :",
      "options": [
        "Ce sont des synonymes exacts",
        "Déficit = flux ; dette = stock",
        "La dette disparaît si le déficit est primaire",
        "Le déficit est toujours un stock"
      ],
      "answer": 1,
      "explain": "Flux vs stock — base comptable."
    }
  ],
  "quiz": [
    {
      "q": "Un stabilisateur automatique :",
      "options": [
        "Exige toujours un vote de plan de relance",
        "Agit via impôts/transferts sans mesure nouvelle",
        "Est interdit en zone euro",
        "Égale le QE"
      ],
      "answer": 1,
      "explain": "Mécanisme budgétaire endogène au cycle.",
      "wrongExplain": "Ce n’est pas le QE ni un vote obligatoire."
    },
    {
      "q": "La soutenabilité de la dette dépend surtout de :",
      "options": [
        "Un seul seuil universel 60 %",
        "Trajectoire (r, g, primaire) et crédibilité / régime",
        "La seule PMC",
        "L’interdiction de G"
      ],
      "answer": 1,
      "explain": "Dynamique et régime, pas fétiche.",
      "wrongExplain": "60 % est une règle politique historique, pas une loi naturelle."
    },
    {
      "q": "« Expansionary austerity » désigne l’idée (contestée) que :",
      "options": [
        "Toute austérité détruit toujours Y",
        "Une consolidation crédible pourrait soutenir la confiance et Y",
        "Les multiplicateurs sont infinis",
        "La dette n’existe pas"
      ],
      "answer": 1,
      "explain": "Hypothèse controversée.",
      "wrongExplain": "Ce n’est pas un consensus établi."
    },
    {
      "q": "En zone euro, analyser un budget national sans spreads ni règles est insuffisant parce que :",
      "options": [
        "Les États ont chacun une Fed",
        "Pas de BC nationale et contrainte de marché/union",
        "Le PIB est interdit",
        "IS-LM est illégal"
      ],
      "answer": 1,
      "explain": "Régime d’union monétaire.",
      "wrongExplain": "Pas de Fed nationale par État."
    },
    {
      "q": "Crowding in désigne surtout :",
      "options": [
        "Éviction totale de I",
        "Soutien possible de I privé quand G relève Y en sous-emploi sans hausse excessive des taux",
        "Une identité S=I fausse",
        "Un type d’obligation"
      ],
      "answer": 1,
      "explain": "Complément possible en sous-emploi.",
      "wrongExplain": "Ce n’est pas l’éviction totale."
    },
    {
      "q": "Solde structurel :",
      "options": [
        "Mesure exacte non révisable",
        "Estimation fragile visant à corriger le cycle — utile mais incertaine",
        "Égale le déficit nominal toujours",
        "Remplace la dette"
      ],
      "answer": 1,
      "explain": "Concept utile et contesté.",
      "wrongExplain": "Ce n’est pas exact au millimètre."
    },
    {
      "q": "Twin deficits évoque le lien (non causal unique) entre :",
      "options": [
        "Déficit public et compte courant",
        "PMC et triangle de Hayek",
        "Or et Bitcoin seulement",
        "IS et LM comme synonymes"
      ],
      "answer": 0,
      "explain": "Identités / corrélations externes.",
      "wrongExplain": "Pas Hayek/or."
    },
    {
      "q": "Pour lire un budget en desk, le plus utile est :",
      "options": [
        "Le seul mot « historique » du communiqué",
        "Composition, profil, hypothèses, BC/spreads, lecture rivale",
        "Ignorer les annexes",
        "Supposer k=5"
      ],
      "answer": 1,
      "explain": "Checklist.",
      "wrongExplain": "Le headline seul trompe."
    },
    {
      "q": "IE16 introduira surtout :",
      "options": [
        "IS-LM / trappe / IS-MP",
        "Uniquement l’ABCT",
        "Le dictionnaire crypto",
        "La praxéologie"
      ],
      "answer": 0,
      "explain": "Suite Partie III.",
      "wrongExplain": "Hors sujet."
    }
  ],
  "review": {
    "title": "Fiche révision — Politiques budgétaires",
    "bullets": [
      "Automatique vs discrétionnaire",
      "Déficit flux / dette stock / r−g",
      "Stimulus vs austérité : régimes",
      "Crowding out / in",
      "Policy mix et euro",
      "Règles = trade-off",
      "Checklist budget desk",
      "Suite IE16 IS-LM"
    ]
  },
  "glossary": [
    {
      "term": "Stabilisateur automatique",
      "def": "Mécanisme budgétaire qui amortit le cycle sans mesure discrétionnaire nouvelle."
    },
    {
      "term": "Politique budgétaire discrétionnaire",
      "def": "Mesures votées de dépenses/impôts au-delà des automatismes."
    },
    {
      "term": "Déficit primaire",
      "def": "Solde hors charges d’intérêts."
    },
    {
      "term": "Crowding out",
      "def": "Éviction de dépenses privées (souvent I) suite à une expansion budgétaire, via taux ou finance."
    },
    {
      "term": "Crowding in",
      "def": "Soutien possible de l’investissement privé quand l’activité repart grâce au budget, sous conditions."
    },
    {
      "term": "Solde structurel",
      "def": "Estimation du solde corrigé de la position dans le cycle — incertaine."
    },
    {
      "term": "Dominance budgétaire",
      "def": "Situation où la contrainte budgétaire pèse sur / capture la politique monétaire."
    }
  ],
  "sources": [
    "FMI — World Economic Outlook et analyses de consolidations / multiplicateurs",
    "Alan J. Auerbach & Yuriy Gorodnichenko — travaux sur multiplicateurs cycliques",
    "Alberto Alesina et coauteurs — études sur consolidations budgétaires (à lire avec critiques)",
    "Congressional Budget Office (CBO) — projections budgétaires US",
    "Office for Budget Responsibility (OBR) — projections UK",
    "Commission européenne — cadre du Pacte de stabilité et de croissance (règles — objet institutionnel)",
    "Banque centrale européenne — bulletins sur interactions budget / monnaie en union monétaire",
    "Robert J. Barro — Are Government Bonds Net Wealth? (JPE, 1974)"
  ],
  "schemas": [
    {
      "id": "crowding-out",
      "title": "Éviction vs crowding in",
      "caption": "Selon position cyclique et réaction des taux."
    },
    {
      "id": "debt-dynamics",
      "title": "Dynamique de dette (aperçu)",
      "caption": "r, g et primaire orientent le ratio dette/PIB."
    }
  ]
};
