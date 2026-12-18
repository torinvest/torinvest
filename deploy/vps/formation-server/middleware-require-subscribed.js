/**
 * Bloque /course/* et /crypto/* si l'utilisateur connecté n'est pas subscribed (serveur).
 * /fondamental.html : page publique — accès Premium ou KRM géré côté client.
 * Débloque les modules trading par lots de 3 selon la progression enregistrée.
 * Monter AVANT express.static('public') sur le VPS.
 */
const fs = require("fs");
const path = require("path");
const rules = require("./forge-progress-rules");
const moduleOrder = require("./course-module-order.json");
const unlock = require("./forge-unlock-server");

const ALLOWED_IDS = moduleOrder.map((m) => m.id);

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

module.exports = function requireSubscribedForCourse(req, res, next) {
  const coursePath = req.path || "";
  const gateCourse = isCoursePath(coursePath);
  const gateCrypto = isCryptoPath(coursePath);
  if (!gateCourse && !gateCrypto) {
    return next();
  }

  const user = req.session?.user || req.user;
  if (!user) {
    const fallback = gateCrypto ? "/crypto/index.html" : "/course/index.html";
    const nextUrl = encodeURIComponent(req.originalUrl || fallback);
    return res.redirect("/login.html?next=" + nextUrl);
  }

  if (!user.subscribed) {
    return res.redirect("/dashboard.html?locked=1");
  }

  if (
    gateCourse &&
    /\/course\/[^/]+\.html$/i.test(coursePath) &&
    !/\/course\/index\.html$/i.test(coursePath)
  ) {
    const dataDir = path.join(__dirname, "..", "data");
    const progress = readProgressModules(user.email, dataDir);
    const moduleId = unlock.getModuleIdFromCoursePath(coursePath);
    if (!moduleId || !unlock.isModuleUnlocked(moduleId, progress)) {
      return res.redirect("/course/index.html?locked_module=1");
    }
  }

  return next();
};
