/**
 * Gate HTTP pour /quant-academy/* — login + (Premium | grant | admin).
 * Défensif : si le store est absent, laisse passer vers static après login
 * (l'API renverra 503) au lieu de crasher PM2.
 */
"use strict";

const path = require("path");

let createQuantAcademyStore = null;
let normalizeEmail = function (email) {
  return String(email || "")
    .trim()
    .toLowerCase();
};
let loadError = null;
try {
  const storeMod = require("./quant-academy/store");
  createQuantAcademyStore = storeMod.createQuantAcademyStore;
  if (typeof storeMod.normalizeEmail === "function") {
    normalizeEmail = storeMod.normalizeEmail;
  }
} catch (e) {
  loadError = e;
  console.error(
    "[quant-academy middleware] store load failed:",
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

function createRequireQuantAcademy(options) {
  const opts = options || {};
  const dataDir = opts.dataDir || path.join(__dirname, "..", "data");

  let store = null;
  if (!loadError && typeof createQuantAcademyStore === "function") {
    try {
      store = createQuantAcademyStore(dataDir);
    } catch (e) {
      loadError = e;
      console.error("[quant-academy middleware] store init failed:", e.message || e);
    }
  }

  return function requireQuantAcademy(req, res, next) {
    const p = String(req.path || "");
    if (!p.startsWith("/quant-academy")) return next();

    const user = (req.session && req.session.user) || req.user || null;
    if (!user || !user.email) {
      const nextUrl = encodeURIComponent(req.originalUrl || p);
      return res.redirect("/login.html?next=" + nextUrl);
    }

    const email = normalizeEmail(user.email);
    const admins = parseAdminEmails();
    const isAdmin = admins.includes(email) || user.isAdmin === true;
    const premium =
      user.subscribed === true ||
      user.plan === "premium" ||
      user.quantAcademy === true;

    if (isAdmin || premium) return next();

    if (store && typeof store.hasGrant === "function") {
      try {
        if (store.hasGrant(email)) return next();
      } catch (e) {
        console.error("[quant-academy middleware] hasGrant error:", e.message || e);
      }
    }

    // Store KO : ne bloque pas tout le site ; redirige locked
    return res.redirect("/dashboard.html?locked=quant");
  };
}

module.exports = { createRequireQuantAcademy };
