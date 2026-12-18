/**
 * API Quant Academy — progress + grants admin.
 * Chargement défensif : un MODULE_NOT_FOUND ne doit PAS crasher la-forge (nginx 502).
 *
 *   app.use(createQuantAcademyRouter({ dataDir, requireAuth }));
 */
"use strict";

const express = require("express");
const path = require("path");

let createQuantAcademyStore = null;
let normalizeEmail = function (email) {
  return String(email || "")
    .trim()
    .toLowerCase();
};
let quantLoadError = null;
try {
  const storeMod = require("./quant-academy/store");
  createQuantAcademyStore = storeMod.createQuantAcademyStore;
  if (typeof storeMod.normalizeEmail === "function") {
    normalizeEmail = storeMod.normalizeEmail;
  }
} catch (e) {
  quantLoadError = e;
  console.error(
    "[quant-academy] load failed — router dégradé (site reste up):",
    e && e.message ? e.message : e
  );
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

function isAdminEmail(email) {
  const admins = parseAdminEmails();
  if (!admins.length) return false;
  return admins.includes(normalizeEmail(email));
}

function sessionUser(req) {
  return req.session?.user || req.user || {};
}

function createQuantAcademyRouter(options) {
  const opts = options || {};
  const requireAuth = opts.requireAuth;
  const router = express.Router();

  // Ne jamais throw au boot
  if (quantLoadError || typeof createQuantAcademyStore !== "function") {
    const msg = quantLoadError
      ? String(quantLoadError.message || quantLoadError)
      : "quant store unavailable";
    console.error("[quant-academy] monté en mode dégradé:", msg);
    router.use("/api/quant-academy", (req, res) => {
      res.status(503).json({
        error: "quant_academy_unavailable",
        message: msg,
      });
    });
    return router;
  }

  if (typeof requireAuth !== "function") {
    console.error("[quant-academy] requireAuth manquant — mode dégradé");
    router.use("/api/quant-academy", (req, res) => {
      res.status(503).json({ error: "quant_academy_misconfigured" });
    });
    return router;
  }

  const dataDir = opts.dataDir || path.join(__dirname, "..", "data");
  let store;
  try {
    store = createQuantAcademyStore(dataDir);
  } catch (e) {
    console.error("[quant-academy] store init failed:", e.message || e);
    router.use("/api/quant-academy", (req, res) => {
      res.status(503).json({
        error: "quant_academy_store_failed",
        message: String(e.message || e),
      });
    });
    return router;
  }

  function emailOf(req) {
    return normalizeEmail(sessionUser(req).email);
  }

  function canAccess(req) {
    const email = emailOf(req);
    if (!email) return { ok: false, reason: "auth_required" };
    const u = sessionUser(req);
    if (isAdminEmail(email) || u.isAdmin) {
      return { ok: true, role: "admin", email };
    }
    if (u.subscribed === true || u.plan === "premium" || u.quantAcademy === true) {
      return { ok: true, role: "premium", email };
    }
    if (store.hasGrant(email)) {
      return { ok: true, role: "granted", email };
    }
    return { ok: false, reason: "no_access" };
  }

  function requireQuantAccess(req, res, next) {
    const access = canAccess(req);
    if (!access.ok) {
      const status = access.reason === "auth_required" ? 401 : 403;
      return res.status(status).json({
        error: "quant_forbidden",
        reason: access.reason,
        message:
          "Quantitative Finance Academy : Premium La Forge, grant dédié ou admin requis.",
      });
    }
    req.quantAccess = access;
    return next();
  }

  function requireAdmin(req, res, next) {
    const email = emailOf(req);
    if (!email) return res.status(401).json({ error: "auth_required" });
    if (!isAdminEmail(email) && !sessionUser(req).isAdmin) {
      return res.status(403).json({ error: "admin_required" });
    }
    return next();
  }

  router.get("/api/quant-academy/me", requireAuth, (req, res) => {
    const access = canAccess(req);
    res.json({
      email: emailOf(req),
      access: access.ok,
      role: access.role || null,
      reason: access.reason || null,
    });
  });

  router.get(
    "/api/quant-academy/progress",
    requireAuth,
    requireQuantAccess,
    (req, res) => {
      const data = store.loadProgress(req.quantAccess.email);
      res.json({ modules: data.modules || {}, updatedAt: data.updatedAt });
    }
  );

  router.put(
    "/api/quant-academy/progress",
    requireAuth,
    requireQuantAccess,
    express.json({ limit: "256kb" }),
    (req, res) => {
      const body = req.body || {};
      const moduleId = String(body.moduleId || "").trim();
      const patch = body.patch || {};
      if (!moduleId || !/^q\d{1,2}-\d{2}-[a-z0-9-]+$/i.test(moduleId)) {
        return res.status(400).json({ error: "invalid_module" });
      }
      const current = store.loadProgress(req.quantAccess.email);
      const modules = Object.assign({}, current.modules || {});
      const prev = modules[moduleId] || {};
      const next = Object.assign({}, prev, patch, {
        updated: new Date().toISOString(),
      });
      if (next.quizTotal > 0 && next.quizScore / next.quizTotal >= 0.7) {
        next.completed = true;
      }
      modules[moduleId] = next;
      const saved = store.saveProgress(req.quantAccess.email, { modules });
      res.json({ ok: true, modules: saved.modules });
    }
  );

  router.get(
    "/api/quant-academy/admin/grants",
    requireAuth,
    requireAdmin,
    (req, res) => {
      res.json({ grants: store.loadGrants() });
    }
  );

  router.post(
    "/api/quant-academy/admin/grants",
    requireAuth,
    requireAdmin,
    express.json({ limit: "32kb" }),
    (req, res) => {
      try {
        const g = store.grant(req.body && req.body.email, {
          expiresAt: req.body && req.body.expiresAt,
          note: req.body && req.body.note,
        });
        res.json({ ok: true, grant: g });
      } catch (e) {
        res.status(400).json({ error: e.message || "grant_failed" });
      }
    }
  );

  router.delete(
    "/api/quant-academy/admin/grants/:email",
    requireAuth,
    requireAdmin,
    (req, res) => {
      store.revoke(req.params.email);
      res.json({ ok: true });
    }
  );

  return router;
}

// Dual-compat: both styles work on VPS (avoid "is not a function")
//   const createQuantAcademyRouter = require("...")
//   const { createQuantAcademyRouter } = require("...")
module.exports = createQuantAcademyRouter;
module.exports.createQuantAcademyRouter = createQuantAcademyRouter;
