/**
 * Publication du rapport Desk sur Discord.
 * Le webhook reste hors du dépôt : variable d’environnement ou fichier local.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const DISCORD_LIMIT = 1900;
const DISCORD_HARD_LIMIT = 2000;

function webhookCandidates(dataDir) {
  const extra = String(process.env.FORGE_DESK_DISCORD_WEBHOOK_FILE || "").trim();
  const home = process.env.HOME || "/home/ubuntu";
  return [
    extra,
    dataDir ? path.join(dataDir, "desk", "discord-webhook.secret") : "",
    path.join(home, "torinvest-formation", "data", "desk", "discord-webhook.secret"),
  ].filter(Boolean);
}

function readWebhook(dataDir) {
  const fromEnv = String(process.env.FORGE_DESK_DISCORD_WEBHOOK || "").trim();
  if (fromEnv) return fromEnv;
  for (const file of webhookCandidates(dataDir)) {
    try {
      const value = fs.readFileSync(file, "utf8").trim();
      if (value) return value;
    } catch (_) {}
  }
  return "";
}

function webhookConfigured(dataDir) {
  return !!readWebhook(dataDir);
}

function validWebhook(url) {
  return /^https:\/\/(?:discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/i.test(String(url || ""));
}

function studentMarkdown(md) {
  const text = String(md || "");
  const cut = text.search(/(?:^|\n)## Annexe déterministe/);
  return (cut >= 0 ? text.slice(0, cut) : text).trim();
}

function splitDiscordText(text, limit) {
  const max = limit || DISCORD_LIMIT;
  const source = String(text || "").trim();
  if (!source) return [];
  const chunks = [];
  let rest = source;
  while (rest.length > max) {
    let cut = rest.lastIndexOf("\n\n", max);
    if (cut < max * 0.4) cut = rest.lastIndexOf("\n", max);
    if (cut < max * 0.4) cut = max;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

function reportHeader(dateKey) {
  return (
    "**Rapport Desk — " +
    String(dateKey || "") +
    "**\nLecture pédagogique. Aucun ordre d’achat ou de vente.\n" +
    "https://app.torinvest-trading.com/desk.html"
  );
}

function reportMessages(report) {
  const body = studentMarkdown(report && report.markdown);
  const header = reportHeader(report && report.dateKey);
  const firstPrefix = header + " (99/99)\n\n";
  const nextPrefix = "**Rapport Desk — suite (99/99)**\n\n";
  const reserve = Math.max(firstPrefix.length, nextPrefix.length);
  const parts = splitDiscordText(body, Math.max(400, DISCORD_LIMIT - reserve));
  if (!parts.length) return [header + "\n\nDonnée indisponible — rapport vide."];
  const messages = parts.map((part, index) => {
    const label = parts.length > 1 ? " (" + (index + 1) + "/" + parts.length + ")" : "";
    if (index === 0) return header + label + "\n\n" + part;
    return "**Rapport Desk — suite" + label + "**\n\n" + part;
  });
  if (messages.some((message) => message.length > DISCORD_HARD_LIMIT)) {
    throw new Error("discord_message_trop_long");
  }
  return messages;
}

function postedPath(dataDir) {
  return path.join(dataDir, "desk", "discord-posted.json");
}

function loadPosted(dataDir) {
  try {
    return JSON.parse(fs.readFileSync(postedPath(dataDir), "utf8"));
  } catch (_) {
    return {};
  }
}

function savePosted(dataDir, payload) {
  const file = postedPath(dataDir);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(payload, null, 2));
}

async function postWebhook(url, content) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 429) {
    const retry = Number(res.headers.get("retry-after") || 1);
    await new Promise((resolve) => setTimeout(resolve, Math.min(10, Math.max(1, retry)) * 1000));
    return postWebhook(url, content);
  }
  if (res.status === 204 || (res.status >= 200 && res.status < 300)) return;
  let detail = "";
  try {
    detail = String(await res.text())
      .replace(/https:\/\/\S+/gi, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180);
  } catch (_) {}
  throw new Error("discord_http_" + res.status + (detail ? " " + detail : ""));
}

async function publishReportToDiscord(options) {
  const dataDir = options.dataDir;
  const report = options.report;
  if (!report || report.status !== "published" || !report.dateKey) {
    return { ok: false, skipped: true, reason: "rapport_non_publie" };
  }
  const posted = loadPosted(dataDir);
  if (posted.dateKey === report.dateKey && posted.ok) {
    return { ok: true, skipped: true, reason: "deja_publie" };
  }
  const url = String(options.webhook || readWebhook(dataDir) || "").trim();
  if (!url) return { ok: false, skipped: true, reason: "webhook_absent" };
  if (!validWebhook(url) && !options.allowTestWebhook) {
    return { ok: false, skipped: true, reason: "webhook_invalide" };
  }
  const messages = reportMessages(report);
  for (const message of messages) {
    await postWebhook(url, message);
    await new Promise((resolve) => setTimeout(resolve, 700));
  }
  savePosted(dataDir, {
    dateKey: report.dateKey,
    ok: true,
    parts: messages.length,
    postedAt: new Date().toISOString(),
  });
  return { ok: true, parts: messages.length };
}

module.exports = {
  readWebhook,
  webhookConfigured,
  validWebhook,
  studentMarkdown,
  splitDiscordText,
  reportMessages,
  publishReportToDiscord,
};
