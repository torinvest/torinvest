"use strict";

/**
 * Module 16 — Le modèle IS-LM
 * Torinvest · L'Intelligence Économique
 */
module.exports = {
  "id": "ie16-is-lm",
  "objectives": [
    "Expliquer les courbes IS et LM et leur intersection comme équilibre pédagogique biens/monnaie",
    "Analyser les policy mixes budgétaire et monétaire dans le plan (Y, i)",
    "Définir la trappe à liquidité et ses implications pour l’efficacité relative des politiques",
    "Situer les limites d’IS-LM (statique, prix, anticipations, finance moderne)",
    "Introduire IS-MP comme héritier contemporain plus proche du ciblage de taux",
    "Évoquer l’ouverture (Mundell–Fleming) sans en faire un cours complet"
  ],
  "steps": [
    {
      "title": "Introduction — Une carte, pas le territoire",
      "sub": "Hicks 1937 et après",
      "body": "IS-LM est la carte scolaire la plus influente du keynésianisme de synthèse. Elle place le revenu Y et le taux d’intérêt i dans un plan, avec une courbe IS (équilibre du marché des biens) et une courbe LM (équilibre du marché monétaire). L’intersection donne un couple (Y, i) d’équilibre simultané sous hypothèses de prix fixes à court terme.\n\nCe module enseigne la mécanique et les policy mixes, puis insiste sur ce qu’IS-LM ne capture pas : dynamique d’inflation, anticipation forward guidance, intermédiation moderne, structure du capital, risques bancaires. Hicks lui-même a pris des distances avec certaines lectures excessives de son appareil.\n\nTorinvest : maîtrisez IS-LM pour lire 70 ans de notes macro ; ne le priez pas.",
      "detail": "",
      "institution": "John Hicks — Mr. Keynes and the Classics (Econometrica, 1937).",
      "error": "Prendre IS-LM pour une description littérale de la zone euro 2026.",
      "example": "",
      "key": "Carte pédagogique à prix (souvent) fixes.",
      "bullets": [
        "IS",
        "LM",
        "Trappe / IS-MP"
      ],
      "checklist": [
        "IE15 policy mix rappelé",
        "Je refuse le littéralisme"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Objectifs d’apprentissage",
      "sub": "Compétences",
      "body": "Vous saurez dériver intuitivement IS et LM ; déplacer chaque courbe ; comparer efficacité budgétaire vs monétaire selon pentes ; expliquer la trappe ; citer trois critiques ; définir IS-MP ; mentionner Mundell–Fleming en économie ouverte.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Mécanique + critiques + héritiers.",
      "bullets": [
        "Déplacements",
        "Trappe",
        "IS-MP"
      ],
      "checklist": [
        "Objectifs lus"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Prérequis",
      "sub": "Multiplicateur et monnaie",
      "body": "Prérequis : multiplicateur (IE14) ; demande de monnaie / liquidité (IE03, IE12) ; budget (IE15). Maths : lectures de pentes et déplacements de courbes — niveau graphique, pas de dérivées exigées.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "IE03 + IE14–15.",
      "bullets": [
        "k",
        "Préférence pour liquidité",
        "G et M"
      ],
      "checklist": [
        "Je définis demande de monnaie transactionnelle",
        "Je définis I(i)"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "La courbe IS",
      "sub": "Équilibre des biens",
      "body": "IS (« Investment–Saving ») relie les couples (Y, i) tels que le marché des biens est en équilibre : Y = C(Y−T) + I(i) + G (+ NX dans l’ouvert). Intuition : un taux i plus élevé réduit I (et parfois C durable) ⇒ pour équilibrer, Y plus bas. Donc IS est décroissante dans le plan (Y, i).\n\nDéplacements : ↑G ou ↓T ou ↑confiance d’investissement déplacent IS à droite (plus de Y pour un i donné). ↑impôts ou pessimisme d’I déplacent à gauche.\n\nLien multiplicateur : la taille du déplacement horizontal de Y pour un ΔG dépend de k et de la sensibilité de I aux taux (qui intervient via l’interaction avec LM).\n\nMicro-fondement intuitif de la pente : si I réagit peu au taux (entreprises rationnées par le crédit, ou anticipations dominantes), IS est plus verticale — le budget déplace alors surtout Y avec moins d’effet via i, et la monétaire via i est moins puissante sur I. À l’inverse, une forte sensibilité de I et des biens durables au taux aplatit IS.",
      "detail": "La pente de IS dépend de la sensibilité de I au taux et de la PMC/fuites : I très sensible → IS plus plate.",
      "institution": "",
      "error": "Croire qu’IS « est » l’épargne nationale mesurée.",
      "example": "Plan de relance G ↑ → IS droîte — puis voir ce que LM autorise pour (Y, i).",
      "key": "IS = biens ; décroissante ; se déplace avec la demande autonome.",
      "bullets": [
        "Y=C+I(i)+G",
        "Pente",
        "Déplacements G/T/I"
      ],
      "checklist": [
        "Je dessine IS",
        "Je déplace pour ΔG"
      ],
      "schema": "is-curve",
      "readMin": 7
    },
    {
      "title": "La courbe LM",
      "sub": "Équilibre monétaire",
      "body": "LM (« Liquidity–Money ») relie les (Y, i) tels que la demande de monnaie égale l’offre réelle M/P. Demande : transactions ↑ avec Y ; spéculative / préférence pour liquidité ↓ avec i (coût de détention du cash). Offre : M fixée par la BC dans le modèle pédagogique, P fixe à court terme.\n\nIntuition de pente : si Y ↑, demande de monnaie ↑ ; pour équilibrer avec M donné, i doit ↑ (inciter à moins de liquidité). LM croissante.\n\nDéplacements : ↑M (ou ↓P) déplace LM à droite/bas (i plus bas pour un Y donné). ↓M déplace à gauche.\n\nLimite moderne majeure : les BC ciblent souvent un taux, pas M0/M2 au sens du manuel 1960 — d’où IS-MP plus loin.\n\nDemande de monnaie : motifs transaction, précaution, spéculation (GT). En régime de taux d’intérêt administré proche de zéro, le motif spéculatif / thésaurisation peut dominer — pont vers la trappe. En régime de réserves abondantes post-QE, l’offre « M » du manuel ne correspond plus à la contrainte opérationnelle : d’où le basculement pédagogique vers MP.",
      "detail": "",
      "institution": "Banques centrales — aujourd’hui pilotage par taux et corridor ; LM « quantité » est pédagogique.",
      "error": "Identifier LM à la réalité opérationnelle du QE sans translation.",
      "example": "Expansion monétaire pédagogique → LM droite → i↓ Y↑ le long de IS.",
      "key": "LM = monnaie ; croissante ; se déplace avec M/P.",
      "bullets": [
        "L(Y,i)=M/P",
        "Pente",
        "ΔM"
      ],
      "checklist": [
        "Je dessine LM",
        "Je déplace pour ΔM"
      ],
      "schema": "lm-curve",
      "readMin": 7
    },
    {
      "title": "Équilibre et policy mixes",
      "sub": "Ce que le croisement raconte",
      "body": "L’intersection IS–LM donne (Y*, i*). Politique budgétaire expansive : IS → ; Y↑ i↑ (si LM inchangée) — éviction partielle via taux. Politique monétaire expansive : LM → ; Y↑ i↓.\n\nMix : stimulus G + monétaire accommodante peut soutenir Y avec i plus stable. Mix restrictif inverse.\n\nPentes : si LM très pentue (monnaie peu sensible au taux / ou quantité stricte), la monétaire est puissante et le budget évince fort. Si LM plate, le budget gagne en efficacité relative et la monétaire classique faiblit — extrême = trappe.",
      "detail": "Ces comparaisons d’efficacité relative sont le cœur pédagogique des manuels d’après-guerre.",
      "institution": "",
      "error": "Conclure qu’un mix est optimal normativement sans critères.",
      "example": "1970s vs 2009 : régimes et pentes « effectives » différents — ne pas recycler le même slide.",
      "key": "Mix = déplacements conjoints ; pentes = efficacité relative.",
      "bullets": [
        "ΔG",
        "ΔM",
        "Éviction via i"
      ],
      "checklist": [
        "4 déplacements racontés",
        "Lien avec crowding out IE15"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Trappe à liquidité",
      "sub": "LM plate",
      "body": "Trappe : à un taux nominal déjà très bas, la demande de monnaie devient extrêmement élastique au taux — LM localement horizontale. Injecter M ne fait plus baisser i (les agents thésaurisent). Alors la politique monétaire « classique » via i perd son levier, tandis qu’un déplacement d’IS (budget) peut encore augmenter Y.\n\nKeynes discute des situations de préférence extrême pour la liquidité ; le Japon des années 1990–2000 et la période post-2008 à taux proches de zéro ont relancé le vocabulaire (Krugman et d’autres sur la trappe).\n\nLimites : même en ZLB, les BC ont utiliséé bilan, forward guidance, taux négatifs, QLFR — IS-LM simple sous-estime ces canaux. La trappe n’implique pas « la monnaie ne compte plus » en tout sens.",
      "detail": "Krugman (années 1990) popularise auprès des économistes de politique la lecture « Japon en trappe » avec un modèle à générations / anticipations. Ce n’est pas une preuve que toute économie à taux bas est identique ; c’est un cadre pour penser l’inefficacité du canal taux nominal classique. Les outils de bilan (QE) cherchent d’autres canaux (primes de terme, portefeuille) — hors IS-LM strict.",
      "institution": "Débats académiques Japon / ZLB ; travaux de Krugman sur la liquidity trap (années 1990).",
      "error": "Dire qu’en trappe toute politique monétaire est impossible.",
      "example": "ZLB 2009 : budget + outils non conventionnels — hors cadre IS-LM strict.",
      "key": "Trappe = limite du canal taux classique ; pas fin de la monnaie.",
      "bullets": [
        "LM plate",
        "Efficacité relative de G",
        "Outils non conventionnels hors modèle"
      ],
      "checklist": [
        "Je définis la trappe",
        "Je cite une limite du modèle en ZLB"
      ],
      "schema": "",
      "readMin": 7
    },
    {
      "title": "Critiques d’IS-LM",
      "sub": "Obligatoires",
      "body": "(1) Prix fixes / offre absente ou sommaire. (2) Statique : peu d’anticipations, pas de dynamique d’inflation. (3) Agrégat I sans structure de capital (critique AT). (4) Monnaie exogène vs endogène / ciblage de taux. (5) Pas de banques / crédit / défauts (Minsky hors cadre). (6) Fidélité douteuse à la GT (incertitude radicale aplatée). (7) Économie fermée dans la version de base.\n\nCes critiques expliquent le passage aux modèles IS-MP, New Keynesian, DSGE — qui ont leurs propres limites.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "IS-LM utile et insuffisant.",
      "bullets": [
        "Prix",
        "Anticipations",
        "Finance"
      ],
      "checklist": [
        "5 critiques listées",
        "Je ne jette pas l’outil pour autant"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "IS-MP — héritier pédagogique",
      "sub": "Ciblage de taux",
      "body": "David Romer et d’autres proposent de remplacer LM par une règle de politique monétaire MP : la BC fixe i en fonction de Y et/ou d’inflation (esprit Taylor). Le plan devient plus proche de la pratique moderne du corridor de taux.\n\nIntuition : un choc IS (demande) rencontre une réaction de taux le long de MP. En ZLB, MP devient contrainte (taux plancher) — analogue moderne de la trappe.\n\nPour le desk : IS-MP aide à penser « la Fed réagit comment à un surprise NFP / ISM ? » mieux que LM quantité 1965.\n\nExercice graphique : dessinez IS-MP avec un plancher à i=0. Un choc IS négatif qui pousse l’équilibre désiré sous le plancher laisse Y déterminé par IS au plancher — la MP ne peut plus baisser i. Le budget (ou une hausse d’inflation anticipée qui baisse le taux réel) redevient central dans ce récit. Ajoutez ensuite une critique : anticipation fiscale, spreads, banques.",
      "detail": "IS-MP reste stylisé : pas un modèle de marché obligataire complet ni de prime de terme.",
      "institution": "",
      "error": "Croire qu’IS-MP capture le QE et le shadow banking.",
      "example": "",
      "key": "IS-MP = LM adaptée au ciblage de taux.",
      "bullets": [
        "Règle MP",
        "ZLB comme contrainte",
        "Desk"
      ],
      "checklist": [
        "Je contraste LM et MP",
        "Je place le plancher de taux"
      ],
      "schema": "",
      "readMin": 6
    },
    {
      "title": "Aperçu Mundell–Fleming",
      "sub": "Économie ouverte",
      "body": "En économie ouverte avec mobilité des capitaux, le régime de change change tout. Version pédagogique Mundell–Fleming : sous changes flexibles et mobilité parfaite, la monétaire déplace Y via le change, tandis que le budget peut être contré par appréciation ; sous changes fixes, c’est souvent l’inverse (monétaire contrainte).\n\nNe retenez que l’idée : ouvrir IS-LM sans régime de change est trompeur pour la zone euro, le UK ou les EM.",
      "detail": "",
      "institution": "Mundell et Fleming — travaux fondateurs des années 1960 sur policy sous mobilité des capitaux.",
      "error": "Appliquer le résultat US fermé à une petite économie ouverte.",
      "example": "",
      "key": "Change + mobilité = autre efficacité relative.",
      "bullets": [
        "Flex vs fixe",
        "Capitaux",
        "Zone euro ≠ US"
      ],
      "checklist": [
        "Je nomme le régime de change avant un mix",
        "Je cite Mundell–Fleming au niveau idée"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Cas — lire une note « IS-LM » de banque",
      "sub": "Hygiène",
      "body": "Beaucoup de notes utilisent encore le langage IS-LM sans le dessiner. Traduisez : « fiscal impulse » = IS ; « tight money » = LM/MP ; « liquidity trap » = plancher ; « crowding out » = i↑ le long de LM.\n\nPuis demandez ce qui manque : inflation, bilan BC, crédit privé, change. Complétez par une grille rivale (AT / monétaire).",
      "detail": "Lexique de note type : « hard landing » ≈ IS trop à gauche + MP restrictive ; « soft landing » ≈ IS qui ralentit juste assez pour que MP pivote sans récession profonde ; « fiscal dominance fear » ≈ IS budgétaire qui force la main à MP. Traduisez, puis cherchez les données manquantes.",
      "institution": "",
      "error": "Accepter la note comme carte complète.",
      "example": "",
      "key": "Traduire + compléter.",
      "bullets": [
        "Lexique",
        "Trous",
        "Rivale"
      ],
      "checklist": [
        "Une note traduite",
        "Trois trous listés"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Application marchés",
      "sub": "Taux et risque",
      "body": "Dans l’esprit IS-LM/IS-MP : surprise de demande positive → Y↑ et i de policy / yields ↑ possibles ; surprise monétaire restrictive → i↑ Y↓ (conditionnel). Trappe : budgétaire et crédibilité de la dette pèsent plus sur le narratif.\n\nInvalidations : choc d’offre (stagflation), rupture financière (Minsky), change.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Scénarios conditionnels issus des déplacements.",
      "bullets": [
        "Demande",
        "Monétaire",
        "Offre comme invalidation"
      ],
      "checklist": [
        "2 scénarios écrits",
        "1 invalidation offre"
      ],
      "schema": "",
      "readMin": 5
    },
    {
      "title": "Erreurs fréquentes",
      "sub": "Pièges",
      "body": "(1) IS-LM = Keynes littéral. (2) Oublier les prix. (3) LM = opérations réelles de BC 2020s. (4) Trappe = monnaie inutile. (5) Ignorer l’ouvert. (6) Policy mix normatif caché. (7) Pas de critique AT/Minsky.",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "Anti-pièges.",
      "bullets": [
        "Carte",
        "Modernisation IS-MP",
        "Critiques"
      ],
      "checklist": [
        "7 OK"
      ],
      "schema": "",
      "readMin": 3
    },
    {
      "title": "Transition — Chômage et inflation (IE17)",
      "sub": "Pont",
      "body": "IS-LM à prix fixes laisse l’inflation hors champ. IE17 ouvre Phillips, rigidités, anticipations et Minsky.\n\nQuestion guide : « Que se passe-t-il si la demande pousse Y alors que les anticipations d’inflation se désancrent ? »",
      "detail": "",
      "institution": "",
      "error": "",
      "example": "",
      "key": "De (Y,i) à (u,π).",
      "bullets": [
        "Phillips",
        "Anticipations",
        "Minsky"
      ],
      "checklist": [
        "IE16 objectifs OK"
      ],
      "schema": "",
      "readMin": 3
    }
  ],
  "practice": [
    {
      "q": "Dans le plan (Y, i), une hausse de G déplace surtout :",
      "options": [
        "LM à gauche",
        "IS à droite",
        "LM verticalement en loi",
        "IS hors du graphique toujours"
      ],
      "answer": 1,
      "explain": "Demande de biens ↑ → IS droite."
    },
    {
      "q": "Une LM localement horizontale évoque :",
      "options": [
        "Le plein emploi classique forcé",
        "Une trappe à liquidité / forte élasticité de demande de monnaie au taux",
        "L’ABCT",
        "Une identité S=I fausse"
      ],
      "answer": 1,
      "explain": "Trappe pédagogique."
    },
    {
      "q": "IS-MP remplace surtout LM par :",
      "options": [
        "Une règle de ciblage de taux / réaction de policy",
        "Le triangle de Hayek",
        "Une identité de comptes",
        "Un indice PMI"
      ],
      "answer": 0,
      "explain": "MP = monetary policy rule."
    }
  ],
  "quiz": [
    {
      "q": "IS est typiquement :",
      "options": [
        "Croissante car i↑ stimule toujours I",
        "Décroissante car i↑ réduit I et donc Y d’équilibre biens",
        "Verticale par loi naturelle",
        "Identique à LM"
      ],
      "answer": 1,
      "explain": "Sensibilité de I au taux.",
      "wrongExplain": "IS ≠ LM."
    },
    {
      "q": "LM croît avec Y parce que :",
      "options": [
        "La BC fixe toujours Y",
        "Une hausse de Y augmente la demande de monnaie transactionnelle, exigeant i↑ si M/P donné",
        "Les prix sont flexibles instantanément dans le modèle de base",
        "G disparaît"
      ],
      "answer": 1,
      "explain": "L(Y,i)=M/P.",
      "wrongExplain": "Le modèle de base fixe souvent P."
    },
    {
      "q": "Policy mix expansif budget + monnaie accommodante vise surtout à :",
      "options": [
        "Garantir l’or",
        "Soutenir Y en limitant la hausse de i",
        "Interdire I",
        "Fixer la PMC à 1"
      ],
      "answer": 1,
      "explain": "IS et LM se déplacent de conserve.",
      "wrongExplain": "Pas une politique d’étalon-or."
    },
    {
      "q": "Dans une trappe à liquidité pédagogique, l’efficacité relative du budget :",
      "options": [
        "Devient nulle",
        "Augmente par rapport à la monétaire classique via i",
        "Force k=0",
        "Supprime LM"
      ],
      "answer": 1,
      "explain": "LM plate → ΔIS compte davantage.",
      "wrongExplain": "Le budget n’est pas nul pour autant."
    },
    {
      "q": "Critique AT fréquente d’IS-LM :",
      "options": [
        "Trop de structure de capital",
        "Agrégation de I sans structure temporelle du capital",
        "Absence totale de taux d’intérêt",
        "Interdiction de G"
      ],
      "answer": 1,
      "explain": "I agrégé vs stades de production.",
      "wrongExplain": "IS-LM a bien un taux ; il agrège I."
    },
    {
      "q": "Mundell–Fleming ajoute surtout :",
      "options": [
        "La praxéologie",
        "Change et mobilité des capitaux dans l’efficacité des policies",
        "Le Bitcoin",
        "La seule courbe de Phillips"
      ],
      "answer": 1,
      "explain": "Économie ouverte.",
      "wrongExplain": "Pas Phillips seule."
    },
    {
      "q": "Hicks 1937 est le jalon de :",
      "options": [
        "Human Action",
        "IS-LM",
        "Prices and Production",
        "Taylor 1993"
      ],
      "answer": 1,
      "explain": "Mr. Keynes and the Classics.",
      "wrongExplain": "Autres ouvrages = autres auteurs."
    },
    {
      "q": "Pourquoi LM « quantité » est-elle datée opérationnellement ?",
      "options": [
        "Parce que les BC n’existent plus",
        "Parce que beaucoup de BC pilotent un taux plutôt qu’une quantité stricte de monnaie",
        "Parce qu’IS a disparu",
        "Parce que Y n’est plus mesuré"
      ],
      "answer": 1,
      "explain": "Ciblage de taux / corridors.",
      "wrongExplain": "Les BC existent ; Y est mesuré."
    },
    {
      "q": "IE17 portera sur :",
      "options": [
        "Chômage, inflation, Phillips, Minsky",
        "Uniquement le glossaire or",
        "La seule ABCT",
        "Le lab quant"
      ],
      "answer": 0,
      "explain": "Suite.",
      "wrongExplain": "Hors sujet."
    }
  ],
  "review": {
    "title": "Fiche révision — IS-LM",
    "bullets": [
      "IS biens décroissante ; LM monnaie croissante",
      "ΔG vs ΔM et éviction",
      "Trappe : LM plate",
      "Critiques : prix, anticipations, finance, AT",
      "IS-MP : règle de taux",
      "Mundell–Fleming : change",
      "Carte ≠ territoire",
      "Suite IE17"
    ]
  },
  "glossary": [
    {
      "term": "Courbe IS",
      "def": "Lieu des (Y, i) d’équilibre du marché des biens."
    },
    {
      "term": "Courbe LM",
      "def": "Lieu des (Y, i) d’équilibre du marché monétaire pour M/P donné."
    },
    {
      "term": "Trappe à liquidité",
      "def": "Situation où la demande de monnaie est si élastique au taux que la monétaire classique via i perd son efficacité."
    },
    {
      "term": "IS-MP",
      "def": "Variante où LM est remplacée par une règle de politique monétaire de taux."
    },
    {
      "term": "Mundell–Fleming",
      "def": "Extension pédagogique d’IS-LM à l’économie ouverte avec régimes de change."
    },
    {
      "term": "Policy mix",
      "def": "Combinaison de orientations budgétaire et monétaire."
    },
    {
      "term": "Préférence pour la liquidité",
      "def": "Demande de monnaie liée au taux et aux motifs transaction/précaution/spéculation dans la tradition keynésienne."
    }
  ],
  "sources": [
    "John R. Hicks — Mr. Keynes and the Classics (Econometrica, 1937)",
    "John Maynard Keynes — The General Theory (1936) : préférence pour la liquidité",
    "David H. Romer — Short-Run Fluctuations (notes / textes pédagogiques IS-MP)",
    "Robert A. Mundell — Capital Mobility and Stabilization Policy under Fixed and Flexible Exchange Rates (Canadian Journal of Economics and Political Science, 1963)",
    "J. Marcus Fleming — Domestic Financial Policies under Fixed and Floating Exchange Rates (IMF Staff Papers, 1962)",
    "Paul Krugman — travaux sur la liquidity trap (Japon, années 1990)",
    "Manuels de macroéconomie intermédiaire (Mankiw, Blanchard, etc.) — présentations IS-LM standard"
  ],
  "schemas": [
    {
      "id": "is-curve",
      "title": "Courbe IS",
      "caption": "Équilibre biens ; se déplace avec G, T, autonomie de I."
    },
    {
      "id": "lm-curve",
      "title": "Courbe LM",
      "caption": "Équilibre monnaie ; se déplace avec M/P."
    },
    {
      "id": "liquidity-trap",
      "title": "Trappe à liquidité",
      "caption": "LM localement plate ; efficacité relative du budget."
    }
  ]
};
