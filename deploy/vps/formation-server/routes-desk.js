/**
 * TORINVEST DESK — Market Intelligence Center
 *
 *   const createDeskRouter = require("./server-patches/routes-desk");
 *   app.use(createDeskRouter({ dataDir, requireAuth }));
 */
"use strict";

const express = require("express");
const path = require("path");

let createDeskStore;
let runCollect;
let generateReport;
let startDeskScheduler;
let tickDesk;
let DEPARTMENTS;
let aiStatus;
let deskLoadError = null;
try {
  createDeskStore = require("./desk/store").createDeskStore;
  runCollect = require("./desk/collect").runCollect;
  generateReport = require("./desk/report").generateReport;
  startDeskScheduler = require("./desk/scheduler").startDeskScheduler;
  tickDesk = require("./desk/scheduler").tickDesk;
  DEPARTMENTS = require("./desk/config").DEPARTMENTS;
  aiStatus = require("./desk/ai").aiStatus;
} catch (e) {
  deskLoadError = e;
  console.error("[desk] load failed — router dégradé:", e && e.message ? e.message : e);
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function parseAdminEmails() {
  const raw = String(process.env.FORGE_ADMIN_EMAILS || process.env.ADMIN_EMAILS || "").trim();
  if (!raw) return [];
  return raw
    .split(/[,;\s]+/)
    .map(normalizeEmail)
    .filter(Boolean);
}

function sessionUser(req) {
  return req.session?.user || req.user || {};
}

function isAdmin(req) {
  const u = sessionUser(req);
  if (u.isAdmin === true || u.admin === true || u.role === "admin") return true;
  return parseAdminEmails().includes(normalizeEmail(u.email));
}

function isSubscribed(req) {
  const u = sessionUser(req);
  if (isAdmin(req)) return true;
  if (u.subscribed === true || u.subscribed === 1 || u.subscribed === "true") return true;
  const plan = String(u.plan || "").toLowerCase();
  return plan === "premium" || plan === "subscribed";
}

function createDeskRouter(options) {
  const opts = options || {};
  const requireAuth = opts.requireAuth;
  const router = express.Router();

  if (deskLoadError) {
    router.use("/api/desk", (req, res) => {
      res.status(503).json({ error: "desk_unavailable", message: String(deskLoadError.message || deskLoadError) });
    });
    return router;
  }
  if (typeof requireAuth !== "function") {
    router.use("/api/desk", (req, res) => {
      res.status(503).json({ error: "desk_misconfigured", message: "requireAuth middleware required" });
    });
    return router;
  }

  const dataDir = opts.dataDir || path.join(__dirname, "..", "data");
  const store = createDeskStore(dataDir);

  try {
    startDeskScheduler({ dataDir, store });
  } catch (err) {
    console.warn("[desk] scheduler non démarré:", err && err.message ? err.message : err);
  }

  function requirePremium(req, res, next) {
    if (!isSubscribed(req)) {
      return res.status(403).json({
        error: "premium_required",
        message: "TORINVEST DESK est réservé aux membres Premium La Forge.",
      });
    }
    return next();
  }

  function requireAdmin(req, res, next) {
    if (!isAdmin(req)) return res.status(403).json({ error: "admin_required" });
    return next();
  }

  router.get("/api/desk/health", requireAuth, requirePremium, (req, res) => {
    res.json({
      ok: true,
      module: "torinvest-desk",
      version: "1.0.0",
      ai: aiStatus(),
      fredKey: !!String(process.env.FRED_API_KEY || "").trim(),
    });
  });

  router.get("/api/desk/cockpit", requireAuth, requirePremium, (req, res) => {
    const snapshot = store.loadSnapshot();
    const reports = store.listReports();
    const today = reports.find((r) => r.status === "published") || null;
    res.json({
      ok: true,
      departments: DEPARTMENTS,
      snapshot,
      latestReport: today,
      reports: reports.slice(0, 14),
      ai: aiStatus(),
      news: store.loadNews(),
      philosophy:
        "Comprendre avant d'intervenir. Contexte avant technique. Processus avant résultat.",
    });
  });

  router.get("/api/desk/reports", requireAuth, requirePremium, (req, res) => {
    res.json({ ok: true, reports: store.listReports() });
  });

  router.get("/api/desk/reports/:date", requireAuth, requirePremium, (req, res) => {
    const date = String(req.params.date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "invalid_date" });
    }
    const report = store.loadReport(date);
    if (!report || report.status === "retracted") {
      return res.status(404).json({ error: "report_not_found" });
    }
    if (report.status !== "published" && !isAdmin(req)) {
      return res.status(404).json({ error: "report_not_found" });
    }
    res.json({ ok: true, report });
  });

  router.get("/api/desk/memory/:id", requireAuth, requirePremium, (req, res) => {
    const id = String(req.params.id || "");
    if (!/^[a-z0-9._-]{1,64}$/i.test(id)) return res.status(400).json({ error: "invalid_id" });
    const obs = store.loadObservation(id);
    if (!obs) return res.status(404).json({ error: "not_found" });
    res.json({ ok: true, observation: obs });
  });

  router.get("/api/desk/macro", requireAuth, requirePremium, async (req, res) => {
    try {
      const japan = require("./desk/japan-intel");
      const intel = await japan.getJapanIntel(dataDir, store.loadSnapshot() || {}, { refreshIfStale: true });
      res.json(intel);
    } catch (e) {
      res.status(502).json({
        ok: false,
        error: "macro_unavailable",
        message: String(e && e.message ? e.message : e),
      });
    }
  });

  router.get("/api/desk/scenarios", requireAuth, requirePremium, (req, res) => {
    const email = normalizeEmail(sessionUser(req).email);
    res.json({ ok: true, scenarios: store.loadScenarios(email) });
  });

  router.put("/api/desk/scenarios", requireAuth, requirePremium, (req, res) => {
    const email = normalizeEmail(sessionUser(req).email);
    if (!email) return res.status(401).json({ error: "unauthenticated" });
    const snapshot = store.loadSnapshot() || {};
    const previous = store.loadScenarios(email).items || [];
    const byId = {};
    previous.forEach((item) => {
      if (item && item.id) byId[item.id] = item;
    });
    const quoteOf = (symbol) => {
      const groups = snapshot.quotes || {};
      let found = null;
      Object.keys(groups).forEach((group) => {
        (groups[group] || []).forEach((quote) => {
          if (quote && quote.symbol === symbol && quote.ok) found = quote;
        });
      });
      return found && found.value != null ? found.value : null;
    };
    const macro = (snapshot.macro || []).find((row) => row && row.id === "us10y" && row.ok);
    const items = ((req.body && req.body.items) || []).map((item) => {
      const prev = item && item.id ? byId[item.id] : null;
      const baseline = prev && prev.baseline
        ? prev.baseline
        : {
            at: new Date().toISOString(),
            XAUUSD: quoteOf("XAUUSD"),
            EURUSD: quoteOf("EURUSD"),
            US10Y: macro && macro.value != null ? macro.value : quoteOf("US10Y"),
          };
      return Object.assign({}, item, { baseline });
    });
    const saved = store.saveScenarios(email, items);
    res.json({ ok: true, scenarios: saved });
  });

  router.get("/api/desk/plan", requireAuth, requirePremium, (req, res) => {
    const email = normalizeEmail(sessionUser(req).email);
    res.json({ ok: true, plan: store.loadPlan(email) });
  });

  router.put("/api/desk/plan", requireAuth, requirePremium, (req, res) => {
    const email = normalizeEmail(sessionUser(req).email);
    if (!email) return res.status(401).json({ error: "unauthenticated" });
    const saved = store.savePlan(email, req.body || {});
    res.json({ ok: true, plan: saved });
  });

  router.get("/api/desk/admin/status", requireAuth, requireAdmin, (req, res) => {
    const cfg = store.loadConfig();
    res.json({
      ok: true,
      config: cfg,
      snapshot: store.loadSnapshot(),
      errors: store.loadErrors(),
      usage: store.loadUsage(),
      jobs: store.loadJob(),
      reports: store.listReports(),
      ai: aiStatus(),
      keys: {
        fred: !!String(process.env.FRED_API_KEY || "").trim(),
        workerAi: !!require("./desk/ai").workerAiSecret(),
        eia: !!String(process.env.EIA_API_KEY || "").trim(),
      },
    });
  });

  router.post("/api/desk/admin/collect", requireAuth, requireAdmin, async (req, res) => {
    try {
      const snapshot = await runCollect({ dataDir, store });
      res.json({ ok: true, snapshot });
    } catch (e) {
      store.pushError({ kind: "admin-collect", message: e.message });
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  router.post("/api/desk/admin/report", requireAuth, requireAdmin, async (req, res) => {
    try {
      if (!store.loadSnapshot() || req.body?.collect === true) {
        await runCollect({ dataDir, store });
      }
      const report = await generateReport({
        store,
        force: true,
        publish: req.body?.publish !== false,
        useAi: req.body?.useAi !== false,
      });
      let discord = { skipped: true, reason: "non_demande" };
      try {
        discord = await require("./desk/discord").publishReportToDiscord({ dataDir, report });
      } catch (e) {
        discord = { ok: false, error: String(e && e.message ? e.message : e) };
        store.pushError({ kind: "discord", message: discord.error });
      }
      res.json({ ok: true, report, discord: { ok: !!discord.ok, skipped: !!discord.skipped, reason: discord.reason || null, parts: discord.parts || 0 } });
    } catch (e) {
      store.pushError({ kind: "admin-report", message: e.message });
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  router.post("/api/desk/admin/reports/:date/retract", requireAuth, requireAdmin, (req, res) => {
    const date = String(req.params.date || "");
    const report = store.loadReport(date);
    if (!report) return res.status(404).json({ error: "report_not_found" });
    report.status = "retracted";
    report.retractedAt = new Date().toISOString();
    report.retractReason = String((req.body && req.body.reason) || "admin").slice(0, 400);
    store.saveReport(report);
    res.json({ ok: true, report: { dateKey: date, status: report.status } });
  });

  router.put("/api/desk/admin/config", requireAuth, requireAdmin, (req, res) => {
    const body = req.body || {};
    const saved = store.saveConfig({
      watchlist: body.watchlist,
      providers: body.providers,
      extraCrypto: body.extraCrypto,
    });
    res.json({ ok: true, config: saved });
  });

  router.get("/api/desk/calendar", requireAuth, requirePremium, async (req, res) => {
    try {
      const { collectEconomicCalendar, eventsOnDate, studentEvents } = require("./desk/economic-calendar");
      const calendar = await collectEconomicCalendar(dataDir);
      const date = String(req.query.date || "").slice(0, 10);
      const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? date
        : require("./member-day-lib").parisDateKey(new Date());
      const items = calendar.items || [];
      res.json({
        ok: calendar.ok,
        dateKey,
        today: studentEvents(eventsOnDate(items, dateKey)),
        week: studentEvents(items),
        sources: calendar.sources || [],
      });
    } catch (err) {
      res.status(502).json({ ok: false, error: "calendar_unavailable", message: String(err && err.message ? err.message : err) });
    }
  });

  router.get("/api/desk/today", requireAuth, requirePremium, async (req, res) => {
    const email = normalizeEmail(sessionUser(req).email);
    if (!email) return res.status(401).json({ error: "unauthenticated" });
    try {
      const member = require("./member-day-lib");
      const { collectEconomicCalendar, eventsOnDate, studentEvents } = require("./desk/economic-calendar");
      const dateKey = member.parisDateKey(new Date());
      const report = store.loadReport(dateKey);
      const published = report && report.status === "published" ? report : null;
      const calendar = await collectEconomicCalendar(dataDir);
      const brief = member.dayBrief(dataDir, email, new Date());
      const markdown = published ? String(published.markdown || published.body || "") : "";
      const five = markdown.split("## En 5 lignes")[1] || "";
      const fiveLines = five
        .split("## ")[0]
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 5);
      res.json({
        ok: true,
        dateKey,
        report: published
          ? {
              dateKey: published.dateKey,
              generatedAt: published.generatedAt || null,
              fiveLines,
              markdown,
            }
          : null,
        events: studentEvents(eventsOnDate(calendar.items || [], dateKey)),
        calendarOk: !!calendar.ok,
        calendarSources: calendar.sources || [],
        nextModule: brief.nextModule,
        journal: brief.journal,
        week: brief.week,
      });
    } catch (err) {
      res.status(502).json({ ok: false, error: "today_unavailable", message: String(err && err.message ? err.message : err) });
    }
  });

  router.get("/api/desk/coaching-prep", requireAuth, requirePremium, (req, res) => {
    const self = normalizeEmail(sessionUser(req).email);
    if (!self) return res.status(401).json({ error: "unauthenticated" });
    const asked = normalizeEmail(req.query.email || "");
    const email = asked && asked !== self ? asked : self;
    if (email !== self && !isAdmin(req)) return res.status(403).json({ error: "admin_required" });
    try {
      const member = require("./member-day-lib");
      const prep = member.coachingPrep(dataDir, email);
      if (email !== self) {
        prep.trades.forEach((trade) => {
          trade.images = (trade.images || []).map((img) =>
            Object.assign({}, img, { url: img.url + "?owner=" + encodeURIComponent(email) })
          );
        });
      }
      res.json({ ok: true, email, trades: prep.trades, count: prep.count });
    } catch (err) {
      res.status(502).json({ ok: false, error: "coaching_prep_unavailable" });
    }
  });

  router.post("/api/desk/admin/tick", requireAuth, requireAdmin, async (req, res) => {
    const result = await tickDesk({ dataDir, store, now: new Date() });
    res.json({ ok: true, result });
  });

  return router;
}

module.exports = createDeskRouter;
module.exports.createDeskRouter = createDeskRouter;
