"use strict";

/**
 * Module 13 — La demande effective
 * Torinvest · L'Intelligence Économique
 */
module.exports = {
  "id": "ie13-demande-effective",
  "objectives": [
    "Définir la demande effective et la distinguer d’une simple « envie de consommer »",
    "Maîtriser fonction de consommation, propension marginale à consommer (PMC) et rôle de l’investissement",
    "Expliquer le paradoxe de l’épargne comme logique de sous-emploi — sans nier l’épargne en régime d’offre contrainte",
    "Situer animal spirits et incertitude keynésienne face aux anticipations probabilisables",
    "Relier ces concepts à des faits de conjoncture (consommation, capex, confiance) sans signal automatique",
    "Énoncer limites : offre, prix, finance, ouverture, microcomportements"
  ],
  "steps": [
    {
      "title": "Introduction — Le moteur de la Partie III",
      "sub": "Après les origines (IE12)",
      "body": "IE12 a cartographié la filiation. IE13 ouvre le moteur conceptuel : la demande effective. Dans la lecture keynésienne de court terme, le volume de production et d’emploi n’est pas fixé d’abord par une offre de plein emploi, mais par le niveau de demande anticipée que les entrepreneurs jugent rentable de satisfaire.\n\nCe n’est pas un slogan « la demande crée tout ». C’est une hypothèse conditionnelle : lorsque des ressources (travail, capacités) sont sous-utilisées et que les prix/salaires ne s’ajustent pas instantanément, une variation de la demande agrégée peut déplacer le produit réel. Lorsque l’économie est proche de ses contraintes d’offre, la même impulsion se traduit davantage en tensions de prix ou en importations.\n\nTorinvest : apprenez le mécanisme, puis demandez toujours « où sommes-nous sur la contrainte d’offre ? »",
      "detail": "",
      "institution": "",
      "error": "Traiter la demande effective comme vérité en tout régime.",
      "example": "PMC élevée + capacités inutilisées ≠ même multiplicateur qu’en surchauffe.",
      "key": "Demande effective = hypothèse de détermination du produit en sous-emploi.",
      "bullets": [
        "Définition",
        "Consommation / investissement",
        "Paradoxe et animal spirits"
      ],
      "checklist": [
        "IE12 relu mentalement",
        "Je refuse le slogan « demande = tout »"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Objectifs d’apprentissage",
      "sub": "Compétences visées",
      "body": "Vous saurez définir demande effective ; écrire C = C0 + cY de façon pédagogique ; interpréter une PMC ; expliquer pourquoi I est volatile ; énoncer le paradoxe de l’épargne avec son domaine de validité ; distinguer animal spirits d’un bruit de sentiment vendor ; lister trois limites.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Objectifs = mécanismes + domaines de validité.",
      "bullets": [
        "PMC",
        "Paradoxe",
        "Incertitude"
      ],
      "checklist": [
        "Objectifs lus"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Prérequis",
      "sub": "Circuit et IE12",
      "body": "Prérequis : identité Y = C + I + G + NX (cadre) ; notion de sous-emploi (IE12) ; lecture d’un taux d’épargne et d’un indice de confiance. Utile : distinction stock/flux ; investissement au sens comptable (FBCF) vs achat d’actions existantes.",
      "detail": "",
      "institution": "",
      "error": "Confondre achat d’actions en secondaire et I des comptes nationaux.",
      "example": "",
      "key": "Circuit IE02 + origines IE12.",
      "bullets": [
        "Y=C+I+G+NX",
        "Sous-emploi",
        "I ≠ Bourse"
      ],
      "checklist": [
        "Je distingue I comptable et portefeuille",
        "Je définis sous-emploi"
      ],
      "schema": "",
      "readMin": 4
    },
    {
      "title": "Qu’est-ce que la demande effective ?",
      "sub": "Définition opérationnelle",
      "body": "Dans la General Theory, les entrepreneurs décident du niveau d’emploi en anticipant le produit qu’ils pourront écouler de façon profitable. La demande effective désigne ce point d’intersection entre demande anticipée et offre agrégée des firmes — pédagogiquement : le niveau de demande qui « justifie » un certain volume de production.\n\nReformulation desk : ce ne sont pas les souhaits abstraits des ménages qui déterminent Y, mais les dépenses effectives (et anticipées) financées — consommation, investissement, dépenses publiques, exportations nettes — sous contraintes de prix, de crédit et de capacités.\n\nHypothèse clé souvent associée : à court terme, si des ressources sont oisives, Y peut répondre à la demande. Contre-hypothèse : rigidités faibles, offre contrainte, ou canal monétaire dominant — alors d’autres grilles (classique, monétariste, AT) pèsent plus.",
      "detail": "Les manuels simplifient parfois en « Y déterminé par la demande agrégée ». Gardez le mot anticipée : l’incertitude et les conventions comptent (plus bas).",
      "institution": "Comptes nationaux (INSEE, BEA, Eurostat) mesurent les dépenses réalisées — proxy, pas la « demande effective » théorique pure.",
      "error": "Égaler demande effective et indice de sentiment consommateur seul.",
      "example": "Un flash PMI « new orders » en chute est un signal de demande anticipée des firmes — hypothèse, pas preuve causale unique.",
      "key": "Demande effective = demande qui valide un niveau d’emploi/production anticipé.",
      "bullets": [
        "Anticipations des firmes",
        "Dépenses effectives",
        "Sous-emploi vs offre contrainte"
      ],
      "checklist": [
        "Je définis sans slogan",
        "Je cite la condition de capacités"
      ],
      "schema": "demande-effective",
      "readMin": 7
    },
    {
      "title": "Fonction de consommation et PMC",
      "sub": "Le pilier C",
      "body": "Forme pédagogique simple : C = C0 + c·Yd où Yd est le revenu disponible, C0 une consommation « autonome », c la propension marginale à consommer (PMC, 0<c<1 typiquement). La propension moyenne C/Yd peut différer de c.\n\nInterprétation : une hausse du revenu disponible n’est pas entièrement consommée ; une part est épargnée. Plus c est élevée, plus une impulsion de revenu se traduit en dépenses additionnelles (lien avec le multiplicateur en IE14).\n\nLimites empiriques : la PMC n’est pas une constante universelle. Elle varie selon distribution des revenus, accès au crédit, composition démographique, chocs de richesse (immobilier, actions), incertitude, et horizon (revenu permanent à la Friedman vs revenu courant). Les microdonnées montrent une hétérogénéité forte des propensions.\n\nLien avec les données de distribution : si la hausse de revenu va surtout aux ménages à faible PMC (forte épargne marginale), l’impact sur C est plus faible que si elle va aux ménages contraints. Les travaux empiriques sur « marginal propensity to consume out of transfers » pendant le COVID illustrent cette hétérogénéité — sans figer une PMC unique pour la décennie suivante.",
      "detail": "Friedman (A Theory of the Consumption Function, 1957) et Modigliani (cycle de vie) sont des contrepoids majeurs à une C trop mécaniquement liée au revenu courant — à connaître sans les caricaturer.",
      "institution": "",
      "error": "Prendre c=0,8 comme loi naturelle de tout pays/époque.",
      "example": "Transfert ciblé aux ménages contraints de liquidité : PMC attendue plus haute (hypothèse) que transfert aux ménages à fort buffer d’épargne.",
      "key": "PMC = paramètre conditionnel, pas constante physique.",
      "bullets": [
        "C0 + cYd",
        "PMC vs moyenne",
        "Hétérogénéité / revenu permanent"
      ],
      "checklist": [
        "Je calcule ΔC ≈ c·ΔYd sur un exemple",
        "Je liste 3 facteurs qui déplacent c"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Investissement, efficacité marginale du capital",
      "sub": "Le pilier I — volatile",
      "body": "Dans la GT, l’investissement dépend notamment de l’efficacité marginale du capital (rendement attendu des projets) confrontée au taux d’intérêt, dans un climat d’anticipations. Pédagogiquement : I est plus volatile que C parce qu’il repose sur des paris à long horizon, révisables brutalement.\n\nConséquences : une crise de confiance ou de financement peut faire chuter I même si l’épargne désirée des ménages augmente. Le revenu d’équilibre peut alors baisser jusqu’à ce que l’épargne réalisée s’aligne (via Y plus bas) — intuition du paradoxe et du multiplicateur.\n\nLimites : le canal taux → I est empiriquement bruyant (q de Tobin, accélérateur, crédit rationné, incertitude). Les Autrichiens insistent sur la structure temporelle des projets ; les monétaristes sur les impulsions monétaires globales. Aucun canal unique n’épuise I.",
      "detail": "",
      "institution": "Comptes : FBCF / private nonresidential investment (BEA) — séries à lire avec stocks et profits.",
      "error": "Lire la Bourse comme mesure directe de I.",
      "example": "Capex guidance des entreprises + commandes de biens d’équipement = meilleurs proxies de I que le seul S&P 500.",
      "key": "I = volatil, anticipatif, financièrement contraint.",
      "bullets": [
        "MEC / anticipations",
        "Volatilité vs C",
        "Canaux multiples"
      ],
      "checklist": [
        "Je distingue I et prix d’actifs",
        "Je cite un proxy de capex"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Épargne et investissement : égalisation par le revenu",
      "sub": "Cœur du raisonnement",
      "body": "En comptes nationaux, dans une économie fermée simplifiée sans État, l’égalité S = I est une identité ex post. Le débat théorique porte sur le mécanisme d’égalisation ex ante : par le taux d’intérêt (lecture classique stylisée) ou aussi par ajustement du revenu/emploi (lecture keynésienne de sous-emploi).\n\nSi les ménages désirent épargner plus pour un Y donné, mais que I ne augmente pas (voire baisse), Y peut chuter jusqu’à ce que l’épargne réalisée redevienne compatible avec I. Ce n’est pas de la magie : ce sont des compressions de production, d’emplois et de revenus.\n\nAvec État et extérieur, les identités s’enrichissent (épargne privée, solde public, compte courant). Gardez l’idée : les intentions peuvent diverger ; les quantités s’ajustent.",
      "detail": "",
      "institution": "",
      "error": "Confondre identité ex post et mécanisme causal unique.",
      "example": "Hausse du taux d’épargne des ménages + chute de I → récession de demande possible — hypothèse à croiser avec données de crédit et d’offre.",
      "key": "Identité S=I ≠ théorie de l’ajustement.",
      "bullets": [
        "Ex ante vs ex post",
        "Ajustement par Y",
        "Extension G et NX"
      ],
      "checklist": [
        "Je sépare identité et causalité",
        "J’écris un scénario S↑ I↓"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Le paradoxe de l’épargne",
      "sub": "Logique et domaine de validité",
      "body": "Paradoxe (version pédagogique) : si tous les agents tentent d’épargner davantage en même temps, sans hausse correspondante de l’investissement, le revenu agrégé peut baisser et l’épargne totale réalisée peut stagner ou baisser. Ce qui est vertueux au niveau individuel peut être collectivement contractif en sous-emploi.\n\nCe que le paradoxe ne dit pas : que l’épargne soit toujours nuisible ; que le long terme d’accumulation du capital soit sans valeur ; qu’en économie d’offre contrainte ou de plein emploi, la même logique s’applique. En régime de goulot d’offre, une hausse d’épargne peut au contraire libérer des ressources pour I ou réduire des tensions.\n\nTorinvest : utilisez le paradoxe comme alerte de coordination en récession financière — jamais comme morale anti-épargne permanente.",
      "detail": "Le thème apparaît dans la tradition keynésienne / de sous-emploi ; des formulations proches existent chez d’autres auteurs de l’entre-deux-guerres. Ne l’invoquez pas hors contexte.\n\nFormulation de prudence : le paradoxe est un argument de composition des comportements, proche des idées de fallacy of composition. Il ne remplace pas une analyse de solvabilité bancaire ni une analyse d’offre. En 2021–22, invoquer le paradoxe pendant une phase de tensions de prix et de goulots aurait été un mauvais diagnostic de régime.",
      "institution": "",
      "error": "Dire à un ménage surendetté que « épargner est paradoxal donc inutile ».",
      "example": "2008–2009 : désendettement privé + chute de I — lecture de paradoxe possible, à croiser avec stress bancaire.",
      "key": "Paradoxe = coordination en sous-emploi ; pas une éthique anti-épargne.",
      "bullets": [
        "Individuel vs agrégé",
        "Condition de sous-emploi",
        "Contre-exemple offre contrainte"
      ],
      "checklist": [
        "Je formule le paradoxe en 3 phrases",
        "J’ajoute son invalidation"
      ],
      "schema": "paradoxe-epargne",
      "readMin": 7
    },
    {
      "title": "Animal spirits et incertitude",
      "sub": "Au-delà du calcul probabiliste simple",
      "body": "Keynes insiste sur l’incertitude qui n’est pas toujours réductible à un risque probabilisable (proximité avec Knight sur l’incertitude). Les décisions d’investir reposent alors sur des conventions, des états d’esprit, des « animal spirits » — formule célèbre qui désigne l’élan spontané à agir plutôt qu’un calcul exhaustif.\n\nUsage desk : les chocs de confiance, les ruptures de narratif, les gels d’investissement après panique sont des objets légitimes. Abus : traiter animal spirits comme fourre-tout non falsifiable (« ça a baissé parce que animal spirits ») sans données (capex, enquêtes, spreads, volumes).\n\nLes New Keynesians formalisent souvent via frictions et anticipations rationnelles ; les post-keynésiens radicalisent l’incertitude. Encore une fois : même famille, grilles différentes.",
      "detail": "",
      "institution": "",
      "error": "Remplacer toute analyse par « sentiment » vendor.",
      "example": "Chute simultanée des intentions d’investissement, hausse VIX/spreads crédit, gel des IPO = faisceau compatible avec choc d’animal spirits — toujours concurrent d’un choc de bilan.",
      "key": "Animal spirits = hypothèse sur l’investissement sous incertitude ; exiger des proxies.",
      "bullets": [
        "Incertitude vs risque",
        "Conventions",
        "Proxies observables"
      ],
      "checklist": [
        "Je définis sans mysticisme",
        "Je liste 3 proxies"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Sous-emploi et rigidités",
      "sub": "Pourquoi l’ajustement peut être lent",
      "body": "Pour que la demande déplace Y réel, il faut souvent des rigidités ou frictions : salaires nominaux qui ne baissent pas assez vite, prix stickiness, contrats, monnaie non neutre à court terme, contraintes de crédit. Les New Keynesians placent ces frictions au centre ; la GT insiste aussi sur propriétés monétaires et anticipations.\n\nContrepoints : si les prix sont flexibles et la monnaie neutre rapidement, ou si le choc est réel d’offre, la grille « pure demande » perd de la pertinence. La stagflation (IE17) rappelera ce point.\n\nMéthode : avant d’appliquer un récit de demande, diagnostiquez chômage, capacités, goulots, inflation sous-jacente, conditions financières.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Sans frictions / sous-emploi, la demande effective pèse autrement.",
      "bullets": [
        "Rigidités",
        "Crédit",
        "Diagnostic d’offre"
      ],
      "checklist": [
        "Checklist offre/demande avant récit",
        "Je cite un indicateur de capacité"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Lecture conjoncturelle — consommation et confiance",
      "sub": "Application prudente",
      "body": "Données typiques : ventes au détail, consommation des ménages (comptes), taux d’épargne, crédit à la consommation, indices de confiance (Conference Board, INSEE, etc.), revenus réels.\n\nProcédure : (1) faits et révisions ; (2) hypothèse de demande (PMC, richesse, crédit) ; (3) hypothèse rivale (offre, saisonnalité, bruit) ; (4) implication marchés conditionnelle (cycliques, taux, FX) ; (5) invalidation.\n\nErreur classique : trader un chiffre de confiance isolé sans revenus réels ni crédit.",
      "detail": "",
      "institution": "BLS / BEA (US) ; INSEE ; Eurostat — toujours lire les notes méthodologiques.",
      "error": "Signal automatique risk-on sur hausse de confiance.",
      "example": "",
      "key": "Consommation = faisceau de séries + rivaux.",
      "bullets": [
        "Ventes / épargne",
        "Crédit",
        "Invalidation"
      ],
      "checklist": [
        "Faisceau de 4 séries listé",
        "Une rivale écrite"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Limites et critiques du module",
      "sub": "Obligatoires",
      "body": "(1) Sous-estimation de l’offre et des chocs réels. (2) PMC instable / hétérogène. (3) Paradoxe abusé hors sous-emploi. (4) Animal spirits non falsifiables si mal utilisés. (5) Ouverture : fuites vers importations. (6) Finance : bilans et solvabilité peuvent dominer la « demande » pure. (7) Lecture AT : structure du capital et taux. (8) Lecture monétariste : impulsions nominales.\n\nMaîtriser ces limites est requis pour le quiz autant que les définitions.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Demande effective sans critiques = dogme.",
      "bullets": [
        "Offre",
        "PMC",
        "Finance / ouverture"
      ],
      "checklist": [
        "5 critiques citées",
        "Domaine de validité du paradoxe rappelé"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Erreurs fréquentes",
      "sub": "Pièges",
      "body": "(1) Demande effective = sentiment. (2) I = Bourse. (3) Paradoxe = épargne toujours mauvaise. (4) PMC constante. (5) Ignorer l’offre. (6) Oublier NX et G. (7) Transformer animal spirits en excuse narrative.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Anti-pièges avant IE14.",
      "bullets": [
        "Définitions serrées",
        "Domaines de validité"
      ],
      "checklist": [
        "7 pièges relus"
      ],
      "schema": "",
      "readMin": 4
    },
    {
      "title": "Transition — Vers le multiplicateur (IE14)",
      "sub": "Pont",
      "body": "Vous tenez C, c, I, paradoxe et animal spirits. IE14 formalise l’amplification : le multiplicateur, ses fuites, ses limites empiriques et politiques.\n\nQuestion guide : « Si G augmente de 1 et que c=0,6 avec fuites fiscales et d’import, que devient k — et que peut faire la banque centrale ? »",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "IE13 = demande ; IE14 = amplification.",
      "bullets": [
        "Multiplicateur",
        "Fuites",
        "Limites"
      ],
      "checklist": [
        "Objectifs IE13 OK",
        "PMC définie"
      ],
      "schema": "",
      "readMin": 4
    }
  ],
  "practice": [
    {
      "q": "Si c = 0,75 et le revenu disponible augmente de 100 (ceteris paribus pédagogique), la hausse de consommation suggérée par la PMC est :",
      "options": [
        "25",
        "75",
        "100",
        "175"
      ],
      "answer": 1,
      "explain": "ΔC ≈ c·ΔYd = 0,75×100 = 75. Le reste est épargné dans ce modèle simple."
    },
    {
      "q": "Le paradoxe de l’épargne est surtout pertinent lorsque :",
      "options": [
        "L’économie est clairement contrainte par l’offre et en surchauffe",
        "Il y a sous-emploi et l’investissement ne prend pas le relais",
        "Les comptes nationaux interdisent S=I",
        "Les animal spirits sont interdits par la loi"
      ],
      "answer": 1,
      "explain": "Le paradoxe est une logique de coordination en sous-emploi, pas une loi anti-épargne universelle."
    },
    {
      "q": "Quelle phrase respecte le mieux l’usage Torinvest d’« animal spirits » ?",
      "options": [
        "C’est la cause unique et non mesurable de tout cycle",
        "Hypothèse sur l’élan d’investir sous incertitude, à corroborer par des proxies",
        "Synonyme exact de l’IPC",
        "Preuve que IS-LM est faux"
      ],
      "answer": 1,
      "explain": "Exiger des proxies (capex, enquêtes, spreads) ; refuser le fourre-tout."
    }
  ],
  "quiz": [
    {
      "q": "La demande effective, au sens pédagogique keynésien, désigne surtout :",
      "options": [
        "Le souhait moral de consommer plus",
        "Le niveau de demande anticipée qui valide un volume de production/emploi",
        "Une identité Eurostat",
        "Le seul PMI manufacturier"
      ],
      "answer": 1,
      "explain": "Point de validation production/emploi via demande anticipée.",
      "wrongExplain": "Ce n’est ni une identité comptable ni un indice unique."
    },
    {
      "q": "Dans C = C0 + c·Yd, c est :",
      "options": [
        "Toujours égal à 1",
        "La propension marginale à consommer",
        "Le multiplicateur monétaire",
        "Le taux directeur"
      ],
      "answer": 1,
      "explain": "PMC = part consommée d’un euro additionnel de revenu disponible (modèle).",
      "wrongExplain": "Ce n’est pas le taux directeur ni une loi c=1."
    },
    {
      "q": "Pourquoi I est-il souvent plus volatile que C dans la grille keynésienne ?",
      "options": [
        "Parce que I égale toujours le déficit public",
        "Parce qu’il dépend d’anticipations longues et de conditions financières révisables",
        "Parce que C n’existe pas",
        "Parce que les comptes nationaux excluent I"
      ],
      "answer": 1,
      "explain": "Horizon long + incertitude + finance.",
      "wrongExplain": "C existe ; I n’est pas défini comme le déficit."
    },
    {
      "q": "S = I en économie fermée simplifiée sans État est d’abord :",
      "options": [
        "Une preuve que le taux d’intérêt ajuste toujours",
        "Une identité ex post des comptes",
        "Une règle de trading",
        "Une négation du paradoxe de l’épargne"
      ],
      "answer": 1,
      "explain": "Identité ex post ; le mécanisme d’égalisation est théorique.",
      "wrongExplain": "L’identité n’implique pas un mécanisme unique."
    },
    {
      "q": "Le paradoxe de l’épargne ne justifie pas :",
      "options": [
        "D’étudier les récessions de demande",
        "De conseiller à tout ménage d’arrêter d’épargner en toutes circonstances",
        "De croiser épargne et investissement",
        "De lire le taux d’épargne"
      ],
      "answer": 1,
      "explain": "Pas une morale anti-épargne universelle.",
      "wrongExplain": "Le paradoxe a un domaine de validité (sous-emploi)."
    },
    {
      "q": "Une critique sérieuse de l’usage naïf de la PMC est :",
      "options": [
        "Elle n’apparaît dans aucun manuel",
        "Elle varie selon distribution, crédit, richesse et n’est pas constante",
        "Elle prouve la loi de Say",
        "Elle remplace le PIB"
      ],
      "answer": 1,
      "explain": "Hétérogénéité et instabilité empirique.",
      "wrongExplain": "La PMC est partout dans les manuels introductifs ; ce n’est pas une preuve de Say."
    },
    {
      "q": "Animal spirits chez Keynes renvoient surtout à :",
      "options": [
        "Une série officielle d’Eurostat",
        "L’élan à agir/investir sous incertitude non pleinement probabilisable",
        "La règle de Taylor",
        "Le triangle de Hayek"
      ],
      "answer": 1,
      "explain": "Incertitude et conventions d’investissement.",
      "wrongExplain": "Ce n’est pas une série statistique officielle."
    },
    {
      "q": "Avant d’appliquer un récit pur de demande, Torinvest demande de vérifier notamment :",
      "options": [
        "Uniquement le cours de l’or",
        "Capacités, goulots, inflation, conditions financières",
        "Que IS-LM soit interdit",
        "Que la PMC soit = 1"
      ],
      "answer": 1,
      "explain": "Diagnostic d’offre et de finance.",
      "wrongExplain": "L’or seul ne diagnostique pas le régime."
    },
    {
      "q": "IE14 portera surtout sur :",
      "options": [
        "Le multiplicateur et ses fuites",
        "La praxéologie",
        "L’étalon-or uniquement",
        "Le certificat final"
      ],
      "answer": 0,
      "explain": "Suite naturelle.",
      "wrongExplain": "Praxéologie = Partie II ; certificat = plus loin."
    }
  ],
  "review": {
    "title": "Fiche révision — Demande effective",
    "bullets": [
      "Demande effective = demande anticipée validant production/emploi",
      "C = C0 + cYd ; PMC conditionnelle",
      "I volatile (anticipations, finance)",
      "S=I identité ≠ mécanisme",
      "Paradoxe de l’épargne : sous-emploi seulement",
      "Animal spirits = incertitude + proxies",
      "Toujours diagnostiquer l’offre",
      "Suite : multiplicateur IE14"
    ]
  },
  "glossary": [
    {
      "term": "Demande effective",
      "def": "Niveau de demande anticipée qui justifie un volume donné de production et d’emploi dans la grille keynésienne."
    },
    {
      "term": "Propension marginale à consommer (PMC)",
      "def": "Fraction d’une variation de revenu disponible qui se traduit en consommation additionnelle (modèle)."
    },
    {
      "term": "Consommation autonome",
      "def": "Composante de C ne dépendant pas du revenu courant dans la forme linéaire simple."
    },
    {
      "term": "Efficacité marginale du capital",
      "def": "Notion keynésienne de rendement attendu des projets d’investissement, confronté au taux d’intérêt."
    },
    {
      "term": "Paradoxe de l’épargne",
      "def": "Tentative collective d’épargner plus pouvant réduire Y et l’épargne réalisée en sous-emploi si I ne prend pas le relais."
    },
    {
      "term": "Animal spirits",
      "def": "Élan spontané à entreprendre / investir sous incertitude, au-delà d’un calcul probabiliste exhaustif."
    },
    {
      "term": "Revenu disponible",
      "def": "Revenu après impôts et transferts, base usuelle de la fonction de consommation pédagogique."
    },
    {
      "term": "Sous-emploi",
      "def": "Ressources (travail, capacités) durablement sous-utilisées par rapport à une référence de plein emploi / potentiel."
    }
  ],
  "sources": [
    "John Maynard Keynes — The General Theory of Employment, Interest and Money (1936) : demande effective, consommation, investissement, incertitude",
    "John Maynard Keynes — formulaisons sur animal spirits dans la General Theory (chapitre sur l’état de l’investissement à long terme)",
    "Milton Friedman — A Theory of the Consumption Function (1957) : revenu permanent (contrepoids)",
    "Franco Modigliani — travaux sur le cycle de vie de la consommation (contrepoids)",
    "INSEE / Eurostat / BEA — comptes de revenus et dépenses des ménages",
    "Conference Board — Consumer Confidence Index (indicateur d’enquête US)",
    "Hyman P. Minsky — Stabilizing an Unstable Economy (1986) : investissement et fragilité (lien)"
  ],
  "schemas": [
    {
      "id": "demande-effective",
      "title": "Demande effective et production",
      "caption": "Schéma pédagogique : demande anticipée ↔ emploi/production sous capacités oisives."
    },
    {
      "id": "paradoxe-epargne",
      "title": "Paradoxe de l’épargne",
      "caption": "Hausse du désir d’épargner sans I → Y↓ possible en sous-emploi."
    }
  ]
};
