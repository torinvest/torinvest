#!/usr/bin/env node
/**
 * Sessions forge + dashboard :
 *
 * 1) requireAuth accepte req.session.user (évite boucle login↔dashboard)
 * 2) Retire l'ancien middleware TORINVEST_DASHBOARD_PUBLIC (servait le shell
 *    AVANT session → 200 anonyme). Le gate AUTH_ONLY de
 *    middleware-require-subscribed.js gère /dashboard.html (+ /dashboard).
 * 3) Retire requireAuth des routes app.get(/dashboard.html, requireAuth, ...)
 *
 * Usage : node patch-require-auth-forge.js /home/ubuntu/torinvest-formation
 */
"use strict";

const fs = require("fs");
const path = require("path");

const APP_DIR = process.argv[2] || "/home/ubuntu/torinvest-formation";
const serverPath = path.join(APP_DIR, "server.js");

if (!fs.existsSync(serverPath)) {
  console.error("ERREUR:", serverPath, "introuvable");
  process.exit(1);
}

let text = fs.readFileSync(serverPath, "utf8");
const original = text;

const MARK_BEGIN = "/* TORINVEST_FORGE_REQUIRE_AUTH_BEGIN */";
const MARK_END = "/* TORINVEST_FORGE_REQUIRE_AUTH_END */";
const MARK_MW_B = "/* TORINVEST_DASHBOARD_PUBLIC_BEGIN */";
const MARK_MW_E = "/* TORINVEST_DASHBOARD_PUBLIC_END */";
const MARK_AUTH_B = "/* TORINVEST_DASHBOARD_AUTH_BEGIN */";
const MARK_AUTH_E = "/* TORINVEST_DASHBOARD_AUTH_END */";

function stripMarked(src, begin, end) {
  return src.replace(
    new RegExp(
      begin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "[\\s\\S]*?" +
        end.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "\\s*",
      "g"
    ),
    ""
  );
}

text = stripMarked(text, MARK_BEGIN, MARK_END);
text = stripMarked(text, MARK_MW_B, MARK_MW_E);
text = stripMarked(text, MARK_AUTH_B, MARK_AUTH_E);

// Retirer requireAuth des handlers dashboard explicites
text = text.replace(
  /app\.get\(\s*(\[[^\]]*\/dashboard\.html[^\]]*\]|['"]\/dashboard\.html['"]|['"]\/dashboard['"])\s*,\s*requireAuth\s*,/g,
  "app.get($1, /* requireAuth removed TORINVEST */"
);

const forgeGuard = [
  MARK_BEGIN,
  "  try {",
  "    const __forgeUser = (req.session && req.session.user) || null;",
  "    if (__forgeUser && __forgeUser.email) {",
  "      if (!req.user) req.user = __forgeUser;",
  "      return typeof next === 'function' ? next() : undefined;",
  "    }",
  "  } catch (_e) {}",
  MARK_END,
].join("\n");

function injectAfterOpenBrace(src, openBraceIdx) {
  let i = openBraceIdx + 1;
  while (i < src.length && /[ \t\r\n]/.test(src[i])) i++;
  return src.slice(0, i) + forgeGuard + "\n" + src.slice(i);
}

function findRequireAuthBodies(src) {
  const hits = [];
  const patterns = [
    /function\s+requireAuth\s*\(\s*req\s*,\s*res\s*,\s*next\s*\)\s*\{/g,
    /(?:const|let|var)\s+requireAuth\s*=\s*function\s*\(\s*req\s*,\s*res\s*,\s*next\s*\)\s*\{/g,
    /(?:const|let|var)\s+requireAuth\s*=\s*\(\s*req\s*,\s*res\s*,\s*next\s*\)\s*=>\s*\{/g,
    /(?:const|let|var)\s+requireAuth\s*=\s*async\s*\(\s*req\s*,\s*res\s*,\s*next\s*\)\s*=>\s*\{/g,
    /(?:const|let|var)\s+requireAuth\s*=\s*async\s+function\s*\(\s*req\s*,\s*res\s*,\s*next\s*\)\s*\{/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src))) {
      hits.push(m.index + m[0].length - 1);
    }
  }
  return [...new Set(hits)].sort((a, b) => b - a);
}

const braces = findRequireAuthBodies(text);
if (braces.length) {
  for (const braceIdx of braces) {
    text = injectAfterOpenBrace(text, braceIdx);
  }
  console.log("OK forge guard injecté dans", braces.length, "requireAuth");
} else {
  console.warn("WARN: définition requireAuth introuvable");
}

if (/TORINVEST_DASHBOARD_PUBLIC_BEGIN|forgeDashPublicFirst/.test(text)) {
  console.error("ERREUR: middleware dashboard public encore présent après strip");
  process.exit(1);
}

console.log(
  "OK — pas de middleware dashboard public (AUTH_ONLY middleware-require-subscribed)"
);

const dashOnDisk = path.join(APP_DIR, "public", "dashboard.html");
if (!fs.existsSync(dashOnDisk)) {
  console.warn("WARN: manque", dashOnDisk, "— le FIX script doit le télécharger avant restart");
} else {
  console.log("OK fichier présent:", dashOnDisk);
}

if (text === original) {
  console.log("Aucun changement (déjà à jour ou marqueurs absents)");
  process.exit(0);
}

const backup = serverPath + ".bak.forgeauth." + Date.now();
fs.writeFileSync(backup, original);
fs.writeFileSync(serverPath, text);
console.log("Sauvegarde:", backup);
console.log("OK patch requireAuth forge (dashboard plus public)");
