/**
 * Paywall serveur La Forge — avant express.static('public').
 *
 * - /course/* + /crypto/* : login + subscribed (+ unlock modules trading)
 * - Shells Premium (books, atlases, quant, chronos, …) : login + subscribed
 * - dashboard / start / calendar : login seulement (affichage locked OK)
 * - login / forgot-password / fondamental : publics (fondamental = gate client Premium|KRM)
 */
const fs = require("fs");
const path = require("path");
const rules = require("./forge-progress-rules");
const moduleOrder = require("./course-module-order.json");
const unlock = require("./forge-unlock-server");

const ALLOWED_IDS = moduleOrder.map((m) => m.id);

/** Login requis, abonnement non exigé (hub / onboarding). */
const AUTH_ONLY_EXACT = new Set([
  "/dashboard.html",
  "/dashboard",
  "/start.html",
  "/calendar.html",
  "/calendar-day.html",
  "/account-password.html",
]);

/** Contenu Premium : login + subscribed. */
const PREMIUM_SHELL_EXACT = new Set([
  "/books.html",
  "/journal.html",
  "/resources.html",
  "/atlas.html",
  "/forex-atlas.html",
  "/ict-atlas.html",
  "/styles-atlas.html",
  "/psycho-atlas.html",
  "/indicateurs-atlas.html",
  "/indicateurs-torinvest.html",
  "/strategies.html",
  "/swing-analyses.html",
  "/macro-edge.html",
  "/chronos.html",
  "/masterclass.html",
  "/masterclass-chapter.html",
  "/coaching-fiches.html",
  "/coaching-fiche.html",
  "/chart-exercises-admin.html",
  "/live-exercises.html",
  "/module-qa.html",
]);

const PREMIUM_SHELL_PREFIXES = [
  "/quant-academy/",
  "/intelligence-economique/",
  "/forge-patrimoine/",
  "/etudes/",
  "/mlf/",
];

/** Curricula / données pédagogiques — ne pas servir en public (401, pas de redirect HTML). */
const PREMIUM_ASSET_EXACT = new Set([
  "/js/crypto-course-data.js",
  "/js/ie-course-data.js",
  "/js/patrimoine-course-data.js",
  "/js/patrimoine-matrix.js",
  "/js/patrimoine-lessons-m01.js",
  "/js/patrimoine-lessons-m02.js",
  "/js/patrimoine-lessons-m03.js",
  "/js/patrimoine-lessons-m04.js",
  "/js/patrimoine-lessons-m05.js",
  "/js/patrimoine-lessons-m06.js",
  "/js/patrimoine-lessons-m07.js",
  "/js/patrimoine-lessons-m08.js",
  "/js/patrimoine-lessons-m09.js",
  "/js/patrimoine-lessons-m10.js",
  "/js/patrimoine-lessons-m11.js",
  "/js/patrimoine-lessons-m12.js",
  "/js/patrimoine-lessons-m13.js",
  "/js/patrimoine-diagrams.js",
  "/js/etudes-data.js",
  "/js/mlf-content.js",
  "/js/quant-course-data.js",
  "/js/quant-course-index.js",
  "/js/masterclass-data.js",
]);

function safeEmailFile(email) {
  return String(email || "guest").replace(/[^a-z0-9@._-]/gi, "_");
}

function readProgressModules(email, dataDir) {
  const progressDir = path.join(dataDir, "progress");
  try {
    const raw = fs.readFileSync(
      path.join(progressDir, safeEmailFile(email) + ".json"),
      "utf8"
    );
    const parsed = JSON.parse(raw);
    const modules = parsed.modules || parsed;
    return rules.sanitizeModulesPayload(modules, {}, ALLOWED_IDS);
  } catch {
    return {};
  }
}

function isCoursePath(p) {
  return p.startsWith("/course/") || p === "/course" || p === "/course/index.html";
}

function isCryptoPath(p) {
  return (
    p.startsWith("/crypto/") ||
    p === "/crypto" ||
    p === "/crypto/index.html" ||
    p === "/crypto/module.html"
  );
}

function isAuthOnlyShell(p) {
  return AUTH_ONLY_EXACT.has(p);
}

function isPremiumShell(p) {
  if (PREMIUM_SHELL_EXACT.has(p)) return true;
  return PREMIUM_SHELL_PREFIXES.some(
    (prefix) => p === prefix.slice(0, -1) || p.startsWith(prefix)
  );
}

function isPremiumAsset(p) {
  if (PREMIUM_ASSET_EXACT.has(p)) return true;
  return p.indexOf("/img/etudes/") === 0;
}

function redirectLogin(req, res, fallback) {
  const nextUrl = encodeURIComponent(req.originalUrl || fallback || "/dashboard.html");
  return res.redirect("/login.html?next=" + nextUrl);
}

function denyAsset(res, status, error) {
  res.status(status);
  res.setHeader("Cache-Control", "no-store");
  res.type("application/json");
  return res.send(JSON.stringify({ error: error || "forbidden" }));
}

module.exports = function requireSubscribedForCourse(req, res, next) {
  const p = req.path || "";
  const gateCourse = isCoursePath(p);
  const gateCrypto = isCryptoPath(p);
  const gateAuthOnly = isAuthOnlyShell(p);
  const gatePremiumShell = isPremiumShell(p);
  const gatePremiumAsset = isPremiumAsset(p);

  if (
    !gateCourse &&
    !gateCrypto &&
    !gateAuthOnly &&
    !gatePremiumShell &&
    !gatePremiumAsset
  ) {
    return next();
  }

  const user = req.session?.user || req.user;
  if (!user) {
    if (gatePremiumAsset) {
      return denyAsset(res, 401, "login_required");
    }
    const fallback = gateCrypto
      ? "/crypto/index.html"
      : gateCourse
        ? "/course/index.html"
        : p || "/dashboard.html";
    return redirectLogin(req, res, fallback);
  }

  // Hub : connecté suffit
  if (gateAuthOnly && !gateCourse && !gateCrypto && !gatePremiumShell && !gatePremiumAsset) {
    return next();
  }

  if (!user.subscribed) {
    if (gatePremiumAsset) {
      return denyAsset(res, 403, "premium_required");
    }
    return res.redirect("/dashboard.html?locked=1");
  }

  if (
    gateCourse &&
    /\/course\/[^/]+\.html$/i.test(p) &&
    !/\/course\/index\.html$/i.test(p)
  ) {
    const dataDir = path.join(__dirname, "..", "data");
    const progress = readProgressModules(user.email, dataDir);
    const moduleId = unlock.getModuleIdFromCoursePath(p);
    if (!moduleId || !unlock.isModuleUnlocked(moduleId, progress)) {
      return res.redirect("/course/index.html?locked_module=1");
    }
  }

  return next();
};

// Exported for unit-style checks in deploy scripts
module.exports._test = {
  isCoursePath,
  isCryptoPath,
  isAuthOnlyShell,
  isPremiumShell,
  isPremiumAsset,
  AUTH_ONLY_EXACT,
  PREMIUM_SHELL_EXACT,
  PREMIUM_ASSET_EXACT,
};
