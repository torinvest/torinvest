/**
 * Route Express /api/progress — à monter sur torinvest-formation (VPS).
 * completed recalculé côté serveur (anti-forge unlock).
 */
const express = require("express");
const fs = require("fs");
const path = require("path");
const rules = require("./forge-progress-rules");
const moduleOrder = require("./course-module-order.json");

/** Trading + formations SPA (crypto / Intelligence Économique) — ids stables. */
function loadExtraModuleIds() {
  const extra = [];
  try {
    const ie = require("./ie-module-order.json");
    ie.forEach((m) => {
      if (m && m.id) extra.push(m.id);
    });
  } catch (_) {}
  try {
    const pat = require("./patrimoine-module-order.json");
    pat.forEach((m) => {
      if (m && m.id) extra.push(m.id);
    });
  } catch (_) {}
  const cryptoIds = [
    "c01-intro-crypto",
    "c02-bitcoin",
    "c03-ethereum",
    "c04-tokens",
    "c05-cex-dex",
    "c06-stablecoins",
    "c07-onchain",
    "c08-cycles",
    "c09-wallets",
    "c10-securite",
    "c11-defi",
    "c12-nft-rw",
    "c13-metriques",
    "c14-correlations",
    "c15-volatilite",
    "c16-price-action",
    "c17-regulation",
    "c18-narratifs",
    "c19-portfolio",
    "c20-psycho",
    "c21-infra",
    "c22-macro",
    "c23-journal",
    "c24-capstone",
  ];
  return extra.concat(cryptoIds);
}

const ALLOWED_IDS = moduleOrder.map((m) => m.id).concat(loadExtraModuleIds());

function safeEmailFile(email) {
  return String(email || "guest").replace(/[^a-z0-9@._-]/gi, "_");
}

module.exports = function createProgressRouter(options) {
  const dataDir = options.dataDir || path.join(__dirname, "..", "data");
  const progressDir = path.join(dataDir, "progress");
  const requireAuth = options.requireAuth;

  if (!requireAuth) {
    throw new Error("createProgressRouter requires requireAuth middleware");
  }

  fs.mkdirSync(progressDir, { recursive: true });

  const router = express.Router();

  function filePath(email) {
    return path.join(progressDir, safeEmailFile(email) + ".json");
  }

  function readModules(email) {
    try {
      const raw = fs.readFileSync(filePath(email), "utf8");
      const parsed = JSON.parse(raw);
      const modules = parsed.modules || parsed;
      const allow = new Set(ALLOWED_IDS);
      const out = {};
      Object.keys(modules || {}).forEach((id) => {
        if (!allow.has(id)) return;
        if (typeof id !== "string" || !/^[a-z0-9][a-z0-9._-]*$/i.test(id)) return;
        const clean = rules.sanitizeModuleProgress(modules[id]);
        if (clean) out[id] = clean;
      });
      return out;
    } catch {
      return {};
    }
  }

  function writeModules(email, modules) {
    const payload = {
      modules,
      updated: new Date().toISOString(),
    };
    fs.writeFileSync(filePath(email), JSON.stringify(payload, null, 2));
  }

  router.get("/api/progress", requireAuth, (req, res) => {
    const email = req.session?.user?.email || req.user?.email;
    if (!email) return res.status(401).json({ error: "Non authentifié" });
    res.json({ modules: readModules(email) });
  });

  router.put("/api/progress", requireAuth, (req, res) => {
    const email = req.session?.user?.email || req.user?.email;
    if (!email) return res.status(401).json({ error: "Non authentifié" });
    if (!req.session?.user?.subscribed) {
      return res.status(403).json({ error: "Premium requis" });
    }
    const modules = req.body?.modules;
    if (!modules || typeof modules !== "object") {
      return res.status(400).json({ error: "Body modules requis" });
    }
    const existing = readModules(email);
    const sanitized = rules.sanitizeModulesPayload(modules, existing, ALLOWED_IDS);
    writeModules(email, sanitized);
    res.json({ ok: true, modules: sanitized });
  });

  return router;
};
