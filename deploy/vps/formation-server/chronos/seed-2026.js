/**
 * Seed éditorial CHRONOS 2026 — brouillons thématiques (non validés comme faits).
 * À vérifier individuellement avant publication. Cut-off : 2026-12-11.
 */
"use strict";

const MONTH_THEMES = [
  {
    month: 1,
    title: "Métaux précieux & anticipations monétaires",
    primary: "monetary",
    secondary: ["liquidity", "macro"],
    major: "Rallye des métaux précieux et lecture des anticipations de politique monétaire",
    minors: [
      "Réévaluation des taux réels et appétit pour l’or",
      "Positionnement institutionnel sur l’argent métal",
      "Flux ETF métaux précieux",
      "Corrélation or / dollar / yields",
    ],
  },
  {
    month: 2,
    title: "Géopolitique & tensions commerciales",
    primary: "geopolitics",
    secondary: ["energy", "macro"],
    major: "Tensions géopolitiques et risques sur les chaînes commerciales",
    minors: [
      "Annonces tarifaires / négociations commerciales",
      "Prime de risque géopolitique sur l’énergie",
      "Réallocation de portefeuilles risk-off",
      "Impact sur les devises de refuge",
    ],
  },
  {
    month: 3,
    title: "Énergie & inflation",
    primary: "energy",
    secondary: ["macro", "debt"],
    major: "Chocs énergétiques et réévaluation des anticipations d’inflation",
    minors: [
      "Pétrole WTI / Brent — offre et stocks",
      "Transmission vers l’inflation sous-jacente",
      "Réaction des yields nominaux",
      "Effet sur les marges industrielles",
    ],
  },
  {
    month: 4,
    title: "Appétit pour le risque",
    primary: "liquidity",
    secondary: ["macro", "crypto"],
    major: "Rotation du régime de risque et lecture intermarket",
    minors: [
      "Évolution du VIX et des spreads de crédit",
      "Flux vers actions / crypto",
      "Russell 2000 vs S&P — breadth",
      "Positionnement CTA / levier",
    ],
  },
  {
    month: 5,
    title: "Transition monétaire américaine",
    primary: "monetary",
    secondary: ["debt", "liquidity"],
    major: "Signaux de transition de la Fed et pricing du cycle",
    minors: [
      "Discours de membres FOMC",
      "Déplacement de la courbe des fed funds",
      "Réaction du 2 ans / 10 ans",
      "Dollar et conditions financières",
    ],
  },
  {
    month: 6,
    title: "Décisions des grandes banques centrales",
    primary: "monetary",
    secondary: ["macro", "debt"],
    major: "Décisions BC majeures (Fed, BCE, BoJ, BoE) — divergences de cycle",
    minors: [
      "Communiqué et votes FOMC",
      "BCE — inflation zone euro",
      "BoJ — contrôle de courbe / yen",
      "BoE — croissance / inflation UK",
    ],
  },
  {
    month: 7,
    title: "Obligataire & valorisations",
    primary: "debt",
    secondary: ["macro", "liquidity"],
    major: "Marché obligataire et tension sur les valorisations actions",
    minors: [
      "Supply Treasury / absorption",
      "Duration et convexité des portefeuilles",
      "Equity risk premium implicite",
      "Crédit IG / HY",
    ],
  },
  {
    month: 8,
    title: "Anticipations & Jackson Hole",
    primary: "monetary",
    secondary: ["macro", "tech"],
    major: "Jackson Hole et ancrage des anticipations monétaires",
    minors: [
      "Discours présidentiel / thèmes structurels",
      "Réaction immédiate des futures de taux",
      "Lecture marché vs message officiel",
      "Implications pour Q4",
    ],
  },
  {
    month: 9,
    title: "Évolution du régime monétaire",
    primary: "monetary",
    secondary: ["liquidity", "debt"],
    major: "Confirmation ou rupture du régime monétaire en place",
    minors: [
      "Dot plot / projections",
      "Conditions de liquidité (reserves, RRP)",
      "FX carry et flux internationaux",
      "Stress latent sur le funding",
    ],
  },
  {
    month: 10,
    title: "Confiance financière & actifs numériques",
    primary: "crypto",
    secondary: ["liquidity", "tech"],
    major: "Confiance financière et dynamique des actifs numériques",
    minors: [
      "Bitcoin — liquidité et dominance",
      "Ethereum et flux staking / ETF",
      "Corrélation crypto / Nasdaq",
      "Régulation et adoption institutionnelle",
    ],
  },
  {
    month: 11,
    title: "Élections US, tech & rotations",
    primary: "geopolitics",
    secondary: ["tech", "macro"],
    major: "Échéances politiques US, technologie et rotations sectorielles",
    minors: [
      "Scénarios électoraux et marchés",
      "Rotation croissance / value",
      "Thème IA — capex et valorisations",
      "Fiscalité et anticipation budgétaire",
    ],
  },
  {
    month: 12,
    title: "Emploi, inflation & perspectives 2027",
    primary: "macro",
    secondary: ["monetary", "debt"],
    major: "Emploi, inflation et cadrage des perspectives 2027",
    minors: [
      "Rapport emploi / salaires",
      "Inflation PCE / CPI — surprise",
      "Bilan de l’année monétaire",
      "Scénarios 2027 — brouillon éditorial",
    ],
  },
];

function buildSeed2026(store) {
  const year = 2026;
  const existing = store.loadYear(year);
  if (existing && (existing.eventIds || []).length >= 12) {
    return { skipped: true, year, eventCount: existing.eventIds.length };
  }

  store.saveYear({
    year,
    title: "CHRONOS 2026 — Rétrospective",
    status: "draft",
    cutOffDate: "2026-12-11",
    editorialNote:
      "Structure thématique provisoire. Chaque événement doit être vérifié (dates, chiffres, réactions) avant publication. Cut-off rétrospective : 11 décembre 2026.",
    eventIds: existing ? existing.eventIds.slice() : [],
    months: {},
    regimes: [
      {
        id: "regime_2026_h1",
        label: "Transition monétaire / pricing du cycle",
        from: "2026-01-01",
        to: "2026-06-30",
        tags: ["monetary_transition", "liquidity_contraction"],
        status: "draft",
        justification: "Brouillon éditorial — à documenter avec sources.",
      },
      {
        id: "regime_2026_h2",
        label: "Réévaluation du risque et perspectives 2027",
        from: "2026-07-01",
        to: "2026-12-11",
        tags: ["risk_on", "risk_off"],
        status: "draft",
        justification: "Brouillon — régimes mixtes selon les mois.",
      },
    ],
  });

  const created = [];
  const monthMajors = {};

  MONTH_THEMES.forEach((theme) => {
    const date = `${year}-${String(theme.month).padStart(2, "0")}-15`;
    const major = store.saveEvent(
      {
        year,
        month: theme.month,
        role: "major",
        status: "draft",
        verification: "unverified",
        title: theme.major,
        date,
        region: "Global",
        primaryDimension: theme.primary,
        dimensions: [theme.primary].concat(theme.secondary || []),
        summary:
          "BROUILLON ÉDITORIAL — thème du mois « " +
          theme.title +
          " ». Remplacer par un événement daté et sourcé.",
        whatHappened: "",
        historicalContext: "",
        whyItMatters: "",
        marketExpectations: {
          expected: "",
          actual: "",
          surprise: "",
          after: "",
        },
        consequences: {
          immediate: [],
          medium: [],
          structural: [],
          uncertain: ["Contenu non vérifié — ne pas publier tel quel."],
        },
        intermarket: [],
        sources: [],
        media: [],
        torinvestAnalysis: {
          text: "",
          publishedAt: null,
          separatedFromFacts: true,
        },
        impactParts: {
          macro: theme.month <= 6 ? 12 : 14,
          monetary: theme.primary === "monetary" ? 16 : 8,
          intermarket: 12,
          geopolitics: theme.primary === "geopolitics" ? 12 : 4,
          persistence: 8,
        },
        impactRationale: "Score provisoire éditorial Torinvest — à justifier.",
      },
      "seed"
    );
    created.push(major.id);
    monthMajors[theme.month] = major.id;

    theme.minors.forEach((title, i) => {
      const day = Math.min(28, 8 + i * 5);
      const ev = store.saveEvent(
        {
          year,
          month: theme.month,
          role: "secondary",
          status: "draft",
          verification: "unverified",
          title,
          date: `${year}-${String(theme.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
          region: "Global",
          primaryDimension: (theme.secondary && theme.secondary[i % theme.secondary.length]) || theme.primary,
          dimensions: [theme.primary].concat(theme.secondary || []),
          parentMajorId: major.id,
          summary: "BROUILLON — événement secondaire thématique à documenter.",
          whatHappened: "",
          consequences: { immediate: [], medium: [], structural: [], uncertain: [] },
          intermarket: [],
          sources: [],
          media: [],
          impactParts: {
            macro: 6,
            monetary: 5,
            intermarket: 6,
            geopolitics: 3,
            persistence: 4,
          },
          impactRationale: "Score secondaire provisoire.",
        },
        "seed"
      );
      created.push(ev.id);
    });
  });

  // Relations pédagogiques (hypothèses) entre majors consécutifs
  const links = [];
  for (let m = 1; m <= 11; m++) {
    links.push({
      id: "rel_seed_" + m + "_" + (m + 1),
      from: monthMajors[m],
      to: monthMajors[m + 1],
      type: "hypothesis",
      label: "Enchaînement thématique éditorial (à valider)",
      strength: 0.45,
      status: "draft",
    });
  }
  // Exemples de chaînes plus riches
  links.push({
    id: "rel_seed_geo_energy",
    from: monthMajors[2],
    to: monthMajors[3],
    type: "hypothesis",
    label: "Tensions géo → offre énergétique → inflation (mécanisme pédagogique)",
    strength: 0.7,
    status: "draft",
  });
  links.push({
    id: "rel_seed_energy_debt",
    from: monthMajors[3],
    to: monthMajors[7],
    type: "hypothesis",
    label: "Inflation énergie → anticipations de taux → obligataire",
    strength: 0.55,
    status: "draft",
  });
  links.push({
    id: "rel_seed_monetary_crypto",
    from: monthMajors[5],
    to: monthMajors[10],
    type: "correlation",
    label: "Liquidité / anticipations monétaires ↔ actifs numériques (corrélation observée à documenter)",
    strength: 0.5,
    status: "draft",
  });

  store.saveRelations(year, { year, links });

  const y = store.loadYear(year);
  y.months = {};
  MONTH_THEMES.forEach((t) => {
    y.months[String(t.month)] = {
      theme: t.title,
      majorEventId: monthMajors[t.month],
    };
  });
  y.majorCount = 12;
  store.saveYear(y);
  store.saveConfig({
    defaultYear: 2026,
    publication_status: "draft",
    cutOffDate: "2026-12-11",
  });

  return { skipped: false, year, eventCount: created.length, created };
}

module.exports = { buildSeed2026, MONTH_THEMES };
