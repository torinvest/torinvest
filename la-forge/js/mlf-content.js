/**
 * Torinvest Macro Liquidity Framework — V1.0
 * Contenu membre. Modifier ce fichier pour faire évoluer le manuel, sans changer le moteur.
 * Aucun exemple n’est une séance réelle. Aucun paramètre non validé n’est présenté comme règle figée.
 */
window.MLF_CONTENT = {
  version: "V1.0",
  title: "Macro Liquidity Framework",
  subtitle: "Comprendre le système. Anticiper les flux. Attendre la confirmation. Maîtriser l’exécution.",
  disclaimer: "Cadre pédagogique et expérimental. Ce n’est ni un signal, ni une promesse de rentabilité.",
  phases: [
    {
      id: "p1",
      title: "Phase 1 — Identification du régime macroéconomique",
      study: ["Croissance économique", "Inflation", "Marché du travail", "Consommation", "Investissement", "Politique budgétaire", "Politique monétaire", "Anticipations de taux"],
      regimes: ["Expansion", "Ralentissement", "Récession", "Reprise", "Désinflation", "Stagflation"],
      deliverable: "Fiche de contexte macroéconomique datée : observations, hypothèses, niveau d’incertitude.",
      note: "Un régime est une lecture datée. Il peut être révisé quand les données changent."
    },
    {
      id: "p2",
      title: "Phase 2 — Analyse de la liquidité systémique",
      study: ["Bilans des banques centrales", "Réserves bancaires", "Treasury General Account", "Reverse Repo Facility", "SOFR", "Marché du repo", "Émissions de dette américaine", "Conditions de crédit", "Disponibilité du financement", "Liquidité internationale"],
      regimes: ["Accommodantes", "Restrictives", "Neutres", "Sous tension"],
      deliverable: "Note qui sépare les faits observés de leur interprétation.",
      note: "Une condition financière n’est pas un ordre d’achat ou de vente."
    },
    {
      id: "p3",
      title: "Phase 3 — Analyse intermarchés",
      study: ["DXY", "Taux US 2 ans, 10 ans, 30 ans", "Taux réels", "Anticipations d’inflation", "Pentes de courbe", "Spreads de crédit", "VIX", "S&P 500", "Nasdaq", "Russell 2000", "Or", "Argent", "Cuivre", "Pétrole", "Bitcoin", "Principales devises"],
      regimes: [],
      deliverable: "Matrice de suivi : convergences, divergences, rotations, changements possibles de régime.",
      note: "Une corrélation historique n’est pas une relation permanente."
    },
    {
      id: "p4",
      title: "Phase 4 — Sélection de l’actif",
      study: ["Sensibilité macro", "Force relative", "Volatilité", "Liquidité", "Exposition aux catalyseurs", "Lisibilité de la structure"],
      regimes: [],
      deliverable: "Watchlist argumentée : hypothèse haussière, baissière, scénario neutre, confirmations, invalidations.",
      note: "Un actif lisible n’est pas un actif sans risque."
    },
    {
      id: "p5",
      title: "Phase 5 — Identification des catalyseurs",
      study: ["Banques centrales", "Inflation", "Emploi", "Croissance", "Adjudications", "Publications d’entreprises", "Géopolitique", "Réglementation", "Flux de fin de mois et de trimestre"],
      regimes: [],
      deliverable: "Calendrier hebdomadaire : date, heure, actifs, consensus s’il est disponible, scénarios de surprise, risque, horizon.",
      note: "Un consensus absent se note comme absent. Il ne s’invente pas."
    },
    {
      id: "p6",
      title: "Phase 6 — Construction du scénario directionnel",
      study: ["Actif", "Contexte macro", "Confirmations intermarchés", "Catalyseur", "Horizon", "Biais", "Zones de prix", "Invalidation", "Scénario alternatif"],
      regimes: [],
      deliverable: "Scénario écrit avant toute recherche d’entrée.",
      note: "Une hypothèse macroéconomique n’autorise jamais, à elle seule, une exécution."
    },
    {
      id: "p7",
      title: "Phase 7 — Cartographie technique",
      study: ["Weekly et Daily : contexte", "H4 et H1 : structure et zones", "M15 : validation", "M5 : setup", "M1 : précision", "Previous Day High et Low", "Previous Week High et Low", "Highs et Lows de session", "Equal Highs et Equal Lows", "Support et résistance", "Fair Value Gaps", "Order Blocks", "Breakers", "Déséquilibres", "Pools de liquidité potentiels"],
      regimes: [],
      deliverable: "Carte des unités de temps et des zones retenues.",
      note: "Certaines zones de liquidité sont inférées à partir du prix. Elles ne sont pas une lecture directe du carnet d’ordres."
    },
    {
      id: "p8",
      title: "Phase 8 — Protocoles d’exécution",
      study: ["Catalogue de setups versionnés", "Conditions compatibles", "Conditions obligatoires", "Déclencheur", "Invalidation", "Abstention"],
      regimes: [],
      deliverable: "Fiche de setup. Les paramètres non validés restent configurables.",
      note: "Un setup décrit une séquence à tester. Il ne garantit aucun résultat."
    },
    {
      id: "p9",
      title: "Phase 9 — Gestion du risque",
      study: ["Capital", "Risque par position", "Distance du stop", "Valeur du point", "Taille", "Exposition cumulée", "Corrélation", "Risque événementiel", "Perte max journalière", "Perte max hebdomadaire", "Slippage", "Frais"],
      regimes: [],
      deliverable: "Contrôle de risque avant toute exécution. Compte personnel et prop firm restent distincts.",
      note: "Les plafonds sont choisis par le membre. Aucun pourcentage n’est imposé."
    },
    {
      id: "p10",
      title: "Phase 10 — Journal et validation statistique",
      study: ["Date", "Actif", "Session", "Régime", "Scénario", "Setup", "Captures", "Risque", "Résultat en R", "Frais", "Processus", "Erreurs", "Enseignements"],
      regimes: [],
      deliverable: "Journal séparé : backtest, forward test, trading réel.",
      note: "Une statistique n’existe que s’il y a des trades enregistrés. Aucun historique fictif n’est préchargé."
    }
  ],
  setup: {
    id: "MLF-01",
    name: "Liquidity Sweep Reversal",
    version: "V1.0",
    sequence: [
      "Contexte macroéconomique identifié",
      "Scénario directionnel construit",
      "Zone de liquidité H1 identifiée",
      "Sweep de la zone",
      "Reclaim et réintégration",
      "Displacement dans la direction du scénario",
      "Confirmation structurelle M15 ou M5",
      "Déclencheur d’exécution M5 ou M1",
      "Niveau d’invalidation clairement défini",
      "Vérification du risque avant exécution"
    ],
    compatible: "À préciser après tests. Paramètre restant à valider.",
    mandatory: "Les dix étapes de la séquence, plus une invalidation écrite avant l’entrée.",
    optional: "Confluence supplémentaire, seulement si elle est documentée.",
    trigger: "À valider. Le déclencheur exact n’est pas figé dans cette version.",
    invalidationBefore: "À définir sur la fiche, avant l’entrée. Paramètre restant à valider.",
    invalidationAfter: "À définir sur la fiche. Paramètre restant à valider.",
    management: "Règles de gestion à écrire par le membre et à tester. Aucun ratio n’est imposé.",
    abstention: "S’abstenir si une porte obligatoire est invalidée, si le risque n’est pas calculable, ou si le contexte n’est pas daté.",
    examples: "Aucun graphique réel n’est fourni dans V1.0. Un exemple ne sera ajouté qu’avec sa source et sa date.",
    counterexamples: "Contre-exemple pédagogique : un sweep sans reclaim, ou un reclaim contre le scénario, ne remplit pas la séquence.",
    tests: "Aucun résultat de test n’est publié. Les résultats seront ajoutés seulement lorsqu’ils existeront."
  },
  gates: [
    "Contexte macroéconomique documenté",
    "Conditions de liquidité analysées",
    "Cohérence intermarchés évaluée",
    "Scénario directionnel construit",
    "Catalyseur et temporalité identifiés",
    "Setup technique confirmé",
    "Risque et invalidation définis"
  ],
  weights: [
    { id: "macro", label: "Macroéconomie", weight: 20 },
    { id: "liq", label: "Liquidité", weight: 15 },
    { id: "cross", label: "Intermarchés", weight: 20 },
    { id: "fonda", label: "Fondamentaux", weight: 10 },
    { id: "cata", label: "Catalyseurs", weight: 10 },
    { id: "struct", label: "Structure", weight: 15 },
    { id: "trig", label: "Déclencheur", weight: 10 }
  ],
  docs: [
    "Manuel pédagogique",
    "Manuel opérationnel",
    "Registre des setups",
    "Historique des versions",
    "Registre des hypothèses",
    "Registre des résultats expérimentaux",
    "Cas pratiques",
    "Exercices",
    "Études de marché"
  ]
};
