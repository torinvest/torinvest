/**
 * TORINVEST CHRONOS — API bibliothèque interactive d'histoire financière.
 *
 *   const createChronosRouter = require("./server-patches/routes-chronos");
 *   app.use(createChronosRouter({ dataDir, requireAuth }));
 */
"use strict";

const express = require("express");
const path = require("path");

let createChronosStore;
let buildSeed2026;
let configMod;
let chronosLoadError = null;
try {
  createChronosStore = require("./chronos/store").createChronosStore;
  buildSeed2026 = require("./chronos/seed-2026").buildSeed2026;
  configMod = require("./chronos/config");
} catch (e) {
  chronosLoadError = e;
  console.error(
    "[chronos] load failed — router dégradé:",
    e && e.message ? e.message : e
  );
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function parseAdminEmails() {
  const raw = String(
    process.env.FORGE_ADMIN_EMAILS || process.env.ADMIN_EMAILS || ""
  ).trim();
  if (!raw) return [];
  return raw
    .split(/[,;\s]+/)
    .map(normalizeEmail)
    .filter(Boolean);
}

function sessionUser(req) {
  return req.session?.user || req.user || {};
}

function isAdmin(req) {
  const u = sessionUser(req);
  if (u.isAdmin || u.admin === true) return true;
  return parseAdminEmails().includes(normalizeEmail(u.email));
}

function isSubscribed(req) {
  const u = sessionUser(req);
  if (isAdmin(req)) return true;
  if (u.subscribed === true || u.subscribed === 1 || u.subscribed === "true") {
    return true;
  }
  const plan = String(u.plan || "").toLowerCase();
  return plan === "premium" || plan === "subscribed" || plan === "elite";
}

function canReadChronos(req, cfg) {
  if (isAdmin(req)) return { ok: true, role: "admin" };
  const access = (cfg && cfg.access) || {};
  if (access.requirePremium !== false && !isSubscribed(req)) {
    return { ok: false, reason: "premium_required" };
  }
  if (!isSubscribed(req) && !access.publicMajors) {
    return { ok: false, reason: "login_or_premium" };
  }
  return { ok: true, role: isSubscribed(req) ? "premium" : "public" };
}

function degradedChronos(router, message) {
  console.error("[chronos] monté en mode dégradé:", message);
  router.use("/api/chronos", (req, res) => {
    res.status(503).json({
      error: "chronos_unavailable",
      message: String(message || "unavailable"),
    });
  });
  return router;
}

function createChronosRouter(options) {
  const opts = options || {};
  const requireAuth = opts.requireAuth;
  const router = express.Router();

  // Ne jamais throw ici : un throw au boot = PM2 crash loop = nginx 502.
  if (chronosLoadError || typeof createChronosStore !== "function") {
    return degradedChronos(
      router,
      chronosLoadError
        ? chronosLoadError.message || chronosLoadError
        : "chronos store unavailable"
    );
  }

  if (typeof requireAuth !== "function") {
    return degradedChronos(router, "requireAuth manquant");
  }

  let store;
  try {
    const dataDir = opts.dataDir || path.join(__dirname, "..", "data");
    store = createChronosStore(dataDir);
  } catch (e) {
    return degradedChronos(router, e && e.message ? e.message : e);
  }

  // Bootstrap seed if empty (jamais bloquant)
  try {
    const idx = store.loadIndex();
    if (!idx.years || !idx.years.length) {
      if (typeof buildSeed2026 === "function") buildSeed2026(store);
    }
  } catch (e) {
    console.error("[chronos] seed bootstrap:", e && e.message);
  }

  function gate(req, res, next) {
    const cfg = store.loadConfig();
    const access = canReadChronos(req, cfg);
    if (!access.ok) {
      return res.status(403).json({
        error: "forbidden",
        reason: access.reason,
        message: "CHRONOS réservé aux comptes Premium (ou admin).",
      });
    }
    req.chronosAccess = access;
    req.chronosConfig = cfg;
    next();
  }

  function requireAdmin(req, res, next) {
    if (!isAdmin(req)) {
      return res.status(403).json({ error: "admin_only" });
    }
    next();
  }

  router.get("/api/chronos/catalog", requireAuth, (req, res) => {
    const cfg = store.loadConfig();
    const access = canReadChronos(req, cfg);
    res.json({
      catalog: {
        title: cfg.title,
        subtitle: cfg.subtitle,
        slogan: cfg.slogan,
        defaultYear: cfg.defaultYear,
        cutOffDate: cfg.cutOffDate,
        publication_status: cfg.publication_status,
      },
      taxonomy: {
        dimensions: configMod.DIMENSIONS,
        relationTypes: configMod.RELATION_TYPES,
        regimes: configMod.REGIMES,
        impactBands: configMod.IMPACT_BANDS,
      },
      access: {
        canRead: access.ok,
        reason: access.reason || null,
        role: access.role || null,
        isAdmin: isAdmin(req),
        isPremium: isSubscribed(req),
      },
      phases: {
        exploration: "ready",
        machinePlayback: "ready",
        seismograph: "planned_phase3",
        causalityMap: "planned_phase3",
        academy: "planned_phase4",
        comparator: "planned_phase5",
      },
    });
  });

  router.get("/api/chronos/years", requireAuth, gate, (req, res) => {
    res.json({ index: store.loadIndex() });
  });

  router.get("/api/chronos/years/:year/graph", requireAuth, gate, (req, res) => {
    const year = Number(req.params.year);
    if (!year) return res.status(400).json({ error: "bad_year" });
    const dims = String(req.query.dimensions || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cfg = store.loadConfig();
    // draft = phase brouillon (tout visible, marqué)
    // preview = corpus documenté (verified/published) sans label « brouillon »
    // published = catalogue commercial final
    const pub = String(cfg.publication_status || "draft");
    const editorialDraft = pub === "draft";
    const includeDrafts =
      isAdmin(req) || req.query.drafts === "1" || editorialDraft;
    const graph = store.buildGraph(year, {
      dimensions: dims,
      includeDrafts: !!includeDrafts,
    });
    if (!graph) return res.status(404).json({ error: "year_not_found" });
    if (!isAdmin(req) && !editorialDraft) {
      graph.events = graph.events
        .map(function (e) {
          if (e.status === "draft" || e.status === "unpublished") return null;
          return e;
        })
        .filter(Boolean);
    }
    res.json({
      graph,
      editorialDraft: !!editorialDraft,
      publicationStatus: pub,
    });
  });

  router.get("/api/chronos/events/:id", requireAuth, gate, (req, res) => {
    const ev = store.loadEvent(req.params.id);
    if (!ev) return res.status(404).json({ error: "not_found" });
    const cfg = store.loadConfig();
    const pub = String(cfg.publication_status || "draft");
    const editorialDraft = pub === "draft";
    if (
      !isAdmin(req) &&
      !editorialDraft &&
      ev.status !== "published" &&
      ev.status !== "verified"
    ) {
      return res.status(404).json({ error: "not_found" });
    }
    const elite =
      isAdmin(req) ||
      (isSubscribed(req) && (req.chronosConfig.access || {}).eliteExtras !== false);
    const payload = Object.assign({}, ev);
    if (!elite) {
      payload.torinvestAnalysis = {
        locked: true,
        message: "Analyse Torinvest réservée Premium / ÉLITE.",
      };
    }
    res.json({ event: payload, elite });
  });

  // ——— Admin ———
  router.get("/api/chronos/admin/config", requireAuth, requireAdmin, (req, res) => {
    res.json({
      config: store.loadConfig(),
      index: store.loadIndex(),
    });
  });

  router.put("/api/chronos/admin/config", requireAuth, requireAdmin, (req, res) => {
    const next = store.saveConfig(req.body || {});
    res.json({ config: next });
  });

  router.post("/api/chronos/admin/seed-2026", requireAuth, requireAdmin, (req, res) => {
    const force = !!(req.body && req.body.force);
    if (force) {
      // force rebuild only if explicitly requested — non-destructive skip by default
    }
    const result = buildSeed2026(store);
    res.json({ ok: true, result, index: store.loadIndex() });
  });

  router.post("/api/chronos/admin/events", requireAuth, requireAdmin, (req, res) => {
    const body = req.body || {};
    if (!body.title || !body.year) {
      return res.status(400).json({ error: "title_and_year_required" });
    }
    const actor = normalizeEmail(sessionUser(req).email);
    const ev = store.saveEvent(body, actor);
    res.json({ event: ev });
  });

  router.put("/api/chronos/admin/events/:id", requireAuth, requireAdmin, (req, res) => {
    const prev = store.loadEvent(req.params.id);
    if (!prev) return res.status(404).json({ error: "not_found" });
    const actor = normalizeEmail(sessionUser(req).email);
    const ev = store.saveEvent(
      Object.assign({}, prev, req.body || {}, { id: prev.id }),
      actor
    );
    res.json({ event: ev });
  });

  router.delete("/api/chronos/admin/events/:id", requireAuth, requireAdmin, (req, res) => {
    const actor = normalizeEmail(sessionUser(req).email);
    const ok = store.deleteEvent(req.params.id, actor);
    if (!ok) return res.status(404).json({ error: "not_found" });
    res.json({ ok: true });
  });

  router.post(
    "/api/chronos/admin/years/:year/relations",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const year = Number(req.params.year);
      const link = req.body || {};
      if (!link.from || !link.to || !link.type) {
        return res.status(400).json({ error: "from_to_type_required" });
      }
      const actor = normalizeEmail(sessionUser(req).email);
      const rel = store.upsertRelation(year, link, actor);
      res.json({ relations: rel });
    }
  );

  router.get(
    "/api/chronos/admin/years/:year/export",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const year = Number(req.params.year);
      const graph = store.buildGraph(year, { includeDrafts: true });
      if (!graph) return res.status(404).json({ error: "year_not_found" });
      res.json({ export: graph, exportedAt: new Date().toISOString() });
    }
  );

  return router;
}

module.exports = createChronosRouter;
