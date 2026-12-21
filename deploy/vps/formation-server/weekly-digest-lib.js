/**
 * Bilan hebdomadaire La Forge — mails Brevo personnalisés (dimanche).
 *
 * Env :
 *   FORGE_WEEKLY_DIGEST=0
 *   FORGE_COACHING_TZ=Europe/Paris
 *   FORGE_WEEKLY_DIGEST_URL=https://radar…/api/weekly-digest.php
 *   FORGE_WEEKLY_DIGEST_HOUR=9   (heure locale Paris)
 *   FORGE_FORMATION_PROVISION_SECRET=…
 *   FORGE_SKIP_COACHING_BREVO=1
 */
"use strict";

const fs = require("fs");
const path = require("path");
const coaching = require("./coaching-reminders-lib");
const rules = require("./forge-progress-rules");
const unlock = require("./forge-unlock-server");
const usersLib = require("./formation-users-lib");

const CRYPTO_IDS = [
  "c01-intro-crypto",
  "c02-bitcoin",
  "c03-ethereum",
  "c04-tokens",
  "c05-cex-dex",
  "c06-stablecoins",
  "c07-onchain",
  "c08-cycles",
  "c09-wallets",
  "c10-securite",
  "c11-defi",
  "c12-nft-rw",
  "c13-metriques",
  "c14-correlations",
  "c15-volatilite",
  "c16-price-action",
  "c17-regulation",
  "c18-narratifs",
  "c19-portfolio",
  "c20-psycho",
  "c21-infra",
  "c22-macro",
  "c23-journal",
  "c24-capstone",
];
const BATCH = 3;

function isoWeekKey(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZone || "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => {
    const p = parts.find((x) => x.type === type);
    return p ? p.value : "";
  };
  const y = Number(get("year"));
  const m = Number(get("month"));
  const d = Number(get("day"));
  const weekday = get("weekday");
  const hour = Number(get("hour"));
  const utc = new Date(Date.UTC(y, m - 1, d));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  const weekKey = utc.getUTCFullYear() + "-W" + String(weekNo).padStart(2, "0");
  return {
    weekKey,
    weekday,
    hour,
    dateKey: y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0"),
  };
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (_) {
    return fallback;
  }
}

function writeJson(file, payload) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(payload, null, 2));
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function safeEmailFile(email) {
  return String(email || "guest").replace(/[^a-z0-9@._-]/gi, "_");
}

function labelModule(id) {
  const raw = String(id || "");
  if (/^f\d+/i.test(raw)) return raw.toUpperCase();
  if (/^mac\d+/i.test(raw)) return raw.toUpperCase();
  if (/^c\d+/i.test(raw)) {
    const num = raw.match(/^c(\d+)/i);
    return num ? "C" + num[1] : raw;
  }
  return raw;
}

function isDone(p) {
  return rules.computeModuleCompleted(p);
}

function trackStats(ids, modules) {
  let done = 0;
  let inProgressId = "";
  let inProgressMeta = "";
  let nextId = "";
  for (const id of ids) {
    const p = modules[id];
    if (isDone(p)) {
      done += 1;
      continue;
    }
    if (!nextId) nextId = id;
    const stepsDone = Number(p && p.stepsDone) || 0;
    const quizScore = Number(p && p.quizScore) || 0;
    if ((stepsDone > 0 || quizScore > 0) && !inProgressId) {
      inProgressId = id;
      const totalSteps = Number(p && p.totalSteps) || 12;
      inProgressMeta =
        labelModule(id) +
        " (" +
        stepsDone +
        "/" +
        totalSteps +
        " étapes" +
        (Number(p && p.quizTotal) > 0
          ? " · quiz " + quizScore + "/" + (Number(p.quizTotal) || 0)
          : "") +
        ")";
    }
  }
  return {
    done,
    total: ids.length,
    nextId,
    nextLabel: nextId ? labelModule(nextId) : "",
    inProgressId,
    inProgressMeta,
  };
}

function cryptoMaxUnlocked(modules) {
  if (!CRYPTO_IDS.length) return -1;
  let maxIdx = Math.min(BATCH - 1, CRYPTO_IDS.length - 1);
  let batchStart = 0;
  while (batchStart + BATCH <= CRYPTO_IDS.length) {
    const batch = CRYPTO_IDS.slice(batchStart, batchStart + BATCH);
    const allDone = batch.every((id) => isDone(modules[id]));
    if (!allDone) break;
    batchStart += BATCH;
    maxIdx = Math.min(batchStart + BATCH - 1, CRYPTO_IDS.length - 1);
  }
  return maxIdx;
}

function readModulesForEmail(dataDir, email) {
  const file = path.join(dataDir, "progress", safeEmailFile(email) + ".json");
  const raw = readJson(file, null);
  if (!raw) return {};
  const modules = raw.modules || raw;
  const out = {};
  if (!modules || typeof modules !== "object") return out;
  for (const id of Object.keys(modules)) {
    const clean = rules.sanitizeModuleProgress(modules[id]);
    if (clean) out[id] = clean;
  }
  return out;
}

function journalStats(dataDir, email, nowMs) {
  const file = path.join(dataDir, "journal-trades", safeEmailFile(email), "trades.json");
  const raw = readJson(file, null);
  const trades = raw && Array.isArray(raw.trades) ? raw.trades : Array.isArray(raw) ? raw : [];
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  let week = 0;
  for (const t of trades) {
    if (!t || typeof t !== "object") continue;
    const stamp = String(t.updatedAt || t.createdAt || t.openedAt || "");
    const ms = Date.parse(stamp);
    if (Number.isFinite(ms) && nowMs - ms <= weekMs) week += 1;
  }
  return { total: trades.length, week };
}

function nextCoachingForEmail(dataDir, email, timeZone, nowMs) {
  const storePath = path.join(dataDir, "coaching-lives", "sessions.json");
  const store = readJson(storePath, { sessions: [] });
  const sessions = Array.isArray(store.sessions) ? store.sessions : [];
  const norm = normalizeEmail(email);
  let best = null;
  let bestMs = Infinity;
  for (const s of sessions) {
    if (!s) continue;
    const status = String(s.status || "");
    if (status !== "confirmed" && status !== "scheduled") continue;
    const who = normalizeEmail(s.studentEmail || s.confirmedBy || "");
    if (!who || who !== norm) continue;
    const startMs = coaching.zonedWallTimeToUtcMs(s.date, s.start, timeZone);
    if (!Number.isFinite(startMs) || startMs < nowMs) continue;
    if (startMs < bestMs) {
      bestMs = startMs;
      best = s;
    }
  }
  if (!best) return "";
  return (
    (best.label || "Coaching 1:1") +
    " — " +
    best.date +
    " · " +
    best.start +
    (best.end ? "–" + best.end : "")
  );
}

function nextCollectiveBlurb(dataDir, timeZone, nowMs) {
  const storePath = path.join(dataDir, "collective-lives", "sessions.json");
  const store = readJson(storePath, { sessions: [] });
  const sessions = Array.isArray(store.sessions) ? store.sessions : [];
  let best = null;
  let bestMs = Infinity;
  for (const s of sessions) {
    if (!s || s.status !== "scheduled") continue;
    const startMs = coaching.zonedWallTimeToUtcMs(s.date, s.start, timeZone);
    if (!Number.isFinite(startMs) || startMs < nowMs) continue;
    if (startMs < bestMs) {
      bestMs = startMs;
      best = s;
    }
  }
  if (!best) return "";
  return (
    (best.label || "Live collectif") +
    " — " +
    best.date +
    " · " +
    best.start +
    (best.end ? "–" + best.end : "")
  );
}

function collectRecipientEmails(dataDir) {
  const set = new Set();
  try {
    const store = usersLib.readStore(dataDir);
    for (const u of store.users || []) {
      const e = normalizeEmail(u && u.email);
      if (e && e.includes("@")) set.add(e);
    }
  } catch (_) {}
  try {
    const dir = path.join(dataDir, "progress");
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".json")) continue;
      const slug = f.slice(0, -5);
      if (slug.includes("@")) set.add(normalizeEmail(slug));
    }
  } catch (_) {}
  try {
    const store = readJson(path.join(dataDir, "coaching-lives", "sessions.json"), { sessions: [] });
    for (const s of store.sessions || []) {
      const e = normalizeEmail(s && (s.studentEmail || s.confirmedBy));
      if (e && e.includes("@")) set.add(e);
    }
  } catch (_) {}
  return Array.from(set).sort();
}

function firstNameFor(dataDir, email) {
  try {
    const store = usersLib.readStore(dataDir);
    const u = usersLib.findUser(store, email);
    if (!u) return "";
    return String(u.firstName || u.first_name || u.prenom || "").trim();
  } catch (_) {
    return "";
  }
}

function buildActions(report) {
  const actions = [];
  if (report.formationInProgress) {
    actions.push("Termine et valide " + report.formationInProgress + ".");
  } else if (report.formationNext) {
    actions.push(
      "Enchaîne sur " +
        report.formationNext +
        " (" +
        report.formationDone +
        "/" +
        report.formationTotal +
        " modules Formation validés)."
    );
  }
  if (report.cryptoNext) {
    actions.push(
      "Avance Crypto : " +
        report.cryptoNext +
        " (" +
        report.cryptoDone +
        "/" +
        report.cryptoTotal +
        " validés)."
    );
  }
  if (report.journalWeek < 1) {
    actions.push("Journalise au moins 1 trade (ou une revue) cette semaine.");
  } else {
    actions.push(
      "Tu as " +
        report.journalWeek +
        " entrée(s) journal sur 7 jours — continue le rythme."
    );
  }
  if (report.nextCoaching) {
    actions.push("Prépare ton coaching : " + report.nextCoaching + ".");
  }
  if (report.nextLive) {
    actions.push("Prochain live collectif : " + report.nextLive + ".");
  }
  return actions.slice(0, 5);
}

function buildStudentReport(dataDir, email, timeZone, nowMs, nextLive) {
  const modules = readModulesForEmail(dataDir, email);
  const formationIds = unlock.moduleOrder.map((m) => m.id);
  const formation = trackStats(formationIds, modules);
  const crypto = trackStats(CRYPTO_IDS, modules);
  // Ne propose comme "next" crypto que si le module est dans le lot ouvert
  const cryptoMax = cryptoMaxUnlocked(modules);
  let cryptoNext = "";
  if (crypto.nextId) {
    const idx = CRYPTO_IDS.indexOf(crypto.nextId);
    if (idx >= 0 && idx <= cryptoMax) cryptoNext = crypto.nextLabel || labelModule(crypto.nextId);
    else if (cryptoMax >= 0 && cryptoMax < CRYPTO_IDS.length - 1) {
      // lot bloqué : pointer le premier du lot courant non validé
      const batchStart = Math.floor(cryptoMax / BATCH) * BATCH;
      for (let i = batchStart; i <= cryptoMax; i++) {
        if (!isDone(modules[CRYPTO_IDS[i]])) {
          cryptoNext = labelModule(CRYPTO_IDS[i]);
          break;
        }
      }
    }
  }
  const journal = journalStats(dataDir, email, nowMs);
  const nextCoaching = nextCoachingForEmail(dataDir, email, timeZone, nowMs);
  const report = {
    email: normalizeEmail(email),
    firstName: firstNameFor(dataDir, email),
    formationDone: formation.done,
    formationTotal: formation.total,
    formationNext: formation.nextLabel,
    formationInProgress: formation.inProgressMeta,
    cryptoDone: crypto.done,
    cryptoTotal: crypto.total,
    cryptoNext,
    journalWeek: journal.week,
    journalTotal: journal.total,
    nextCoaching,
    nextLive: nextLive || "",
  };
  report.actions = buildActions(report);
  return report;
}

function progressSnapshot(dataDir) {
  const emails = collectRecipientEmails(dataDir);
  let modulesCompletedSum = 0;
  let withProgress = 0;
  for (const email of emails) {
    const modules = readModulesForEmail(dataDir, email);
    const keys = Object.keys(modules);
    if (!keys.length) continue;
    withProgress += 1;
    for (const id of keys) {
      if (isDone(modules[id])) modulesCompletedSum += 1;
    }
  }
  return {
    studentsWithProgress: withProgress,
    modulesCompletedSum,
    recipientCount: emails.length,
  };
}

function buildDigestPayload(dataDir, timeZone, nowMs, meta) {
  const nextLive = nextCollectiveBlurb(dataDir, timeZone, nowMs);
  const emails = collectRecipientEmails(dataDir);
  const recipients = emails.map((email) =>
    buildStudentReport(dataDir, email, timeZone, nowMs, nextLive)
  );
  const progress = progressSnapshot(dataDir);
  return {
    weekKey: meta.weekKey,
    dateKey: meta.dateKey,
    nextLive,
    progress,
    recipients,
    mode: "personal",
    dashboardUrl: "https://app.torinvest-trading.com/dashboard.html",
    cryptoUrl: "https://app.torinvest-trading.com/crypto/index.html",
    journalUrl: "https://app.torinvest-trading.com/journal.html",
    calendarUrl: "https://app.torinvest-trading.com/calendar.html",
    courseUrl: "https://app.torinvest-trading.com/course/index.html",
  };
}

async function sendWeeklyDigest(payload) {
  if (String(process.env.FORGE_SKIP_COACHING_BREVO || "").trim() === "1") {
    return { ok: true, skipped: true, reason: "FORGE_SKIP_COACHING_BREVO" };
  }
  const notifyUrl =
    process.env.FORGE_WEEKLY_DIGEST_URL ||
    "https://radar.torinvest-trading.com/api/weekly-digest.php";
  const secret = String(
    process.env.FORGE_FORMATION_PROVISION_SECRET ||
      process.env.FORMATION_PROVISION_SECRET ||
      ""
  ).trim();
  if (!secret) {
    return { ok: false, error: "FORGE_FORMATION_PROVISION_SECRET manquant" };
  }
  try {
    const res = await fetch(notifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Formation-Provision-Key": secret,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(120000),
    });
    const json = await res.json().catch(() => ({}));
    return {
      ok: res.ok && json && json.ok === true,
      status: res.status,
      ...(json && typeof json === "object" ? json : {}),
    };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

async function tickWeeklyDigest(options) {
  const dataDir = options.dataDir;
  const timeZone = options.timeZone || process.env.FORGE_COACHING_TZ || "Europe/Paris";
  const now = options.nowMs != null ? Number(options.nowMs) : Date.now();
  const sendFn = options.sendFn || sendWeeklyDigest;
  const targetHour = Number(process.env.FORGE_WEEKLY_DIGEST_HOUR || 9);
  const force = !!options.force;

  const meta = isoWeekKey(new Date(now), timeZone);
  if (!force) {
    if (meta.weekday !== "Sun") {
      return { ok: true, skipped: true, reason: "not_sunday", meta };
    }
    if (meta.hour < targetHour) {
      return { ok: true, skipped: true, reason: "before_hour", meta };
    }
  }

  const jobPath = path.join(dataDir, "email-jobs", "weekly-digest.json");
  const job = readJson(jobPath, { sent: {} });
  if (!force && job.sent && job.sent[meta.weekKey]) {
    return { ok: true, skipped: true, reason: "already_sent", weekKey: meta.weekKey };
  }

  const payload = buildDigestPayload(dataDir, timeZone, now, meta);
  const sent = await sendFn(payload);
  if (sent && sent.ok) {
    job.sent = job.sent || {};
    job.sent[meta.weekKey] = new Date(now).toISOString();
    job.updated = new Date().toISOString();
    writeJson(jobPath, job);
  } else {
    console.warn("[weekly-digest] envoi échoué", sent && (sent.error || sent.status));
  }
  return {
    ok: !!(sent && sent.ok),
    weekKey: meta.weekKey,
    recipientCount: (payload.recipients || []).length,
    detail: sent,
  };
}

let _timer = null;
let _startedFor = null;

function startWeeklyDigest(options) {
  const disabled = String(process.env.FORGE_WEEKLY_DIGEST || "1").trim() === "0";
  if (disabled) {
    console.log("[weekly-digest] désactivé (FORGE_WEEKLY_DIGEST=0)");
    return { started: false, reason: "disabled" };
  }
  const dataDir = options && options.dataDir;
  if (!dataDir) throw new Error("startWeeklyDigest: dataDir requis");

  const key = path.resolve(dataDir);
  if (_timer && _startedFor === key) {
    return { started: true, already: true };
  }
  if (_timer) {
    clearInterval(_timer);
    _timer = null;
  }

  const intervalMs = Math.max(60000, Number(options.intervalMs) || 5 * 60000);
  const run = () => {
    tickWeeklyDigest({ dataDir }).catch((err) => {
      console.warn("[weekly-digest] tick error", err && err.message ? err.message : err);
    });
  };

  setTimeout(run, 20000);
  _timer = setInterval(run, intervalMs);
  if (typeof _timer.unref === "function") _timer.unref();
  _startedFor = key;
  console.log(
    "[weekly-digest] démarré (interval=" +
      intervalMs +
      "ms, tz=" +
      (process.env.FORGE_COACHING_TZ || "Europe/Paris") +
      ")"
  );
  return { started: true, intervalMs };
}

module.exports = {
  isoWeekKey,
  tickWeeklyDigest,
  startWeeklyDigest,
  sendWeeklyDigest,
  nextCollectiveBlurb,
  buildDigestPayload,
  buildStudentReport,
  collectRecipientEmails,
  progressSnapshot,
};
