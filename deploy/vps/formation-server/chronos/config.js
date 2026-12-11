/**
 * CHRONOS — configuration & taxonomie.
 */
"use strict";

const DIMENSIONS = [
  { id: "monetary", label: "Politique monétaire", color: "#ffb400", short: "Monétaire" },
  { id: "geopolitics", label: "Géopolitique", color: "#ef4444", short: "Géo" },
  { id: "debt", label: "Dette & obligataire", color: "#3b82f6", short: "Dette" },
  { id: "macro", label: "Macroéconomie", color: "#22c55e", short: "Macro" },
  { id: "energy", label: "Énergie & matières", color: "#f97316", short: "Énergie" },
  { id: "crypto", label: "Crypto & numériques", color: "#a855f7", short: "Crypto" },
  { id: "tech", label: "IA & technologie", color: "#22d3ee", short: "Tech" },
  { id: "liquidity", label: "Liquidité & flux", color: "#e5e7eb", short: "Liquidité" },
];

const RELATION_TYPES = [
  { id: "causality", label: "Causalité documentée", tone: "solid" },
  { id: "correlation", label: "Corrélation observée", tone: "dashed" },
  { id: "hypothesis", label: "Hypothèse économique", tone: "dotted" },
  { id: "scenario", label: "Scénario prospectif", tone: "dashdot" },
  { id: "torinvest", label: "Interprétation Torinvest", tone: "glow" },
];

/** Sous-types pédagogiques (stockés sur link.subtype). */
const RELATION_SUBTYPES = [
  "trigger",
  "amplification",
  "transmission",
  "monetary_reaction",
  "economic_consequence",
  "financial_consequence",
  "anticipation_change",
  "capital_rotation",
  "neutralization",
  "inversion",
  "regime_shift",
];

const VERIFICATION_STATUSES = [
  "draft",
  "research_pending",
  "sources_collected",
  "data_verified",
  "editorial_review",
  "published",
  "needs_fix",
  "unverified",
];

const REGIMES = [
  "expansion",
  "slowdown",
  "recession",
  "disinflation",
  "reflation",
  "persistent_inflation",
  "stagflation",
  "liquidity_expansion",
  "liquidity_contraction",
  "risk_on",
  "risk_off",
  "speculative_euphoria",
  "capitulation",
  "monetary_transition",
];

const IMPACT_BANDS = [
  { min: 0, max: 19, id: "minor", label: "Mineur" },
  { min: 20, max: 39, id: "secondary", label: "Secondaire" },
  { min: 40, max: 59, id: "significant", label: "Significatif" },
  { min: 60, max: 79, id: "major", label: "Majeur" },
  { min: 80, max: 100, id: "systemic", label: "Systémique" },
];

function impactBand(score) {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  return IMPACT_BANDS.find((b) => s >= b.min && s <= b.max) || IMPACT_BANDS[0];
}

function computeImpactScore(parts) {
  const p = parts || {};
  const macro = clamp(p.macro, 0, 25);
  const monetary = clamp(p.monetary, 0, 20);
  const intermarket = clamp(p.intermarket, 0, 25);
  const geo = clamp(p.geopolitics, 0, 15);
  const persistence = clamp(p.persistence, 0, 15);
  return {
    parts: { macro, monetary, intermarket, geopolitics: geo, persistence },
    total: macro + monetary + intermarket + geo + persistence,
  };
}

function clamp(n, min, max) {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, Math.round(v)));
}

function getDefaultConfig() {
  return {
    module: "chronos",
    title: "CHRONOS",
    subtitle: "La mécanique de l'histoire financière",
    slogan: "Chaque événement a une origine. Chaque décision a une conséquence. Tout est lié.",
    publication_status: "draft",
    visibility: "premium",
    defaultYear: 2026,
    cutOffDate: "2026-12-11",
    access: {
      publicMajors: false,
      requirePremium: true,
      eliteExtras: true,
    },
    updatedAt: null,
  };
}

function mergeConfig(raw) {
  const base = getDefaultConfig();
  if (!raw || typeof raw !== "object") return base;
  return Object.assign({}, base, raw, {
    access: Object.assign({}, base.access, raw.access || {}),
  });
}

module.exports = {
  DIMENSIONS,
  RELATION_TYPES,
  RELATION_SUBTYPES,
  VERIFICATION_STATUSES,
  REGIMES,
  IMPACT_BANDS,
  impactBand,
  computeImpactScore,
  getDefaultConfig,
  mergeConfig,
};
