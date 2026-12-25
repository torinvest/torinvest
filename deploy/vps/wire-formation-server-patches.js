#!/usr/bin/env node
/**
 * Monte (ou complète) les patches formation dans server.js sur le VPS.
 * - Paywall /course/*
 * - /api/progress
 * - /api/calendar
 * - /api/coaching-lives
 *
 * Prérequis : requireAuth déjà défini dans server.js (session /api/me).
 *
 * Usage :
 *   node deploy/vps/wire-formation-server-patches.js /home/ubuntu/torinvest-formation
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const APP_DIR = process.argv[2] || "/home/ubuntu/torinvest-formation";
const candidates = ["server.js", "app.js", "index.js"];

let serverPath = null;
for (const name of candidates) {
  const p = path.join(APP_DIR, name);
  if (fs.existsSync(p)) {
    serverPath = p;
    break;
  }
}

if (!serverPath) {
  console.error("ERREUR : aucun server.js / app.js dans", APP_DIR);
  process.exit(1);
}

let content = fs.readFileSync(serverPath, "utf8");
const original = content;

const MARK_BEGIN = "/* TORINVEST_FORMATION_PATCHES_BEGIN */";
const MARK_END = "/* TORINVEST_FORMATION_PATCHES_END */";

function hasProgress() {
  return /createProgressRouter|routes-progress/.test(content);
}
function hasCalendar() {
  return /createCalendarRouter|routes-calendar/.test(content);
}
function hasPaywall() {
  return /requireSubscribedForCourse|middleware-require-subscribed/.test(content);
}
function hasFondamentalBridge() {
  return /createFondamentalBridgeRouter|routes-fondamental-bridge/.test(content);
}
function hasCoaching() {
  return /createCoachingLivesRouter|routes-coaching-lives/.test(content);
}
function hasCollectiveLives() {
  return /createCollectiveLivesRouter|routes-collective-lives/.test(content);
}
function hasCoachingFiches() {
  return /createCoachingFichesRouter|routes-coaching-fiches/.test(content);
}
function hasModuleQa() {
  return /createModuleQaRouter|routes-module-qa/.test(content);
}
function hasSwingAnalyses() {
  return /createSwingAnalysesRouter|routes-swing-analyses/.test(content);
}
function hasChartExercises() {
  return /createChartExercisesRouter|routes-chart-exercises/.test(content);
}
function hasLiveExercises() {
  return /createLiveExercisesRouter|routes-live-exercises/.test(content);
}
function hasJournalTrades() {
  return /createJournalTradesRouter|routes-journal-trades/.test(content);
}
function hasMacroEdge() {
  return /createMacroEdgeRouter|routes-macro-edge/.test(content);
}
function hasDesk() {
  return /createDeskRouter|routes-desk/.test(content);
}
function hasMasterclass() {
  return /createMasterclassRouter|routes-masterclass/.test(content);
}
function hasChronos() {
  return /createChronosRouter|routes-chronos/.test(content);
}

function extractDataDirFromProgressBlock(block) {
  if (!block) return "path.join(__dirname, \"data\")";
  const m = block.match(/dataDir:\s*([\s\S]*?),\s*requireAuth/m);
  if (m) return m[1].replace(/\s+/g, " ").trim();
  return "path.join(__dirname, \"data\")";
}

function extractDataDirFromProgress() {
  const progressUseRe =
    /app\.use\(\s*createProgressRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const progressMatch = content.match(progressUseRe);
  return extractDataDirFromProgressBlock(progressMatch && progressMatch[0]);
}

function managedBlock(dataDirExpr) {
  return [
    MARK_BEGIN,
    "const createProgressRouter = require(\"./server-patches/routes-progress\");",
    "const createCalendarRouter = require(\"./server-patches/routes-calendar\");",
    "const createCoachingLivesRouter = require(\"./server-patches/routes-coaching-lives\");",
    "const createCollectiveLivesRouter = require(\"./server-patches/routes-collective-lives\");",
    "const createCoachingFichesRouter = require(\"./server-patches/routes-coaching-fiches\");",
    "const createModuleQaRouter = require(\"./server-patches/routes-module-qa\");",
    "const createSwingAnalysesRouter = require(\"./server-patches/routes-swing-analyses\");",
    "const createChartExercisesRouter = require(\"./server-patches/routes-chart-exercises\");",
    "const createLiveExercisesRouter = require(\"./server-patches/routes-live-exercises\");",
    "const createJournalTradesRouter = require(\"./server-patches/routes-journal-trades\");",
    "const createMacroEdgeRouter = require(\"./server-patches/routes-macro-edge\");",
    "const createDeskRouter = require(\"./server-patches/routes-desk\");",
    "const createMasterclassRouter = require(\"./server-patches/routes-masterclass\");",
    "const createChronosRouter = require(\"./server-patches/routes-chronos\");",
    "const requireSubscribedForCourse = require(\"./server-patches/middleware-require-subscribed\");",
    "",
    "// Paywall Premium — avant express.static(\"public\")",
    "app.use(requireSubscribedForCourse);",
    "",
    "app.use(",
    "  createProgressRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createCalendarRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createCoachingLivesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createCollectiveLivesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createCoachingFichesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createModuleQaRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createSwingAnalysesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createChartExercisesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createLiveExercisesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createJournalTradesRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createMacroEdgeRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createDeskRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createMasterclassRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    "app.use(",
    "  createChronosRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
    MARK_END,
    "",
  ].join("\n");
}

function ensureCoachingMounted() {
  if (!/createCalendarRouter/.test(content)) return;
  if (hasCoaching()) {
    console.log("OK — coaching lives déjà monté.");
    return;
  }

  if (!/createCoachingLivesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createCalendarRouter = require\(["']\.\/server-patches\/routes-calendar["']\);)/,
      '$1\nconst createCoachingLivesRouter = require("./server-patches/routes-coaching-lives");'
    );
    if (replaced === content) {
      // require calendar sous un autre chemin — injecter près des autres requires patches
      content = content.replace(
        /(const createCalendarRouter = require\([^)]+\);)/,
        '$1\nconst createCoachingLivesRouter = require("./server-patches/routes-coaching-lives");'
      );
    } else {
      content = replaced;
    }
  }

  const calendarUseRe = /app\.use\(\s*createCalendarRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const calMatch = content.match(calendarUseRe);
  if (!calMatch) {
    console.warn("WARN — createCalendarRouter trouvé mais app.use introuvable ; coaching non injecté automatiquement.");
    return;
  }

  const dataDirExpr =
    (calMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const coachingUse = [
    "app.use(",
    "  createCoachingLivesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(calendarUseRe, calMatch[0] + "\n" + coachingUse);
  console.log("Coaching lives router ajouté après calendar.");
}

if (!content.includes("requireAuth")) {
  console.error(
    "ERREUR : requireAuth introuvable dans " +
      serverPath +
      " — définir le middleware session avant ce script."
  );
  process.exit(1);
}

if (content.includes(MARK_BEGIN) && content.includes(MARK_END)) {
  const dataDirExpr = extractDataDirFromProgress();
  const block = managedBlock(dataDirExpr);
  content = content.replace(
    new RegExp(
      MARK_BEGIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "[\\s\\S]*?" +
        MARK_END.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    ),
    block.trimEnd()
  );
  console.log("Bloc TORINVEST_FORMATION_PATCHES mis à jour.");
} else if (hasProgress() && hasCalendar() && hasPaywall()) {
  if (hasFondamentalBridge()) {
    console.log(
      "OK — paywall + progress + calendar + fondamental-bridge déjà présents (on vérifie coaching ensuite)"
    );
  } else {
    console.log("Paywall/progress/calendar OK — ajout fondamental-bridge…");
    const wireOnly = path.join(APP_DIR, "deploy/vps/wire-fondamental-bridge-only.js");
    if (fs.existsSync(wireOnly)) {
      execSync("node " + JSON.stringify(wireOnly) + " " + JSON.stringify(APP_DIR), {
        stdio: "inherit",
      });
      content = fs.readFileSync(serverPath, "utf8");
    } else {
      const calendarUseRe = /app\.use\(\s*createCalendarRouter\(\{[\s\S]*?\}\)\s*\);/m;
      const calMatch = content.match(calendarUseRe);
      if (!calMatch) {
        console.error("ERREUR : calendar trouvé mais app.use introuvable");
        process.exit(1);
      }
      const insertAfter = content.indexOf(calMatch[0]) + calMatch[0].length;
      if (!/createFondamentalBridgeRouter/.test(content)) {
        content = content.replace(
          /(const createCalendarRouter = require\(["']\.\/server-patches\/routes-calendar["']\);)/,
          "$1\nconst createFondamentalBridgeRouter = require(\"./server-patches/routes-fondamental-bridge\");"
        );
      }
      content =
        content.slice(0, insertAfter) +
        "\napp.use(\n  createFondamentalBridgeRouter({\n    bridgeSecret: process.env.FORGE_FONDAMENTAL_BRIDGE_SECRET || process.env.AI_ACCESS_HMAC_SECRET,\n  })\n);\n" +
        content.slice(insertAfter);
      console.log("fondamental-bridge ajouté après calendar.");
    }
  }
} else if (hasProgress() && !hasCalendar()) {
  const progressUseRe =
    /app\.use\(\s*createProgressRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const progressMatch = content.match(progressUseRe);
  if (!progressMatch) {
    console.error("ERREUR : createProgressRouter trouvé mais app.use(...) introuvable.");
    process.exit(1);
  }
  const dataDirExpr = extractDataDirFromProgressBlock(progressMatch[0]);
  content = content.replace(
    /(const createProgressRouter = require\(["']\.\/server-patches\/routes-progress["']\);)/,
    "$1\nconst createCalendarRouter = require(\"./server-patches/routes-calendar\");"
  );
  const calendarUse = [
    "app.use(",
    "  createCalendarRouter({",
    "    dataDir: " + dataDirExpr + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(progressUseRe, progressMatch[0] + "\n" + calendarUse);
  console.log("Calendar router ajouté après progress.");
} else if (!hasProgress() && !hasPaywall()) {
  const dataDirExpr = "path.join(__dirname, \"data\")";
  const needsPath = !/require\(["']path["']\)/.test(content);
  const pathRequire = needsPath ? "const path = require(\"path\");\n" : "";
  const insertPoint =
    content.search(/express\.static\s*\(\s*['"]public['"]/m) >= 0
      ? content.search(/express\.static\s*\(\s*['"]public['"]/m)
      : content.search(/app\.listen\s*\(/m);
  if (insertPoint < 0) {
    console.error("ERREUR : point d'insertion introuvable (static public ou listen).");
    process.exit(1);
  }
  content =
    content.slice(0, insertPoint) + pathRequire + managedBlock(dataDirExpr) + content.slice(insertPoint);
  console.log("Bloc complet patches formation inséré.");
} else {
  console.error(
    "Configuration partielle détectée — éditer " +
      serverPath +
      " manuellement ou utiliser les marqueurs TORINVEST_FORMATION_PATCHES."
  );
  console.error("progress:", hasProgress(), "calendar:", hasCalendar(), "paywall:", hasPaywall());
  process.exit(1);
}

// Toujours tenter d'ajouter coaching si calendar présent
ensureCoachingMounted();
ensureCollectiveLivesMounted();
ensureCoachingFichesMounted();
ensureModuleQaMounted();
ensureSwingAnalysesMounted();
ensureChartExercisesMounted();
ensureLiveExercisesMounted();
ensureJournalTradesMounted();
ensureMacroEdgeMounted();
ensureDeskMounted();
ensureWikiMounted();
ensureMasterclassMounted();
ensureChronosMounted();
ensureQuantAcademyMounted();

function hasQuantAcademy() {
  return /createQuantAcademyRouter|routes-quant-academy|requireQuantAcademy|middleware-require-quant/.test(
    content
  );
}

function ensureQuantAcademyMounted() {
  if (!/createMasterclassRouter|createMacroEdgeRouter|createProgressRouter/.test(content)) {
    return;
  }
  // Déjà complètement monté ?
  if (
    /createQuantAcademyRouter/.test(content) &&
    /app\.use\(\s*createQuantAcademyRouter/.test(content) &&
    /app\.use\(\s*requireQuantAcademy\s*\)/.test(content)
  ) {
    console.log("OK — quant-academy déjà monté.");
    return;
  }

  // Requires (plusieurs ancres possibles)
  if (!/routes-quant-academy/.test(content)) {
    let replaced = content.replace(
      /(const createMasterclassRouter = require\(["']\.\/server-patches\/routes-masterclass["']\);)/,
      '$1\nconst { createQuantAcademyRouter } = require("./server-patches/routes-quant-academy");\nconst { createRequireQuantAcademy } = require("./server-patches/middleware-require-quant");'
    );
    if (replaced === content) {
      replaced = content.replace(
        /(const createMacroEdgeRouter = require\(["']\.\/server-patches\/routes-macro-edge["']\);)/,
        '$1\nconst { createQuantAcademyRouter } = require("./server-patches/routes-quant-academy");\nconst { createRequireQuantAcademy } = require("./server-patches/middleware-require-quant");'
      );
    }
    if (replaced === content) {
      console.warn("WARN — impossible d'injecter requires Quant (ancre absente).");
      return;
    }
    content = replaced;
  }

  // Ne jamais monter app.use(createQuantAcademyRouter) sans require
  // Accepte: const createQuantAcademyRouter = require(...) OU const { createQuantAcademyRouter } = require(...)
  if (
    !/createQuantAcademyRouter\s*=\s*require/.test(content) &&
    !/\{\s*createQuantAcademyRouter\s*\}\s*=\s*require/.test(content)
  ) {
    console.warn("WARN — createQuantAcademyRouter non requis ; skip mount Quant.");
    return;
  }

  // Middleware gate (check sur app.use, pas sur le nom createRequire*)
  if (!/app\.use\(\s*requireQuantAcademy\s*\)/.test(content)) {
    const courseMw = /app\.use\(\s*requireSubscribedForCourse\s*\);/;
    if (courseMw.test(content) && /createRequireQuantAcademy/.test(content)) {
      content = content.replace(
        courseMw,
        'app.use(requireSubscribedForCourse);\nconst requireQuantAcademy = createRequireQuantAcademy({ dataDir: path.join(__dirname, "data") });\napp.use(requireQuantAcademy);'
      );
    }
  }

  if (!/app\.use\(\s*createQuantAcademyRouter/.test(content)) {
    const mcUseRe = /app\.use\(\s*createMasterclassRouter\(\{[\s\S]*?\}\)\s*\);/m;
    const meUseRe = /app\.use\(\s*createMacroEdgeRouter\(\{[\s\S]*?\}\)\s*\);/m;
    const anchorMatch = content.match(mcUseRe) || content.match(meUseRe);
    if (!anchorMatch) {
      console.warn("WARN — point d'insertion quant-academy router introuvable.");
      return;
    }
    const dataDirExpr =
      (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
      'path.join(__dirname, "data")';
    const use = [
      "app.use(",
      "  createQuantAcademyRouter({",
      "    dataDir: " + dataDirExpr.trim() + ",",
      "    requireAuth,",
      "  })",
      ");",
    ].join("\n");
    content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  }
  console.log("Quant Academy router + middleware ajoutés (défensif).");
}

function ensureMasterclassMounted() {
  if (
    !/createMacroEdgeRouter|createChartExercisesRouter|createCalendarRouter/.test(
      content
    )
  ) {
    return;
  }
  if (hasMasterclass()) {
    console.log("OK — masterclass déjà monté.");
    return;
  }
  if (!/createMasterclassRouter/.test(content)) {
    const replaced = content.replace(
      /(const createMacroEdgeRouter = require\(["']\.\/server-patches\/routes-macro-edge["']\);)/,
      '$1\nconst createMasterclassRouter = require("./server-patches/routes-masterclass");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createChartExercisesRouter = require\([^)]+\);)/,
        '$1\nconst createMasterclassRouter = require("./server-patches/routes-masterclass");'
      );
    }
  }
  const meUseRe = /app\.use\(\s*createMacroEdgeRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const cexUseRe = /app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(meUseRe) || content.match(cexUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion masterclass introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createMasterclassRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("Masterclass router ajouté.");
}

function ensureDeskMounted() {
  if (hasDesk() && /app\.use\(\s*createDeskRouter\(/.test(content)) {
    console.log("OK — desk déjà monté.");
    return;
  }
  if (!/createDeskRouter/.test(content)) {
    const reqPatterns = [
      /(const createChronosRouter = require\(["']\.\/server-patches\/routes-chronos["']\);)/,
      /(const createMacroEdgeRouter = require\(["']\.\/server-patches\/routes-macro-edge["']\);)/,
      /(const createMasterclassRouter = require\(["']\.\/server-patches\/routes-masterclass["']\);)/,
      /(const createProgressRouter = require\(["']\.\/server-patches\/routes-progress["']\);)/,
    ];
    let injected = false;
    for (const re of reqPatterns) {
      const replaced = content.replace(
        re,
        '$1\nconst createDeskRouter = require("./server-patches/routes-desk");'
      );
      if (replaced !== content) {
        content = replaced;
        injected = true;
        break;
      }
    }
    if (!injected) {
      console.warn("WARN — require Desk : ancre introuvable.");
      return;
    }
  }
  if (/app\.use\(\s*createDeskRouter\(/.test(content)) {
    console.log("OK — desk use déjà présent (require ajouté).");
    return;
  }
  const usePatterns = [
    /app\.use\(\s*createChronosRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createMacroEdgeRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createMasterclassRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createProgressRouter\(\{[\s\S]*?\}\)\s*\);/m,
  ];
  let anchorMatch = null;
  for (const re of usePatterns) {
    anchorMatch = content.match(re);
    if (anchorMatch) break;
  }
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion desk introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createDeskRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("DESK router ajouté.");
}

function ensureWikiMounted() {
  if (/createWikiRouter|routes-wikieconomics/.test(content) && /app\.use\(\s*createWikiRouter\(/.test(content)) {
    console.log("OK — WikiEconomics déjà monté.");
    return;
  }
  if (!/createWikiRouter/.test(content)) {
    const replaced = content.replace(
      /(const createDeskRouter = require\(["']\.\/server-patches\/routes-desk["']\);)/,
      '$1\nconst createWikiRouter = require("./server-patches/routes-wikieconomics");'
    );
    if (replaced === content) {
      console.warn("WARN — require WikiEconomics : ancre introuvable.");
      return;
    }
    content = replaced;
  }
  if (/app\.use\(\s*createWikiRouter\(/.test(content)) return;
  const anchor = content.match(/app\.use\(\s*createDeskRouter\(\{[\s\S]*?\}\)\s*\);/m);
  if (!anchor) {
    console.warn("WARN — point d'insertion WikiEconomics introuvable.");
    return;
  }
  const dataDirExpr =
    (anchor[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createWikiRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchor[0], anchor[0] + "\n" + use);
  console.log("WikiEconomics router ajouté.");
}

function ensureChronosMounted() {
  if (hasChronos()) {
    console.log("OK — chronos déjà monté.");
    return;
  }
  // Require : ancrer sur n'importe quel router server-patches existant
  if (!/createChronosRouter/.test(content)) {
    const reqPatterns = [
      /(const createMasterclassRouter = require\(["']\.\/server-patches\/routes-masterclass["']\);)/,
      /(const createMacroEdgeRouter = require\(["']\.\/server-patches\/routes-macro-edge["']\);)/,
      /(const (?:\{\s*)?createQuantAcademyRouter(?:\s*\})? = require\(["']\.\/server-patches\/routes-quant-academy["']\);)/,
      /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
      /(const createProgressRouter = require\(["']\.\/server-patches\/routes-progress["']\);)/,
    ];
    let injected = false;
    for (const re of reqPatterns) {
      const replaced = content.replace(
        re,
        '$1\nconst createChronosRouter = require("./server-patches/routes-chronos");'
      );
      if (replaced !== content) {
        content = replaced;
        injected = true;
        break;
      }
    }
    if (!injected) {
      console.warn("WARN — require Chronos : ancre introuvable.");
      return;
    }
  }
  if (/app\.use\(\s*createChronosRouter\(/.test(content)) {
    console.log("OK — chronos use déjà présent (require ajouté).");
    return;
  }
  const usePatterns = [
    /app\.use\(\s*createMasterclassRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createMacroEdgeRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createQuantAcademyRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m,
    /app\.use\(\s*createProgressRouter\(\{[\s\S]*?\}\)\s*\);/m,
  ];
  let anchorMatch = null;
  for (const re of usePatterns) {
    anchorMatch = content.match(re);
    if (anchorMatch) break;
  }
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion chronos introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createChronosRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("CHRONOS router ajouté.");
}

function ensureMacroEdgeMounted() {
  if (
    !/createChartExercisesRouter|createSwingAnalysesRouter|createModuleQaRouter|createCalendarRouter/.test(
      content
    )
  ) {
    return;
  }
  if (hasMacroEdge()) {
    console.log("OK — macro-edge déjà monté.");
    return;
  }
  if (!/createMacroEdgeRouter/.test(content)) {
    const replaced = content.replace(
      /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
      '$1\nconst createMacroEdgeRouter = require("./server-patches/routes-macro-edge");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createSwingAnalysesRouter = require\([^)]+\);)/,
        '$1\nconst createMacroEdgeRouter = require("./server-patches/routes-macro-edge");'
      );
    }
  }
  const cexUseRe = /app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const swaUseRe = /app\.use\(\s*createSwingAnalysesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(cexUseRe) || content.match(swaUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion macro-edge introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createMacroEdgeRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("Macro Edge router ajouté.");
}

function ensureJournalTradesMounted() {
  if (
    !/createChartExercisesRouter|createSwingAnalysesRouter|createModuleQaRouter|createCalendarRouter/.test(
      content
    )
  ) {
    return;
  }
  if (hasJournalTrades()) {
    console.log("OK — journal-trades natif déjà monté.");
    return;
  }
  if (!/createJournalTradesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
      '$1\nconst createJournalTradesRouter = require("./server-patches/routes-journal-trades");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createSwingAnalysesRouter = require\([^)]+\);)/,
        '$1\nconst createJournalTradesRouter = require("./server-patches/routes-journal-trades");'
      );
    }
  }
  const cexUseRe = /app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const swaUseRe = /app\.use\(\s*createSwingAnalysesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(cexUseRe) || content.match(swaUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion journal-trades introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createJournalTradesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("Journal trades natif ajouté.");
}

function ensureChartExercisesMounted() {
  if (!/createSwingAnalysesRouter|createModuleQaRouter|createCalendarRouter/.test(content)) {
    return;
  }
  if (hasChartExercises()) {
    console.log("OK — chart-exercises déjà monté.");
    return;
  }
  if (!/createChartExercisesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createSwingAnalysesRouter = require\(["']\.\/server-patches\/routes-swing-analyses["']\);)/,
      '$1\nconst createChartExercisesRouter = require("./server-patches/routes-chart-exercises");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createModuleQaRouter = require\([^)]+\);)/,
        '$1\nconst createChartExercisesRouter = require("./server-patches/routes-chart-exercises");'
      );
    }
  }
  const swaUseRe = /app\.use\(\s*createSwingAnalysesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const qaUseRe = /app\.use\(\s*createModuleQaRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(swaUseRe) || content.match(qaUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion chart-exercises introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createChartExercisesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("Chart exercises router ajouté.");
}

function ensureLiveExercisesMounted() {
  if (!/createChartExercisesRouter|createSwingAnalysesRouter|createCalendarRouter/.test(content)) {
    return;
  }
  if (hasLiveExercises()) {
    console.log("OK — live-exercises déjà monté.");
    return;
  }
  if (!/createLiveExercisesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
      '$1\nconst createLiveExercisesRouter = require("./server-patches/routes-live-exercises");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createSwingAnalysesRouter = require\([^)]+\);)/,
        '$1\nconst createLiveExercisesRouter = require("./server-patches/routes-live-exercises");'
      );
    }
  }
  const cexUseRe = /app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const swaUseRe = /app\.use\(\s*createSwingAnalysesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(cexUseRe) || content.match(swaUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion live-exercises introuvable.");
    return;
  }
  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const use = [
    "app.use(",
    "  createLiveExercisesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + use);
  console.log("Live exercises router ajouté.");
}

function ensureSwingAnalysesMounted() {
  if (!/createModuleQaRouter|createCoachingFichesRouter|createCalendarRouter/.test(content)) {
    return;
  }
  if (hasSwingAnalyses()) {
    console.log("OK — swing-analyses déjà monté.");
    return;
  }

  if (!/createSwingAnalysesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createModuleQaRouter = require\(["']\.\/server-patches\/routes-module-qa["']\);)/,
      '$1\nconst createSwingAnalysesRouter = require("./server-patches/routes-swing-analyses");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createCoachingFichesRouter = require\([^)]+\);)/,
        '$1\nconst createSwingAnalysesRouter = require("./server-patches/routes-swing-analyses");'
      );
    }
  }

  const qaUseRe = /app\.use\(\s*createModuleQaRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const fichesUseRe = /app\.use\(\s*createCoachingFichesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(qaUseRe) || content.match(fichesUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion swing-analyses introuvable.");
    return;
  }

  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const swaUse = [
    "app.use(",
    "  createSwingAnalysesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + swaUse);
  console.log("Swing analyses router ajouté.");
}

function ensureModuleQaMounted() {
  if (!/createCalendarRouter|createCoachingFichesRouter|createCoachingLivesRouter/.test(content)) {
    return;
  }
  if (hasModuleQa()) {
    console.log("OK — module-qa déjà monté.");
    return;
  }

  if (!/createModuleQaRouter/.test(content)) {
    const replaced = content.replace(
      /(const createCoachingFichesRouter = require\(["']\.\/server-patches\/routes-coaching-fiches["']\);)/,
      '$1\nconst createModuleQaRouter = require("./server-patches/routes-module-qa");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createCoachingLivesRouter = require\([^)]+\);)/,
        '$1\nconst createModuleQaRouter = require("./server-patches/routes-module-qa");'
      );
    }
  }

  const fichesUseRe = /app\.use\(\s*createCoachingFichesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const livesUseRe = /app\.use\(\s*createCoachingLivesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(fichesUseRe) || content.match(livesUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion module-qa introuvable.");
    return;
  }

  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const qaUse = [
    "app.use(",
    "  createModuleQaRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + qaUse);
  console.log("Module Q&A router ajouté.");
}

function ensureCollectiveLivesMounted() {
  if (!/createCalendarRouter|createCoachingLivesRouter/.test(content)) return;
  if (hasCollectiveLives()) {
    console.log("OK — collective lives déjà monté.");
    return;
  }

  if (!/createCollectiveLivesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createCoachingLivesRouter = require\(["']\.\/server-patches\/routes-coaching-lives["']\);)/,
      '$1\nconst createCollectiveLivesRouter = require("./server-patches/routes-collective-lives");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createCalendarRouter = require\([^)]+\);)/,
        '$1\nconst createCollectiveLivesRouter = require("./server-patches/routes-collective-lives");'
      );
    }
  }

  const livesUseRe = /app\.use\(\s*createCoachingLivesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const calendarUseRe = /app\.use\(\s*createCalendarRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(livesUseRe) || content.match(calendarUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion collective-lives introuvable.");
    return;
  }

  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const colUse = [
    "app.use(",
    "  createCollectiveLivesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + colUse);
  console.log("Collective lives router ajouté.");
}

function ensureCoachingFichesMounted() {
  if (!/createCalendarRouter|createCoachingLivesRouter/.test(content)) return;
  if (hasCoachingFiches()) {
    console.log("OK — coaching fiches déjà monté.");
    return;
  }

  if (!/createCoachingFichesRouter/.test(content)) {
    const replaced = content.replace(
      /(const createCoachingLivesRouter = require\(["']\.\/server-patches\/routes-coaching-lives["']\);)/,
      '$1\nconst createCoachingFichesRouter = require("./server-patches/routes-coaching-fiches");'
    );
    if (replaced !== content) {
      content = replaced;
    } else {
      content = content.replace(
        /(const createCalendarRouter = require\([^)]+\);)/,
        '$1\nconst createCoachingFichesRouter = require("./server-patches/routes-coaching-fiches");'
      );
    }
  }

  const livesUseRe = /app\.use\(\s*createCoachingLivesRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const calendarUseRe = /app\.use\(\s*createCalendarRouter\(\{[\s\S]*?\}\)\s*\);/m;
  const anchorMatch = content.match(livesUseRe) || content.match(calendarUseRe);
  if (!anchorMatch) {
    console.warn("WARN — point d'insertion fiches introuvable.");
    return;
  }

  const dataDirExpr =
    (anchorMatch[0].match(/dataDir:\s*([\s\S]*?),\s*requireAuth/) || [])[1] ||
    'path.join(__dirname, "data")';
  const fichesUse = [
    "app.use(",
    "  createCoachingFichesRouter({",
    "    dataDir: " + dataDirExpr.trim() + ",",
    "    requireAuth,",
    "  })",
    ");",
  ].join("\n");
  content = content.replace(anchorMatch[0], anchorMatch[0] + "\n" + fichesUse);
  console.log("Coaching fiches router ajouté.");
}

if (content === original) {
  console.log("Aucun changement.");
  process.exit(0);
}

const backup = serverPath + ".bak." + Date.now();
fs.writeFileSync(backup, original);

function syntaxOk() {
  try {
    execSync("node --check " + JSON.stringify(serverPath), { stdio: "pipe" });
    return true;
  } catch (_) {
    return false;
  }
}

fs.writeFileSync(serverPath, content);
if (!syntaxOk()) {
  fs.writeFileSync(serverPath, original);
  console.error("ERREUR : server.js invalide après patch — restauré depuis sauvegarde.");
  console.error("Sauvegarde inchangée :", backup);
  process.exit(1);
}

console.log("Sauvegarde :", backup);
console.log("Modifié :", serverPath);
console.log("→ pm2 restart la-forge --update-env");
