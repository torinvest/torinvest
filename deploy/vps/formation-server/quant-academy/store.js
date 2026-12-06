/**
 * Persistance Quant Academy — grants + progress.
 * Racine : {dataDir}/quant-academy/
 */
"use strict";

const fs = require("fs");
const path = require("path");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function createQuantAcademyStore(dataDir) {
  const root = path.join(dataDir, "quant-academy");
  ensureDir(root);
  ensureDir(path.join(root, "progress"));

  function grantsPath() {
    return path.join(root, "grants.json");
  }
  function progressPath(email) {
    const safe = normalizeEmail(email).replace(/[^a-z0-9@._-]/gi, "_");
    return path.join(root, "progress", safe + ".json");
  }

  function loadGrants() {
    const raw = readJson(grantsPath(), { grants: [] });
    return Array.isArray(raw.grants) ? raw.grants : [];
  }

  function saveGrants(grants) {
    writeJson(grantsPath(), {
      grants: grants || [],
      updatedAt: new Date().toISOString(),
    });
  }

  function hasGrant(email) {
    const want = normalizeEmail(email);
    if (!want) return false;
    const now = Date.now();
    return loadGrants().some((g) => {
      if (normalizeEmail(g.email) !== want) return false;
      if (g.revokedAt) return false;
      if (g.expiresAt && Date.parse(g.expiresAt) < now) return false;
      return true;
    });
  }

  function grant(email, meta) {
    const want = normalizeEmail(email);
    if (!want) throw new Error("email_required");
    const grants = loadGrants().filter((g) => normalizeEmail(g.email) !== want);
    grants.push({
      email: want,
      grantedAt: new Date().toISOString(),
      expiresAt: (meta && meta.expiresAt) || null,
      revokedAt: null,
      note: (meta && meta.note) || "",
    });
    saveGrants(grants);
    return grants.find((g) => g.email === want);
  }

  function revoke(email) {
    const want = normalizeEmail(email);
    const grants = loadGrants().map((g) => {
      if (normalizeEmail(g.email) !== want) return g;
      return Object.assign({}, g, { revokedAt: new Date().toISOString() });
    });
    saveGrants(grants);
  }

  function loadProgress(email) {
    return readJson(progressPath(email), { modules: {}, updatedAt: null });
  }

  function saveProgress(email, data) {
    const next = Object.assign({}, data || {}, {
      updatedAt: new Date().toISOString(),
    });
    writeJson(progressPath(email), next);
    return next;
  }

  return {
    root,
    loadGrants,
    hasGrant,
    grant,
    revoke,
    loadProgress,
    saveProgress,
  };
}

module.exports = { createQuantAcademyStore, normalizeEmail };
