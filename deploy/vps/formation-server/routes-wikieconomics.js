/**
 * WikiEconomics — encyclopédie économique.
 * Lecture publique des fiches publiées et publiques.
 * Fiches membre : session Premium. Administration : FORGE_ADMIN_EMAILS.
 */
"use strict";

const express = require("express");
const { createWikiStore } = require("./wikieconomics/store");
const { searchFiches, fold } = require("./wikieconomics/search");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function parseAdminEmails() {
  return String(process.env.FORGE_ADMIN_EMAILS || process.env.ADMIN_EMAILS || "")
    .split(/[,;\s]+/)
    .map(normalizeEmail)
    .filter(Boolean);
}

function sessionUser(req) {
  return (req.session && req.session.user) || req.user || null;
}

function isAdmin(req) {
  const user = sessionUser(req) || {};
  if (user.isAdmin === true || user.admin === true || user.role === "admin") return true;
  return parseAdminEmails().includes(normalizeEmail(user.email));
}

function isSubscribed(req) {
  if (isAdmin(req)) return true;
  const user = sessionUser(req) || {};
  if (user.subscribed === true || user.subscribed === 1 || user.subscribed === "true") return true;
  const plan = String(user.plan || "").toLowerCase();
  return plan === "premium" || plan === "subscribed";
}

function canSee(fiche, req) {
  if (!fiche) return false;
  if (isAdmin(req)) return true;
  if (fiche.status !== "published" && fiche.status !== "review") return false;
  if (fiche.visibility === "public") return true;
  return isSubscribed(req);
}

function summary(fiche) {
  return {
    id: fiche.id,
    nameFr: fiche.nameFr,
    nameEn: fiche.nameEn,
    category: fiche.category,
    categories: fiche.categories || [],
    nature: fiche.nature,
    difficulty: fiche.difficulty,
    shortDef: fiche.shortDef,
    status: fiche.status,
    visibility: fiche.visibility,
    updatedAt: fiche.updatedAt,
    letter: fold(fiche.nameFr).charAt(0).toUpperCase() || "#",
  };
}

function createWikiRouter(options) {
  const opts = options || {};
  const store = createWikiStore(opts.dataDir);
  const router = express.Router();
  router.use(express.json({ limit: "2mb" }));

  function requireAdmin(req, res, next) {
    if (!sessionUser(req)) return res.status(401).json({ error: "login_required" });
    if (!isAdmin(req)) return res.status(403).json({ error: "admin_required" });
    return next();
  }

  router.get("/api/wikieconomics/health", (_req, res) => {
    res.json({ ok: true, service: "wikieconomics" });
  });

  router.get("/api/wikieconomics/catalog", (req, res) => {
    const config = store.loadConfig();
    if (!config.publicCatalog && !sessionUser(req)) {
      return res.status(401).json({ error: "login_required" });
    }
    const q = String(req.query.q || "");
    const category = String(req.query.category || "");
    const difficulty = String(req.query.difficulty || "");
    const nature = String(req.query.nature || "");
    const letter = String(req.query.letter || "").toUpperCase();
    let rows = store.listFiches().filter((fiche) => canSee(fiche, req));
    if (category) rows = rows.filter((fiche) => fiche.category === category || (fiche.categories || []).includes(category));
    if (difficulty) rows = rows.filter((fiche) => fiche.difficulty === difficulty);
    if (nature) rows = rows.filter((fiche) => fiche.nature === nature);
    if (letter) rows = rows.filter((fiche) => summary(fiche).letter === letter);
    if (q) rows = searchFiches(rows, q);
    const published = store.listFiches().filter((fiche) => fiche.status === "published" && canSee(fiche, req));
    const reviewCount = store.listFiches().filter((fiche) => fiche.status === "review" && canSee(fiche, req)).length;
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
    const concept = published.length ? published[Math.abs(hash(day)) % published.length] : null;
    const recent = published
      .slice()
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .slice(0, 6)
      .map(summary);
    res.json({
      ok: true,
      count: published.length,
      reviewCount,
      config,
      categories: store.loadCategories(),
      items: rows.map(summary),
      recent,
      conceptOfDay: concept ? summary(concept) : null,
      admin: isAdmin(req),
      member: isSubscribed(req),
    });
  });

  router.get("/api/wikieconomics/index", (req, res) => {
    const items = store
      .listFiches()
      .filter((fiche) => canSee(fiche, req))
      .map((fiche) => ({ id: fiche.id, nameFr: fiche.nameFr, nameEn: fiche.nameEn, synonyms: fiche.synonyms || [] }));
    res.json({ ok: true, items });
  });

  router.get("/api/wikieconomics/fiches/:id", (req, res) => {
    const fiche = store.getFiche(String(req.params.id || ""));
    if (!fiche || !canSee(fiche, req)) {
      if (fiche && fiche.status === "published" && fiche.visibility === "member" && !sessionUser(req)) {
        return res.status(401).json({ error: "login_required" });
      }
      if (fiche && fiche.visibility === "member" && !isSubscribed(req)) {
        return res.status(403).json({ error: "premium_required" });
      }
      return res.status(404).json({ error: "not_found" });
    }
    const relations = store.loadRelations().filter((row) => row.from === fiche.id || row.to === fiche.id);
    res.json({ ok: true, fiche, relations, admin: isAdmin(req) });
  });

  router.get("/api/wikieconomics/map", (req, res) => {
    const visible = new Set(store.listFiches().filter((fiche) => canSee(fiche, req)).map((fiche) => fiche.id));
    const nodes = store.listFiches().filter((fiche) => visible.has(fiche.id)).map(summary);
    const relations = store.loadRelations().filter((row) => visible.has(row.from) && visible.has(row.to));
    res.json({ ok: true, nodes, relations });
  });

  router.get("/api/wikieconomics/admin/fiches", requireAdmin, (_req, res) => {
    res.json({ ok: true, items: store.listFiches(), relations: store.loadRelations(), categories: store.loadCategories(), config: store.loadConfig() });
  });

  router.post("/api/wikieconomics/admin/fiches", requireAdmin, (req, res) => {
    const saved = store.saveFiche(req.body || {}, normalizeEmail(sessionUser(req).email), "create");
    if (!saved) return res.status(400).json({ error: "fiche_invalide" });
    res.status(201).json({ ok: true, fiche: saved });
  });

  router.put("/api/wikieconomics/admin/fiches/:id", requireAdmin, (req, res) => {
    const body = Object.assign({}, req.body || {}, { id: req.params.id });
    const saved = store.saveFiche(body, normalizeEmail(sessionUser(req).email), "update");
    if (!saved) return res.status(400).json({ error: "fiche_invalide" });
    res.json({ ok: true, fiche: saved });
  });

  router.get("/api/wikieconomics/admin/fiches/:id/history", requireAdmin, (req, res) => {
    res.json({ ok: true, history: store.historyOf(String(req.params.id || "")) });
  });

  router.put("/api/wikieconomics/admin/relations", requireAdmin, (req, res) => {
    res.json({ ok: true, relations: store.saveRelations((req.body && req.body.relations) || []) });
  });

  router.put("/api/wikieconomics/admin/categories", requireAdmin, (req, res) => {
    res.json({ ok: true, categories: store.saveCategories((req.body && req.body.categories) || []) });
  });

  router.put("/api/wikieconomics/admin/config", requireAdmin, (req, res) => {
    res.json({ ok: true, config: store.saveConfig(req.body || {}) });
  });

  router.get("/api/wikieconomics/admin/export", requireAdmin, (_req, res) => {
    res.json({
      ok: true,
      exportedAt: new Date().toISOString(),
      config: store.loadConfig(),
      categories: store.loadCategories(),
      fiches: store.listFiches(),
      relations: store.loadRelations(),
    });
  });

  router.post("/api/wikieconomics/admin/import", requireAdmin, (req, res) => {
    const body = req.body || {};
    let fiches = Array.isArray(body.fiches) ? body.fiches : [];
    if (!fiches.length && typeof body.csv === "string") {
      const lines = body.csv.split(/\r?\n/).filter(Boolean);
      const header = (lines.shift() || "").split(",").map((cell) => cell.trim());
      fiches = lines.map((line) => {
        const cells = line.split(",");
        const row = {};
        header.forEach((key, index) => { row[key] = (cells[index] || "").trim(); });
        return row;
      });
    }
    if (!fiches.length && typeof body.markdown === "string") {
      fiches = body.markdown.split(/\n(?=# )/ ).map((block) => {
        const lines = block.trim().split(/\n/);
        const nameFr = (lines.shift() || "").replace(/^#\s+/, "").trim();
        return { id: nameFr, nameFr, shortDef: lines.join(" ").trim(), status: "draft", visibility: "member" };
      }).filter((row) => row.nameFr);
    }
    const saved = [];
    fiches.forEach((row) => {
      const fiche = store.saveFiche(row, normalizeEmail(sessionUser(req).email), "import");
      if (fiche) saved.push(fiche.id);
    });
    if (Array.isArray(body.relations)) store.saveRelations(body.relations);
    res.json({ ok: true, imported: saved.length, ids: saved });
  });

  router.get("/api/wikieconomics/admin/duplicates", requireAdmin, (_req, res) => {
    const rows = store.listFiches();
    const groups = [];
    for (let i = 0; i < rows.length; i++) {
      for (let j = i + 1; j < rows.length; j++) {
        const a = fold(rows[i].nameFr);
        const b = fold(rows[j].nameFr);
        if (a && (a === b || a.includes(b) || b.includes(a))) {
          groups.push({ a: rows[i].id, b: rows[j].id, nameA: rows[i].nameFr, nameB: rows[j].nameFr });
        }
      }
    }
    res.json({ ok: true, duplicates: groups });
  });

  return router;
}

function hash(text) {
  let value = 0;
  String(text).split("").forEach((ch) => {
    value = (value * 31 + ch.charCodeAt(0)) | 0;
  });
  return value;
}

module.exports = createWikiRouter;
module.exports.createWikiRouter = createWikiRouter;
