/**
 * IA Desk V1 — un seul modèle optionnel.
 * N'invente rien : si pas de clé, le rapport déterministe est utilisé.
 *
 * Env possibles (aucune n'est obligatoire) :
 *   OPENAI_API_KEY
 *   FORGE_DESK_AI_KEY + FORGE_DESK_AI_URL
 */
"use strict";

function aiStatus() {
  const openai = String(process.env.OPENAI_API_KEY || "").trim();
  const customKey = String(process.env.FORGE_DESK_AI_KEY || "").trim();
  const customUrl = String(process.env.FORGE_DESK_AI_URL || "").trim();
  if (openai) return { available: true, provider: "openai", model: process.env.FORGE_DESK_AI_MODEL || "gpt-4o-mini" };
  if (customKey && customUrl) return { available: true, provider: "custom", model: process.env.FORGE_DESK_AI_MODEL || "default" };
  return {
    available: false,
    provider: null,
    reason:
      "Aucune clé IA Desk configurée. Workers AI Cloudflare non branché (source Worker absente du dépôt). Rapport déterministe.",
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

async function synthesizeWithAi(snapshot, deterministic) {
  const status = aiStatus();
  if (!status.available) {
    return { ok: false, skipped: true, reason: status.reason };
  }
  const facts = {
    generatedAt: snapshot.generatedAt,
    observations: snapshot.macro,
    quotes: snapshot.quotes,
    news: (snapshot.news || []).slice(0, 12).map((n) => ({ title: n.title, source: n.source, url: n.url })),
    missing: snapshot.missing,
  };
  const prompt =
    "Tu es l'analyste Desk TORINVEST. Tu synthétises UNIQUEMENT les faits JSON fournis. " +
    "Interdiction d'inventer un prix, une news, une statistique ou une citation. " +
    "Si une donnée manque, écris 'Donnée indisponible'. " +
    "Distingue fait / interprétation / hypothèse / contradiction / manquant. " +
    "Pas de recommandation d'achat/vente.\n\nFAITS:\n" +
    JSON.stringify(facts).slice(0, 24000) +
    "\n\nRAPPORT DETERMINISTE:\n" +
    String(deterministic.markdown || "").slice(0, 8000);

  try {
    let url = "https://api.openai.com/v1/chat/completions";
    let key = String(process.env.OPENAI_API_KEY || "").trim();
    let model = process.env.FORGE_DESK_AI_MODEL || "gpt-4o-mini";
    if (status.provider === "custom") {
      url = String(process.env.FORGE_DESK_AI_URL).trim();
      key = String(process.env.FORGE_DESK_AI_KEY).trim();
    }
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: "Analyste factuel TORINVEST. Zéro invention." },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });
    const json = await res.json().catch(() => ({}));
    const text =
      json &&
      json.choices &&
      json.choices[0] &&
      json.choices[0].message &&
      json.choices[0].message.content;
    if (!res.ok || !text) {
      return { ok: false, error: "ai_http_" + res.status, detail: json.error || null };
    }
    const suspicious = inventedNumberGuard(text, snapshot);
    if (suspicious.length >= 4) {
      return { ok: false, error: "ai_invented_numbers", suspicious };
    }
    return { ok: true, text, provider: status.provider, model, suspicious };
  } catch (e) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

module.exports = { aiStatus, synthesizeWithAi, inventedNumberGuard };
