#!/usr/bin/env node
/**
 * Sessions forge + gate dashboard :
 *
 * 1) requireAuth accepte req.session.user (évite boucle login↔dashboard)
 * 2) Retire TORINVEST_DASHBOARD_PUBLIC (servait le shell AVANT session)
 * 3) Restaure requireAuth sur les routes app.get(/dashboard…) si retiré
 * 4) Injecte un middleware AUTH (après session) : anon → 302 login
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
const SHIM_END = "/* TORINVEST_FORGE_SESSION_SHIM_END */";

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

// Restaurer requireAuth si un ancien patch l'avait retiré
text = text.replace(
  /app\.get\(\s*(\[[^\]]*\/dashboard\.html[^\]]*\]|['"]\/dashboard\.html['"]|['"]\/dashboard['"])\s*,\s*\/\*\s*requireAuth removed TORINVEST\s*\*\//g,
  "app.get($1, requireAuth,"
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

const authGate = [
  MARK_AUTH_B,
  "(function () {",
  "  app.use(function forgeDashAuthGate(req, res, next) {",
  '    const p = String(req.path || req.url || "").split("?")[0];',
  '    if (p !== "/dashboard.html" && p !== "/dashboard") return next();',
  "    const user = (req.session && req.session.user) || req.user || null;",
  "    if (user && user.email) return next();",
  '    const nextUrl = encodeURIComponent(req.originalUrl || p || "/dashboard.html");',
  '    return res.redirect("/login.html?next=" + nextUrl);',
  "  });",
  "})();",
  MARK_AUTH_E,
  "",
].join("\n");

function findAuthGateInsert(src) {
  const shim = src.indexOf(SHIM_END);
  if (shim >= 0) {
    let end = shim + SHIM_END.length;
    while (end < src.length && /[\s;]/.test(src[end])) end++;
    return { at: end, why: "after-session-shim" };
  }

  // Fallback : après cookie-parser / json (session souvent juste après)
  function endOfCall(s, openIdx) {
    let depth = 0;
    let started = false;
    for (let i = openIdx; i < s.length; i++) {
      if (s[i] === "(") {
        depth++;
        started = true;
      } else if (s[i] === ")") {
        depth--;
        if (started && depth === 0) {
          let e = i + 1;
          while (e < s.length && /[\s;]/.test(s[e])) e++;
          return e;
        }
      }
    }
    return -1;
  }
  const patterns = [
    /app\.use\s*\(\s*(?:cookieParser|cookie-parser)\s*\(/,
    /app\.use\s*\(\s*express\.json\s*\(/,
    /app\.use\s*\(\s*express\.urlencoded\s*\(/,
  ];
  let best = -1;
  for (const re of patterns) {
    const m = re.exec(src);
    if (!m) continue;
    const open = src.indexOf("(", m.index);
    const end = endOfCall(src, open);
    if (end > best) best = end;
  }
  if (best > 0) return { at: best, why: "after-cookie/json" };
  return null;
}

const insert = findAuthGateInsert(text);
if (!insert) {
  console.error("ERREUR: point d'insertion AUTH gate introuvable");
  process.exit(1);
}
text = text.slice(0, insert.at) + "\n" + authGate + text.slice(insert.at);
console.log("OK AUTH gate dashboard @", insert.why, insert.at);

const dashOnDisk = path.join(APP_DIR, "public", "dashboard.html");
if (!fs.existsSync(dashOnDisk)) {
  console.warn("WARN: manque", dashOnDisk);
} else {
  console.log("OK fichier présent:", dashOnDisk);
}

if (text === original) {
  console.log("Aucun changement");
  process.exit(0);
}

const backup = serverPath + ".bak.forgeauth." + Date.now();
fs.writeFileSync(backup, original);
fs.writeFileSync(serverPath, text);
console.log("Sauvegarde:", backup);
console.log("OK patch dashboard AUTH (anon → 302 login)");
