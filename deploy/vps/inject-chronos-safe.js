#!/usr/bin/env node
/**
 * Injecte Chronos dans server.js SANS toucher app.listen.
 * Ancre sur un router déjà monté (masterclass / macro / quant / progress).
 * dataDir : toujours path.join(__dirname, "data") (évite le bug « coupe au , »).
 *
 *   node inject-chronos-safe.js /home/ubuntu/torinvest-formation
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const APP_DIR = process.argv[2] || process.cwd();
const serverPath = path.join(APP_DIR, "server.js");

if (!fs.existsSync(serverPath)) {
  console.error("ERREUR:", serverPath, "introuvable");
  process.exit(1);
}

let content = fs.readFileSync(serverPath, "utf8");
const original = content;

function alreadyMounted() {
  return (
    /createChronosRouter\s*=\s*require\(/.test(content) &&
    /app\.use\(\s*createChronosRouter\(/.test(content)
  );
}

if (alreadyMounted()) {
  console.log("OK — Chronos déjà monté (require + app.use).");
  process.exit(0);
}

// Strip broken half-mounts / previous attach attempts
content = content.replace(
  /\n?\/\/ --- TORINVEST CHRONOS[\s\S]*?(?=\n(?:\/\/ ---|app\.|const |module\.|server\.|httpServer\.))/g,
  "\n"
);
content = content.replace(
  /\n?try \{\s*require\(["']\.\/server-patches\/attach-chronos["']\)\([\s\S]*?\}\s*catch\s*\([^)]*\)\s*\{[\s\S]*?\}\n?/g,
  "\n"
);
content = content.replace(
  /\n?require\(["']\.\/server-patches\/attach-chronos["']\)\([^;]*\);?\n?/g,
  "\n"
);
content = content.replace(
  /\n?app\.use\(\s*createChronosRouter\(\{[\s\S]*?\}\)\s*\);?\n?/g,
  "\n"
);
content = content.replace(
  /\n?const createChronosRouter\s*=\s*require\(["']\.\/server-patches\/routes-chronos["']\);?\n?/g,
  "\n"
);

const DATA_DIR = 'path.join(__dirname, "data")';

const requireLine =
  'const createChronosRouter = require("./server-patches/routes-chronos");';
const useBlock = [
  "app.use(",
  "  createChronosRouter({",
  "    dataDir: " + DATA_DIR + ",",
  "    requireAuth,",
  "  })",
  ");",
].join("\n");

// 1) Require : après un require server-patches voisin
const reqAnchors = [
  /(const createMasterclassRouter = require\(["']\.\/server-patches\/routes-masterclass["']\);)/,
  /(const createMacroEdgeRouter = require\(["']\.\/server-patches\/routes-macro-edge["']\);)/,
  /(const (?:\{\s*)?createQuantAcademyRouter(?:\s*\})? = require\(["']\.\/server-patches\/routes-quant-academy["']\);)/,
  /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
  /(const createProgressRouter = require\(["']\.\/server-patches\/routes-progress["']\);)/,
];

let reqOk = /const createChronosRouter\s*=\s*require\(/.test(content);
if (!reqOk) {
  for (const re of reqAnchors) {
    if (re.test(content)) {
      content = content.replace(re, "$1\n" + requireLine);
      reqOk = true;
      console.log("Require Chronos ancré.");
      break;
    }
  }
}
if (!reqOk) {
  // Fallback : juste avant le premier app.use(create*Router
  const m = content.match(/\napp\.use\(\s*create\w+Router\(/);
  if (m && m.index != null) {
    content =
      content.slice(0, m.index) + "\n" + requireLine + content.slice(m.index);
    reqOk = true;
    console.log("Require Chronos avant premier create*Router use.");
  }
}
if (!reqOk) {
  console.error(
    "ERREUR: aucune ancre require (masterclass/macro/quant/progress). Abort."
  );
  process.exit(2);
}

// 2) app.use : après le même router
const useAnchors = [
  /app\.use\(\s*createMasterclassRouter\(\{[\s\S]*?\}\)\s*\);/m,
  /app\.use\(\s*createMacroEdgeRouter\(\{[\s\S]*?\}\)\s*\);/m,
  /app\.use\(\s*createQuantAcademyRouter\(\{[\s\S]*?\}\)\s*\);/m,
  /app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m,
  /app\.use\(\s*createProgressRouter\(\{[\s\S]*?\}\)\s*\);/m,
];

let useOk = /app\.use\(\s*createChronosRouter\(/.test(content);
if (!useOk) {
  for (const re of useAnchors) {
    const match = content.match(re);
    if (match) {
      content = content.replace(match[0], match[0] + "\n" + useBlock);
      useOk = true;
      console.log("app.use Chronos ancré après", match[0].slice(0, 40) + "…");
      break;
    }
  }
}
if (!useOk) {
  console.error("ERREUR: aucun app.use(create*Router) pour ancrer Chronos.");
  process.exit(3);
}

content = content.replace(/\n{4,}/g, "\n\n\n");

if (content === original) {
  console.log("Rien à changer.");
  process.exit(0);
}

const bak = serverPath + ".bak.ch-safe." + Date.now();
fs.writeFileSync(bak, original, "utf8");
fs.writeFileSync(serverPath, content, "utf8");
console.log("Backup →", bak);

try {
  execSync("node --check " + JSON.stringify(serverPath), { stdio: "pipe" });
} catch (e) {
  fs.writeFileSync(serverPath, original, "utf8");
  console.error("Syntaxe cassée — rollback. stderr:");
  console.error(String(e.stderr || e.message || e));
  process.exit(4);
}

if (!alreadyMounted()) {
  fs.writeFileSync(serverPath, original, "utf8");
  console.error("ERREUR: Chronos incomplet après écriture — rollback.");
  process.exit(5);
}

console.log("OK — Chronos monté, node --check OK.");
