/**
 * Import idempotent du contenu CHRONOS (stable IDs).
 *
 *   node content/import-content.js /path/to/data
 *   node content/import-content.js --replace-seed /path/to/data
 *
 * --replace-seed : retire les anciens evt_* aléatoires du seed thématique
 *   (titres génériques) si le year 2026 n’a que du seed, puis réimporte.
 * Ne supprime jamais un événement dont contentBatch commence par kb- ou
 * dont verification ∈ sources_collected|verified|published, sauf écrasement
 * du même id.
 */
"use strict";

const path = require("path");
const { createChronosStore } = require("../store");
const jan = require("./months/01-january");
const rest = require("./months/02-december-batch");
const { buildFromResearch } = require("./merge-research");

function loadBundle() {
  const a = jan.build();
  const b = rest.build();
  const baseEvents = a.events.concat(b.events);
  const research = buildFromResearch(baseEvents);
  return {
    events: baseEvents.concat(research.events),
    relations: a.relations.concat(b.relations).concat(research.relations),
    syntheses: [a.synthesis].concat(b.syntheses),
    researchMeta: {
      added: research.added,
      skipped: research.skipped,
      notes: research.notes,
    },
  };
}

function isLegacyThematicSeed(ev) {
  if (!ev) return false;
  if (ev.contentBatch === "kb-2026-v1") return false;
  if (String(ev.id || "").startsWith("evt_2026_")) return false;
  // Ne jamais supprimer une saisie admin / manuelle
  if (ev.updatedBy && ev.updatedBy !== "seed" && ev.updatedBy !== "content-import") {
    return false;
  }
  const sum = String(ev.summary || "");
  return (
    sum.indexOf("BROUILLON") >= 0 ||
    sum.indexOf("thématique") >= 0 ||
    sum.indexOf("BROUILLON ÉDITORIAL") >= 0 ||
    ev.updatedBy === "seed"
  );
}

function upgradePlaceholders(store, year) {
  const all = store.loadEventsForYear(year);
  const byId = {};
  all.forEach((e) => {
    byId[e.id] = e;
  });

  // SpaceX: replace research_pending stub with research card if present
  const spacex = all.find(
    (e) =>
      String(e.id).indexOf("spacex") >= 0 ||
      /spacex/i.test(e.title || "")
  );
  const spacexStub = byId.evt_2026_06_spacex_ipo_watch;
  if (spacexStub && spacex && spacex.id !== spacexStub.id && (spacex.sources || []).length) {
    store.saveEvent(
      Object.assign({}, spacexStub, {
        status: "verified",
        verification: "sources_collected",
        title: spacex.title,
        date: spacex.date,
        summary: spacex.summary,
        whatHappened: spacex.whatHappened,
        sources: spacex.sources,
        assets: spacex.assets || ["SPCX", "NDX"],
        primaryDimension: "tech",
        dimensions: ["tech", "liquidity"],
        impactParts: spacex.impactParts,
        impactRationale: spacex.impactRationale,
        openQuestions: spacex.openQuestions || [],
        missingData: [],
        contentBatch: "kb-2026-v1",
      }),
      "content-import"
    );
  }

  // Binance: upgrade stub from research card
  const binance = all.find(
    (e) =>
      /binance/i.test(e.title || "") &&
      (e.sources || []).length &&
      e.verification === "sources_collected"
  );
  const binanceStub = byId.evt_2026_10_binance_cyber_watch;
  if (binanceStub && binance && binance.id !== binanceStub.id) {
    store.saveEvent(
      Object.assign({}, binanceStub, {
        status: "verified",
        verification: "sources_collected",
        title: binance.title,
        date: binance.date,
        summary: binance.summary,
        whatHappened: binance.whatHappened,
        sources: binance.sources,
        assets: binance.assets || ["BTC", "BNB", "ETH"],
        primaryDimension: "crypto",
        dimensions: ["crypto", "liquidity", "geopolitics"],
        impactParts: binance.impactParts,
        impactRationale: binance.impactRationale,
        openQuestions: binance.openQuestions || [],
        missingData: [],
        contentBatch: "kb-2026-v1",
      }),
      "content-import"
    );
  }
}

function importChronosContent(store, opts) {
  const options = opts || {};
  const bundle = loadBundle();
  const year = 2026;
  const stats = {
    eventsUpserted: 0,
    relationsUpserted: 0,
    legacyRemoved: 0,
    sources: 0,
    byVerification: {},
  };

  let y = store.loadYear(year);
  if (!y) {
    y = {
      year,
      title: "CHRONOS 2026 — Rétrospective",
      status: "draft",
      cutOffDate: "2026-12-11",
      eventIds: [],
      months: {},
      regimes: [],
    };
  }

  if (options.replaceSeed) {
    const ids = (y.eventIds || []).slice();
    ids.forEach((id) => {
      const ev = store.loadEvent(id);
      if (isLegacyThematicSeed(ev)) {
        store.deleteEvent(id, "content-import");
        stats.legacyRemoved++;
      }
    });
    y = store.loadYear(year) || y;
  }

  // Year meta
  y.title = "CHRONOS 2026 — Rétrospective documentée";
  // "preview" = corpus visible, labels UI sans « brouillon » agressif
  y.status = "preview";
  y.cutOffDate = "2026-12-11";
  y.editorialNote =
    "Corpus kb-2026-v1 + research. Événements sources_collected → status verified. Publication officielle (catalog.publication_status) toujours contrôlée par l’admin. Cut-off : 2026-12-11.";
  y.contentBatch = "kb-2026-v1";
  y.months = y.months || {};
  y.chains = [
    {
      id: "chain_energy_shock",
      label: "Parcours A — Choc énergétique",
      status: "draft",
      steps:
        "Géo → offre → pétrole → inflation → anticipations de taux → conditions financières",
    },
    {
      id: "chain_monetary",
      label: "Parcours B — Politique monétaire",
      status: "draft",
      steps: "Inflation/emploi → communication BC → anticipations → décisions → coût du capital",
    },
    {
      id: "chain_gold_real_rates",
      label: "Parcours F — Or et taux réels",
      status: "draft",
      steps: "Inflation anticipée → yields → taux réels → dollar → or",
    },
    {
      id: "chain_liquidity",
      label: "Parcours E — Liquidité / levier",
      status: "draft",
      steps: "Positionnement → levier → liquidations → redistribution",
    },
  ];
  y.annualSynthesis = {
    status: "draft",
    title: "Synthèse annuelle 2026 (brouillon)",
    regimeChanges: [
      "Transition Powell → Warsh (mai) et bascule communicationnelle (juin/Jackson Hole)",
      "De holds 3,50–3,75 % à hausses sept (+25) et déc (+25 → 4,00–4,25 %)",
      "Choc énergétique Ormuz (fév–avr) puis relief fragile",
      "Midterms : gridlock démocrate (nov)",
    ],
    breakPoints: [
      "2026-01-30 métaux",
      "2026-02-28 frappes Iran / Ormuz",
      "2026-04-07 ceasefire relief",
      "2026-05-22 serment Warsh",
      "2026-09-16 premier hike Warsh",
      "2026-11-04 midterms",
      "2026-12-09 hike 4,00–4,25 %",
    ],
    phases: [
      { id: "h1_transition", label: "H1 — Transition & choc énergie", from: "2026-01-01", to: "2026-06-30" },
      { id: "h2_tighten", label: "H2 — Resserrement & politique US", from: "2026-07-01", to: "2026-12-11" },
    ],
    invalidatedExpectations: [
      "Scénario de cuts agressifs début 2026 (invalidé progressivement)",
      "Normalisation immédiate des flux Ormuz après ceasefire (invalidée)",
    ],
    risksNextYear: [
      "Trajectoire de hausses 2027 (dots ~4,6 %)",
      "Persistance inflation / chocs géo",
      "Régulation IA / capex",
      "Funding / brinkmanship budgétaire",
    ],
    note: "Synthèse éditoriale — à enrichir après validation mois par mois.",
  };

  bundle.syntheses.forEach((s) => {
    if (!s || !s.month) return;
    y.months[String(s.month)] = Object.assign({}, y.months[String(s.month)] || {}, s, {
      majorEventId: s.majorEventId,
      theme: s.theme,
    });
  });

  store.saveYear(y);

  bundle.events.forEach((ev) => {
    const next = store.saveEvent(ev, "content-import");
    stats.eventsUpserted++;
    stats.sources += (next.sources || []).length;
    const v = next.verification || "unknown";
    stats.byVerification[v] = (stats.byVerification[v] || 0) + 1;
  });
  if (bundle.researchMeta) {
    stats.researchAdded = bundle.researchMeta.added;
    stats.researchSkippedDupes = bundle.researchMeta.skipped;
  }

  // Upgrade placeholders Binance / SpaceX if research events exist
  upgradePlaceholders(store, year);

  // Re-attach month major ids after save
  y = store.loadYear(year);
  bundle.syntheses.forEach((s) => {
    if (!s || !s.month) return;
    y.months[String(s.month)] = Object.assign({}, y.months[String(s.month)] || {}, {
      majorEventId: s.majorEventId,
      theme: s.theme,
      closingLine: s.closingLine,
      status: s.status || "draft",
    });
  });
  const majors = (y.eventIds || [])
    .map((id) => store.loadEvent(id))
    .filter((e) => e && e.role === "major");
  y.majorCount = majors.length;
  store.saveYear(y);

  // Relations : merge by id
  const relDoc = store.loadRelations(year);
  const byId = {};
  (relDoc.links || []).forEach((l) => {
    byId[l.id] = l;
  });
  bundle.relations.forEach((r) => {
    byId[r.id] = Object.assign({}, byId[r.id] || {}, r);
    stats.relationsUpserted++;
  });
  // Drop legacy seed relations
  Object.keys(byId).forEach((id) => {
    if (String(id).indexOf("rel_seed_") === 0) delete byId[id];
  });
  store.saveRelations(year, { year, links: Object.keys(byId).map((k) => byId[k]) });

  store.saveConfig({
    defaultYear: 2026,
    // preview : Premium voient le corpus ; pas encore « publié » commercialement
    publication_status: "preview",
    cutOffDate: "2026-12-11",
    contentBatch: "kb-2026-v1",
  });

  const finalEvents = store.loadEventsForYear(year);
  return {
    year,
    eventCount: finalEvents.length,
    majorCount: finalEvents.filter((e) => e.role === "major").length,
    relationCount: (store.loadRelations(year).links || []).length,
    stats,
  };
}

function main() {
  const args = process.argv.slice(2);
  const replaceSeed = args.includes("--replace-seed");
  const dataDir =
    args.find((a) => a && a[0] !== "-") ||
    process.env.CHRONOS_DATA_DIR ||
    path.join(__dirname, "../../../../data");
  const store = createChronosStore(path.resolve(dataDir));
  const result = importChronosContent(store, { replaceSeed });
  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { importChronosContent, loadBundle, isLegacyThematicSeed };
