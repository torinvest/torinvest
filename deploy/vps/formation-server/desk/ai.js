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
 * /ai/decision n'est PAS appelé : c'est le moteur de signaux MT5.
 */
"use strict";

function workerBase() {
  return String(
    process.env.FORGE_WORKER_URL ||
      process.env.WORKER_URL ||
      "https://morning-hall-d8f6.onzerimes.workers.dev"
  )
    .trim()
    .replace(/\/$/, "");
}

function workerAiSecret() {
  return String(
    process.env.FORGE_WORKER_AI_SECRET ||
      process.env.AI_CHAT_SECRET ||
      process.env.AI_DECISION_SECRET ||
      ""
  ).trim();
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
      "Secret Worker IA absent côté VPS (FORGE_WORKER_AI_SECRET = AI_CHAT_SECRET du Worker). Rapport déterministe.",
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

function extractResearchText(payload) {
  if (!payload || typeof payload !== "object") return "";
  if (typeof payload.content === "string" && payload.content.trim()) return payload.content;
  const choice =
    payload.choices &&
    payload.choices[0] &&
    payload.choices[0].message &&
    payload.choices[0].message.content;
  if (typeof choice === "string") return choice;
  if (typeof payload.reply === "string") return payload.reply;
  if (typeof payload.text === "string") return payload.text;
  return "";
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
    providers: snapshot.providers,
  };
  return (
    "Tu rédiges le Morning Intelligence Report TORINVEST DESK.\n" +
    "Utilise UNIQUEMENT les faits JSON ci-dessous et le contexte marché/news déjà fourni par le Worker.\n" +
    "Interdiction d'inventer un prix, une news, une statistique ou une citation.\n" +
    "Si une donnée manque, écris « Donnée indisponible ».\n" +
    "Distingue toujours : fait observé / interprétation / hypothèse / contradiction / manquant.\n" +
    "Aucune recommandation d'achat ou de vente, aucune promesse de rentabilité.\n" +
    "Structure en 18 rubriques : synthèse, 24h, Asie, macro, banques centrales, liquidité, taux, FX, or, indices, énergie, crypto, géopolitique, catalyseurs, hypothèses/invalidation, risques, changements vs rapport précédent, sources et limites.\n\n" +
    "FAITS DESK:\n" +
    JSON.stringify(facts).slice(0, 20000) +
    "\n\nRAPPORT DETERMINISTE DE SECOURS:\n" +
    String((deterministic && deterministic.markdown) || "").slice(0, 8000)
  );
}

async function synthesizeWithAi(snapshot, deterministic) {
  const status = aiStatus();
  if (!status.available) {
    return { ok: false, skipped: true, reason: status.reason };
  }
  const secret = workerAiSecret();
  const url = workerBase() + "/ai/research";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: "Bearer " + secret,
      },
      body: JSON.stringify({
        prompt: buildResearchPrompt(snapshot, deterministic),
        symbol: "XAUUSD",
        mode: "normal",
        temperature: 0.2,
        max_tokens: 2500,
      }),
      signal: AbortSignal.timeout(55000),
    });
    const json = await res.json().catch(() => ({}));
    const text = extractResearchText(json);
    if (!res.ok || !text) {
      return {
        ok: false,
        error: "worker_ai_http_" + res.status,
        detail: json.error || json.message || null,
      };
    }
    const suspicious = inventedNumberGuard(text, snapshot);
    if (suspicious.length >= 4) {
      return { ok: false, error: "ai_invented_numbers", suspicious };
    }
    return {
      ok: true,
      text,
      provider: "worker-mistral",
      model: json.model || status.model,
      suspicious,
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
};
