"use strict";

const fs = require("fs");
const path = require("path");
const CATEGORIES = require("./categories");
const { seedFiches, seedRelations } = require("./seed");

const STATUSES = ["draft", "review", "published"];
const VISIBILITIES = ["public", "member"];
const DIFFICULTIES = ["debutant", "intermediaire", "avance"];
const NATURES = ["loi", "theorie", "hypothese", "modele", "mecanisme", "paradoxe", "sophisme", "effet", "courbe"];
const RELATION_TYPES = [
  "cause_potentielle",
  "consequence_potentielle",
  "amplification",
  "attenuation",
  "opposition",
  "complementarite",
  "condition",
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (_) {
    return fallback;
  }
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

function clip(value, max) {
  return String(value || "").trim().slice(0, max);
}

function listOf(value, maxItems, maxLen) {
  const raw = Array.isArray(value) ? value : String(value || "").split(/\n|;/);
  return raw.map((item) => clip(item, maxLen || 240)).filter(Boolean).slice(0, maxItems || 24);
}

function createWikiStore(dataDir) {
  const root = path.join(dataDir, "wikieconomics");
  const fichesDir = path.join(root, "fiches");
  const historyDir = path.join(root, "history");
  ensureDir(fichesDir);
  ensureDir(historyDir);

  function configPath() {
    return path.join(root, "config.json");
  }
  function categoriesPath() {
    return path.join(root, "categories.json");
  }
  function relationsPath() {
    return path.join(root, "relations.json");
  }
  function fichePath(id) {
    return path.join(fichesDir, id + ".json");
  }

  function loadConfig() {
    const saved = readJson(configPath(), null);
    return {
      defaultVisibility: saved && saved.defaultVisibility === "public" ? "public" : "member",
      publicCatalog: !saved || saved.publicCatalog !== false,
    };
  }

  function saveConfig(partial) {
    const next = Object.assign(loadConfig(), partial || {});
    next.defaultVisibility = next.defaultVisibility === "public" ? "public" : "member";
    next.publicCatalog = next.publicCatalog !== false;
    writeJson(configPath(), next);
    return next;
  }

  function loadCategories() {
    const saved = readJson(categoriesPath(), null);
    if (Array.isArray(saved) && saved.length) return saved;
    return CATEGORIES.slice();
  }

  function saveCategories(list) {
    const clean = (list || [])
      .map((row) => ({ id: clip(row.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, ""), label: clip(row.label, 80) }))
      .filter((row) => row.id && row.label);
    writeJson(categoriesPath(), clean);
    return clean;
  }

  function sanitizeFiche(input, previous) {
    const src = input && typeof input === "object" ? input : {};
    const id = clip(src.id || (previous && previous.id), 80)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");
    if (!id) return null;
    const status = STATUSES.includes(src.status) ? src.status : (previous && previous.status) || "draft";
    const visibility = VISIBILITIES.includes(src.visibility)
      ? src.visibility
      : (previous && previous.visibility) || loadConfig().defaultVisibility;
    const now = new Date().toISOString();
    return {
      id,
      nameFr: clip(src.nameFr != null ? src.nameFr : previous && previous.nameFr, 160),
      nameEn: clip(src.nameEn != null ? src.nameEn : previous && previous.nameEn, 160),
      synonyms: listOf(src.synonyms != null ? src.synonyms : previous && previous.synonyms, 16, 80),
      keywords: listOf(src.keywords != null ? src.keywords : previous && previous.keywords, 20, 40),
      category: clip(src.category != null ? src.category : previous && previous.category, 40),
      categories: listOf(src.categories != null ? src.categories : previous && previous.categories, 8, 40),
      nature: NATURES.includes(src.nature) ? src.nature : (previous && previous.nature) || "mecanisme",
      shortDef: clip(src.shortDef != null ? src.shortDef : previous && previous.shortDef, 600),
      deepDef: clip(src.deepDef != null ? src.deepDef : previous && previous.deepDef, 4000),
      origin: clip(src.origin != null ? src.origin : previous && previous.origin, 2000),
      authors: clip(src.authors != null ? src.authors : previous && previous.authors, 400),
      mechanism: clip(src.mechanism != null ? src.mechanism : previous && previous.mechanism, 3000),
      causality: clip(src.causality != null ? src.causality : previous && previous.causality, 1500),
      transmission: clip(src.transmission != null ? src.transmission : previous && previous.transmission, 1500),
      formula: clip(src.formula != null ? src.formula : previous && previous.formula, 400),
      example: clip(src.example != null ? src.example : previous && previous.example, 2000),
      historyExample: clip(src.historyExample != null ? src.historyExample : previous && previous.historyExample, 2000),
      conditions: clip(src.conditions != null ? src.conditions : previous && previous.conditions, 1500),
      limits: clip(src.limits != null ? src.limits : previous && previous.limits, 1500),
      critiques: clip(src.critiques != null ? src.critiques : previous && previous.critiques, 1500),
      macro: clip(src.macro != null ? src.macro : previous && previous.macro, 1500),
      markets: clip(src.markets != null ? src.markets : previous && previous.markets, 1500),
      indicators: listOf(src.indicators != null ? src.indicators : previous && previous.indicators, 12, 120),
      related: listOf(src.related != null ? src.related : previous && previous.related, 16, 80),
      sources: listOf(src.sources != null ? src.sources : previous && previous.sources, 12, 300),
      difficulty: DIFFICULTIES.includes(src.difficulty) ? src.difficulty : (previous && previous.difficulty) || "intermediaire",
      status,
      visibility,
      createdAt: (previous && previous.createdAt) || src.createdAt || now,
      updatedAt: now,
    };
  }

  function listFiches() {
    return fs
      .readdirSync(fichesDir)
      .filter((name) => name.endsWith(".json"))
      .map((name) => readJson(path.join(fichesDir, name), null))
      .filter(Boolean)
      .sort((a, b) => String(a.nameFr).localeCompare(String(b.nameFr), "fr"));
  }

  function getFiche(id) {
    return readJson(fichePath(id), null);
  }

  function pushHistory(fiche, actor, action) {
    const file = path.join(historyDir, fiche.id + ".json");
    const rows = readJson(file, []);
    rows.unshift({
      at: new Date().toISOString(),
      actor: actor || "",
      action: action || "update",
      status: fiche.status,
      snapshot: fiche,
    });
    writeJson(file, rows.slice(0, 40));
  }

  function saveFiche(input, actor, action) {
    const id = clip(input && input.id, 80).toLowerCase().replace(/[^a-z0-9-]/g, "");
    const previous = id ? getFiche(id) : null;
    const fiche = sanitizeFiche(input, previous);
    if (!fiche || !fiche.nameFr) return null;
    writeJson(fichePath(fiche.id), fiche);
    pushHistory(fiche, actor, action || (previous ? "update" : "create"));
    return fiche;
  }

  function loadRelations() {
    const saved = readJson(relationsPath(), null);
    return Array.isArray(saved) ? saved : [];
  }

  function saveRelations(list) {
    const clean = (list || [])
      .map((row) => ({
        from: clip(row.from, 80),
        to: clip(row.to, 80),
        type: RELATION_TYPES.includes(row.type) ? row.type : "complementarite",
        explanation: clip(row.explanation, 500),
        conditional: row.conditional !== false,
      }))
      .filter((row) => row.from && row.to && row.from !== row.to);
    writeJson(relationsPath(), clean);
    return clean;
  }

  function historyOf(id) {
    return readJson(path.join(historyDir, id + ".json"), []);
  }

  function seedIfEmpty() {
    if (listFiches().length) return false;
    seedFiches.forEach((fiche) => saveFiche(fiche, "seed", "seed"));
    saveRelations(seedRelations);
    saveCategories(CATEGORIES);
    saveConfig({ defaultVisibility: "member", publicCatalog: true });
    return true;
  }

  seedIfEmpty();

  return {
    loadConfig,
    saveConfig,
    loadCategories,
    saveCategories,
    listFiches,
    getFiche,
    saveFiche,
    loadRelations,
    saveRelations,
    historyOf,
    seedIfEmpty,
  };
}

module.exports = { createWikiStore, STATUSES, VISIBILITIES, RELATION_TYPES };
