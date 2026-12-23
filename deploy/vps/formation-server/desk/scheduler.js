/**
 * Planificateur Desk — Europe/Paris.
 * Collecte dès 5h, rapport unique à partir de 7h.
 * Cloudflare Cron non utilisé : pas de source Worker Desk dans le dépôt.
 * Le process PM2 la-forge porte déjà weekly-digest / reminders.
 */
"use strict";

const { parisParts } = require("./sessions");
const { runCollect, refreshQuotes } = require("./collect");
const { generateReport } = require("./report");
const { publishReportToDiscord } = require("./discord");

let _timer = null;
let _startedFor = null;
let _busy = false;

async function tickDesk(options) {
  const store = options.store;
  const dataDir = options.dataDir;
  const now = options.now || new Date();
  const paris = parisParts(now);
  const cfg = store.loadConfig();
  const collectHour = Number(cfg.collectHourParis || 5);
  const reportHour = Number(cfg.reportHourParis || 7);
  const job = store.loadJob();
  job.runs = job.runs || {};
  const day = job.runs[paris.dateKey] || {};

  const result = { dateKey: paris.dateKey, collected: false, reported: false, skipped: null };

  if (_busy) return { ...result, skipped: "busy" };
  _busy = true;
  try {
    if (paris.hour >= collectHour && !day.collectedAt) {
      try {
        await runCollect({ dataDir, store });
        day.collectedAt = new Date().toISOString();
        day.collectOk = true;
        result.collected = true;
      } catch (e) {
        day.collectOk = false;
        day.collectError = String(e && e.message ? e.message : e);
        day.collectAttempts = (day.collectAttempts || 0) + 1;
        store.pushError({ kind: "collect", message: day.collectError });
        if (day.collectAttempts < 3) {
          day.collectedAt = null;
        }
      }
    }

    if (day.collectedAt && !paris.weekend && paris.hour < 22) {
      const snapshot = store.loadSnapshot();
      const stamp = snapshot && (snapshot.quotesAt || snapshot.generatedAt);
      const age = stamp ? Date.now() - Date.parse(stamp) : Infinity;
      if (age > 8 * 60 * 1000) {
        try {
          await refreshQuotes({ dataDir, store });
          day.quotesAt = new Date().toISOString();
          result.quotes = true;
        } catch (e) {
          store.pushError({ kind: "quotes", message: String(e && e.message ? e.message : e) });
        }
      }
    }

    if (paris.hour >= reportHour && !day.reportedAt) {
      try {
        if (!store.loadSnapshot()) {
          await runCollect({ dataDir, store });
          day.collectedAt = day.collectedAt || new Date().toISOString();
        }
        const report = await generateReport({ store, dateKey: paris.dateKey, now });
        day.reportedAt = report.generatedAt;
        day.reportMode = report.mode;
        result.reported = true;
      } catch (e) {
        day.reportError = String(e && e.message ? e.message : e);
        day.reportAttempts = (day.reportAttempts || 0) + 1;
        store.pushError({ kind: "report", message: day.reportError });
      }
    }

    const published = store.loadReport(paris.dateKey);
    if (published && published.status === "published" && !day.discordPostedAt) {
      try {
        const discord = await publishReportToDiscord({ dataDir, report: published });
        if (discord.ok && !discord.skipped) {
          day.discordPostedAt = new Date().toISOString();
          day.discordParts = discord.parts;
          result.discord = true;
        } else if (discord.skipped && discord.reason === "deja_publie") {
          day.discordPostedAt = new Date().toISOString();
        } else if (!discord.skipped) {
          store.pushError({ kind: "discord", message: discord.reason || "discord_failed" });
        }
      } catch (e) {
        store.pushError({ kind: "discord", message: String(e && e.message ? e.message : e) });
      }
    }

    job.runs[paris.dateKey] = day;
    job.updatedAt = new Date().toISOString();
    store.saveJob(job);
    return result;
  } finally {
    _busy = false;
  }
}

function startDeskScheduler(options) {
  if (String(process.env.FORGE_DESK || "1").trim() === "0") {
    console.log("[desk] désactivé (FORGE_DESK=0)");
    return { started: false };
  }
  const dataDir = options.dataDir;
  const store = options.store;
  const key = String(dataDir);
  if (_timer && _startedFor === key) return { started: true, already: true };
  if (_timer) clearInterval(_timer);
  const intervalMs = Math.max(60000, Number(options.intervalMs) || 5 * 60000);
  const run = () => {
    tickDesk({ dataDir, store }).catch((err) => {
      console.warn("[desk] tick", err && err.message ? err.message : err);
    });
  };
  setTimeout(run, 25000);
  _timer = setInterval(run, intervalMs);
  if (typeof _timer.unref === "function") _timer.unref();
  _startedFor = key;
  console.log("[desk] scheduler démarré (Europe/Paris, collect 5h, rapport 7h)");
  return { started: true, intervalMs };
}

module.exports = { tickDesk, startDeskScheduler };
