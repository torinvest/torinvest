/**
 * Gate HTTP pour /quant-academy/* — login + (Premium | grant | admin).
 * Monter AVANT express.static('public').
 */
"use strict";

const path = require("path");
const {
  createQuantAcademyStore,
  normalizeEmail,
} = require("./quant-academy/store");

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
  const store = createQuantAcademyStore(dataDir);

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

    if (isAdmin || premium || store.hasGrant(email)) {
      return next();
    }

    return res.redirect("/dashboard.html?locked=quant");
  };
}

module.exports = { createRequireQuantAcademy };
