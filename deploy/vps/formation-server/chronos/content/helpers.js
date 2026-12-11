/**
 * Helpers éditoriaux CHRONOS — construction de fiches + sources.
 */
"use strict";

const CONSULTED_AT = "2026-12-11";

function source(partial) {
  return Object.assign(
    {
      title: "",
      org: "",
      url: "",
      publishedAt: null,
      eventDate: null,
      consultedAt: CONSULTED_AT,
      verifies: "",
    },
    partial || {}
  );
}

function emptyExpectations() {
  return {
    previous: "",
    consensus: "",
    actual: "",
    revisions: "",
    surprise: "",
    anticipationsBefore: "",
    anticipationsAfter: "",
  };
}

function emptyConsequences() {
  return {
    immediate: [],
    shortTerm: [],
    medium: [],
    structural: [],
    uncertain: [],
  };
}

function emptyTorinvestSlot() {
  return {
    text: "",
    publishedAt: null,
    youtubeUrl: null,
    scenario: "",
    macroArgs: "",
    technicalArgs: "",
    invalidation: "",
    observedOutcome: "",
    retrospective: "",
    separatedFromFacts: true,
    locked: false,
    message: "Emplacement réservé aux archives Torinvest (ne pas inventer).",
  };
}

/**
 * @param {object} p
 */
function event(p) {
  const id = p.id;
  if (!id) throw new Error("event.id required");
  const impactParts = p.impactParts || {
    macro: 8,
    monetary: 6,
    intermarket: 8,
    geopolitics: 3,
    persistence: 5,
  };
  const verification = p.verification || "research_pending";
  // sources_collected / data_verified → verified (même si le lot passait encore status:draft)
  let status = p.status || "draft";
  if (status === "published") {
    /* keep */
  } else if (
    verification === "sources_collected" ||
    verification === "data_verified" ||
    verification === "published"
  ) {
    status = "verified";
  }
  return {
    id,
    year: p.year || 2026,
    month: p.month,
    role: p.role || "secondary",
    status,
    verification,
    title: p.title,
    subtitle: p.subtitle || "",
    date: p.date,
    time: p.time || null,
    timezone: p.timezone || "America/New_York",
    region: p.region || "Global",
    primaryDimension: p.primaryDimension,
    dimensions: p.dimensions || [p.primaryDimension],
    secondaryCategories: p.secondaryCategories || [],
    assets: p.assets || [],
    parentMajorId: p.parentMajorId || null,
    centralQuestion: p.centralQuestion || "",
    summary: p.summary || "",
    historicalContext: p.historicalContext || "",
    whatHappened: p.whatHappened || "",
    whyItMatters: p.whyItMatters || "",
    economicMechanics: p.economicMechanics || [],
    marketExpectations: Object.assign(emptyExpectations(), p.marketExpectations || {}),
    intermarket: p.intermarket || [],
    reactionWindows: p.reactionWindows || [],
    consequences: Object.assign(emptyConsequences(), p.consequences || {}),
    pedagogy: Object.assign(
      {
        question: "",
        answer: "",
        distinctions: [],
      },
      p.pedagogy || {}
    ),
    sources: (p.sources || []).map(source),
    media: p.media || [],
    diagrams: p.diagrams || [],
    torinvestAnalysis: Object.assign(emptyTorinvestSlot(), p.torinvestAnalysis || {}),
    impactParts,
    impactRationale: p.impactRationale || "",
    openQuestions: p.openQuestions || [],
    missingData: p.missingData || [],
    contentVersion: p.contentVersion || 1,
    contentBatch: p.contentBatch || "kb-2026-v1",
  };
}

function relation(p) {
  return {
    id: p.id,
    from: p.from,
    to: p.to,
    type: p.type || "hypothesis",
    subtype: p.subtype || null,
    label: p.label || "",
    explanation: p.explanation || "",
    direction: p.direction || "forward",
    confidence: typeof p.confidence === "number" ? p.confidence : 0.5,
    strength: typeof p.strength === "number" ? p.strength : 0.5,
    status: p.status || "draft",
    sources: (p.sources || []).map(source),
    chainId: p.chainId || null,
  };
}

function monthSynthesis(p) {
  return Object.assign(
    {
      month: p.month,
      theme: "",
      openingContext: "",
      majorEventId: null,
      secondaryHighlights: [],
      macroSurprises: [],
      monetaryDecisions: [],
      sentimentShift: "",
      assetPerformance: [],
      rotations: [],
      anticipationChanges: [],
      risksIdentified: [],
      implicationsNextMonth: "",
      traderLessons: [],
      closingLine: "",
      status: "draft",
    },
    p
  );
}

module.exports = {
  CONSULTED_AT,
  source,
  event,
  relation,
  monthSynthesis,
  emptyExpectations,
  emptyConsequences,
  emptyTorinvestSlot,
};
