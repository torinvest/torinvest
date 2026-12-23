/**
 * IA Desk — réutilise le Worker Cloudflare existant.
 *
 * Route Worker : POST /ai/research  (Mistral + contexte marché/news déjà en KV)
 * Auth Worker  : AI_CHAT_SECRET (Bearer)
 *
 * Env VPS (secret jamais exposé au navigateur) :
 *   FORGE_WORKER_AI_SECRET   (recommandé)
 *   AI_CHAT_SECRET           (alias)
 *   AI_DECISION_SECRET       (alias, le Worker l'accepte aussi)
 *   FORGE_WORKER_URL / WORKER_URL
 *
 * Repli : lit ai_chat_secret déjà présent dans
 *   /var/www/torinvest/api/config.local.php
 *   (même fichier que AITORINVEST / radar)
 *
 * /ai/decision n'est PAS appelé : c'est le moteur de signaux MT5.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

let cachedFileSecret = null;

function workerBase() {
  return String(
    process.env.FORGE_WORKER_URL ||
      process.env.WORKER_URL ||
      "https://morning-hall-d8f6.onzerimes.workers.dev"
  )
    .trim()
    .replace(/\/$/, "");
}

function deskSecretFileCandidates() {
  const extra = String(process.env.FORGE_DESK_SECRET_FILE || "").trim();
  const home = process.env.HOME || "/home/ubuntu";
  return [
    extra,
    path.join(home, "torinvest-formation", "data", "desk", "worker-ai.secret"),
    "/home/ubuntu/torinvest-formation/data/desk/worker-ai.secret",
  ].filter(Boolean);
}

function configLocalCandidates() {
  const extra = String(process.env.FORGE_RADAR_CONFIG || "").trim();
  return [
    extra,
    "/var/www/torinvest/api/config.local.php",
    "/var/www/torinvest/crypto-radar/config.local.php",
    path.join(process.cwd(), "api", "config.local.php"),
    path.join(__dirname, "..", "..", "..", "api", "config.local.php"),
  ].filter(Boolean);
}

function extractSecretFromPhpText(txt) {
  const m =
    String(txt || "").match(/['"]ai_chat_secret['"]\s*=>\s*['"]([^'"]+)['"]/) ||
    String(txt || "").match(/['"]ai_decision_secret['"]\s*=>\s*['"]([^'"]+)['"]/);
  return m ? String(m[1] || "").trim() : "";
}

function phpReadSecret(file, useSudo) {
  const phpArgs = [
    "-r",
    '$cfg = require $argv[1]; if (!is_array($cfg)) exit(0); $s = trim((string)($cfg["ai_chat_secret"] ?? "")); if ($s === "") $s = trim((string)($cfg["ai_decision_secret"] ?? "")); echo $s;',
    file,
  ];
  const cmd = useSudo ? "sudo" : "php";
  const args = useSudo ? ["-n", "php"].concat(phpArgs) : phpArgs;
  const raw = execFileSync(cmd, args, {
    encoding: "utf8",
    timeout: 5000,
    stdio: ["ignore", "pipe", "ignore"],
  });
  return String(raw || "").trim();
}

function readSecretFromPhpConfig(file) {
  if (!file) return "";
  try {
    return phpReadSecret(file, false);
  } catch (_) {}
  try {
    return phpReadSecret(file, true);
  } catch (_) {}
  try {
    return extractSecretFromPhpText(fs.readFileSync(file, "utf8"));
  } catch (_) {}
  try {
    const txt = execFileSync("sudo", ["-n", "cat", file], {
      encoding: "utf8",
      timeout: 4000,
      stdio: ["ignore", "pipe", "ignore"],
    });
    return extractSecretFromPhpText(txt);
  } catch (e) {
    return "";
  }
}

function readSecretFromPlainFile(file) {
  if (!file) return "";
  try {
    return String(fs.readFileSync(file, "utf8") || "").trim();
  } catch (_) {
    return "";
  }
}

function secretFromExistingFiles() {
  if (cachedFileSecret !== null) return cachedFileSecret;
  for (const file of deskSecretFileCandidates()) {
    const secret = readSecretFromPlainFile(file);
    if (secret && secret !== "CHANGEZ_MOI_LONG_RANDOM") {
      cachedFileSecret = secret;
      return cachedFileSecret;
    }
  }
  for (const file of configLocalCandidates()) {
    const secret = readSecretFromPhpConfig(file);
    if (secret && secret !== "CHANGEZ_MOI_LONG_RANDOM") {
      cachedFileSecret = secret;
      return cachedFileSecret;
    }
  }
  cachedFileSecret = "";
  return "";
}

function workerAiSecret() {
  const fromEnv = String(
    process.env.FORGE_WORKER_AI_SECRET ||
      process.env.AI_CHAT_SECRET ||
      process.env.AI_DECISION_SECRET ||
      ""
  ).trim();
  if (fromEnv) return fromEnv;
  return secretFromExistingFiles();
}

function aiStatus() {
  const secret = workerAiSecret();
  if (secret) {
    return {
      available: true,
      provider: "worker-mistral",
      endpoint: workerBase() + "/ai/research",
      model: process.env.FORGE_DESK_AI_MODEL || "mistral-large-latest",
    };
  }
  return {
    available: false,
    provider: null,
    reason:
      "Secret Worker IA introuvable (env VPS ou api/config.local.php → ai_chat_secret). Rapport déterministe.",
  };
}

function extractAllowedNumbers(snapshot) {
  const nums = new Set();
  const walk = (v) => {
    if (v == null) return;
    if (typeof v === "number" && Number.isFinite(v)) {
      nums.add(String(v));
      nums.add(v.toFixed(2));
      nums.add(v.toFixed(1));
      return;
    }
    if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(snapshot);
  return nums;
}

function inventedNumberGuard(text, snapshot) {
  const allowed = extractAllowedNumbers(snapshot);
  const found = String(text || "").match(/\d+(?:[.,]\d+)?/g) || [];
  const suspicious = [];
  for (const raw of found) {
    const norm = raw.replace(",", ".");
    if (norm.length <= 2) continue;
    if (allowed.has(norm) || allowed.has(Number(norm).toFixed(2))) continue;
    if (/^20\d{2}$/.test(norm)) continue;
    suspicious.push(raw);
  }
  return suspicious.slice(0, 12);
}

function contentToText(content) {
  if (content == null) return "";
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    const texts = [];
    for (const part of content) {
      if (typeof part === "string") {
        texts.push(part);
        continue;
      }
      if (!part || typeof part !== "object") continue;
      // Mistral Large 4 renvoie le raisonnement dans un bloc thinking.
      // Le rapport élève ne garde que le texte final.
      if (part.type === "thinking" || part.thinking) continue;
      if (typeof part.text === "string" && part.text.trim()) texts.push(part.text);
      else if (part.content) texts.push(contentToText(part.content));
    }
    return texts.join("\n").trim();
  }
  if (typeof content === "object") {
    if (content.type === "thinking" || content.thinking) return "";
    if (typeof content.text === "string") return content.text.trim();
    if (content.content) return contentToText(content.content);
  }
  return "";
}

function extractResearchText(payload) {
  if (!payload) return "";
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return extractResearchText(JSON.parse(trimmed));
      } catch (_) {
        return trimmed;
      }
    }
    return trimmed;
  }
  if (typeof payload !== "object") return "";
  const direct =
    contentToText(payload.content) ||
    contentToText(payload.reply) ||
    contentToText(payload.text) ||
    contentToText(payload.output) ||
    contentToText(payload.answer) ||
    contentToText(payload.message);
  if (direct) return direct;
  const choice = payload.choices && payload.choices[0];
  if (choice) {
    const fromChoice =
      contentToText(choice.message && choice.message.content) ||
      contentToText(choice.text) ||
      contentToText(choice.delta && choice.delta.content);
    if (fromChoice) return fromChoice;
  }
  if (payload.data) return extractResearchText(payload.data);
  if (payload.result) return extractResearchText(payload.result);
  return "";
}

function describeAiPayload(raw, payload) {
  const choice = payload && payload.choices && payload.choices[0];
  const usage = payload && payload.usage;
  const bits = [];
  if (payload && payload.model) bits.push("modèle " + payload.model);
  if (choice && choice.finish_reason) bits.push("fin " + choice.finish_reason);
  if (usage && usage.completion_tokens != null) bits.push("tokens réponse " + usage.completion_tokens);
  if (!bits.length) {
    const kind = payload && typeof payload === "object" ? "json" : typeof (payload || raw);
    bits.push("réponse " + kind);
  }
  return "texte IA illisible · " + bits.join(" · ");
}

function buildResearchPrompt(snapshot, deterministic) {
  const facts = {
    generatedAt: snapshot.generatedAt,
    sessions: snapshot.sessions,
    observations: snapshot.macro,
    quotes: snapshot.quotes,
    news: (snapshot.news || []).slice(0, 12).map((n) => ({
      title: n.title,
      source: n.source,
      url: n.url,
    })),
    missing: snapshot.missing,
    calendar: snapshot.calendar || [],
    quotesAt: snapshot.quotesAt || snapshot.generatedAt,
    providers: snapshot.providers,
  };
  return (
    "Tu écris le Morning Report TORINVEST pour un ÉLÈVE de La Forge, pas pour un trader MT5.\n" +
    "Français simple, phrases courtes, comme un professeur qui explique le contexte du jour.\n" +
    "Ignore le jargon d'exécution du Worker : pas de CHOCH, FVG, OB, sweep, WATCHLIST, Smart Money, score de confiance, taille de position, BUY ou SELL.\n" +
    "Si un terme technique est indispensable (CPI, SOFR, TGA, rendement réel), explique-le en une demi-phrase.\n" +
    "Utilise UNIQUEMENT les faits JSON ci-dessous. Tu peux t'aider du contexte Worker seulement s'il confirme ces faits.\n" +
    "Interdiction d'inventer un prix, une news, une statistique ou une citation.\n" +
    "Si une donnée manque, écris « Donnée indisponible » et dis pourquoi en langage simple.\n" +
    "Pour le CPI et le PCE, donne le glissement sur un an seulement s'il est dans les faits de secours. N'invente pas ce pourcentage.\n" +
    "Cite les rendez-vous du calendrier seulement s'ils figurent dans les faits. N'invente aucune heure.\n" +
    "Le rapport doit être utilisable en deux minutes. Pas de liste des sources techniques, pas de jargon de collecte.\n" +
    "N'écris pas « Sources qui ont répondu », ni worker, fred, nyfed.\n" +
    "Pour l'inflation, donne uniquement le pourcentage sur un an s'il est dans les faits de secours. N'affiche pas l'indice brut CPI ou PCE.\n" +
    "Les news : une ligne en français par titre, en gardant le sens du titre. N'invente pas le contenu de l'article.\n" +
    "Une seule précaution en fin de rapport : aucun ordre de marché. Ne répète pas cette précaution dans chaque rubrique.\n" +
    "Termine chaque rubrique, ne coupe pas le rapport au milieu.\n" +
    "Aucun ordre de marché, aucune promesse de rentabilité.\n" +
    "Structure obligatoire, titres markdown ## :\n" +
    "## En 5 lignes\n## Ce qui a bougé\n## Macro\n## Taux, dollar, or\n## News\n## À faire aujourd’hui\n\n" +
    "Dans « En 5 lignes », écris exactement cinq lignes numérotées : séance, plus fort mouvement, or avec euro-dollar et taux à 10 ans, inflation sur un an, rendez-vous du jour.\n" +
    "Dans « À faire aujourd’hui », donne une seule consigne d'observation pour la séance, à partir des chiffres collectés.\n\n" +
    "FAITS DESK:\n" +
    JSON.stringify(facts).slice(0, 20000) +
    "\n\nFAITS DE SECOURS:\n" +
    String((deterministic && deterministic.markdown) || "").slice(0, 6000)
  );
}

async function callWorkerResearch(prompt, secret, effort) {
  const url = workerBase() + "/ai/research";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: "Bearer " + secret,
    },
    body: JSON.stringify({
      prompt,
      symbol: "XAUUSD",
      mode: "normal",
      temperature: 0.2,
      max_tokens: 8000,
      reasoning_effort: effort,
    }),
    signal: AbortSignal.timeout(120000),
  });
  const raw = await res.text();
  let json = null;
  try {
    json = JSON.parse(raw);
  } catch (_) {
    json = null;
  }
  const text = extractResearchText(json || raw);
  return { res, raw, json, text };
}

function workerFailure(res, raw, json) {
  const apiError =
    json && typeof json.error === "string" && json.error.trim()
      ? json.error.trim()
      : json && typeof json.message === "string" && json.message.trim()
        ? json.message.trim()
        : "";
  return {
    ok: false,
    error: "worker_ai_http_" + res.status,
    detail: apiError || describeAiPayload(raw, json),
  };
}

async function synthesizeWithAi(snapshot, deterministic) {
  const status = aiStatus();
  if (!status.available) {
    return { ok: false, skipped: true, reason: status.reason };
  }
  const secret = workerAiSecret();
  const prompt = buildResearchPrompt(snapshot, deterministic);
  try {
    let attempt = await callWorkerResearch(prompt, secret, "low");
    // Large 4 raisonne toujours. Si le premier essai n'a laissé que le
    // raisonnement, on redemande une fois avec le même effort bas.
    if (attempt.res.ok && !attempt.text) {
      attempt = await callWorkerResearch(prompt, secret, "low");
    }
    if (!attempt.res.ok || !attempt.text) {
      return workerFailure(attempt.res, attempt.raw, attempt.json);
    }
    const suspicious = inventedNumberGuard(attempt.text, snapshot);
    // Le Worker injecte aussi son propre contexte marché : des chiffres
    // légitimes peuvent être absents du snapshot Desk. On conserve le texte
    // et on marque la revue humaine au lieu de jeter tout le rapport IA.
    return {
      ok: true,
      text: attempt.text,
      provider: "worker-mistral",
      model: (attempt.json && attempt.json.model) || status.model,
      suspicious,
      needsReview: suspicious.length > 0,
    };
  } catch (e) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

module.exports = {
  aiStatus,
  synthesizeWithAi,
  inventedNumberGuard,
  workerAiSecret,
  workerBase,
  extractResearchText,
  secretFromExistingFiles,
};
