#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const express = require("express");

const { parisParts, marketSessions } = require("../formation-server/desk/sessions");
const { createDeskStore } = require("../formation-server/desk/store");
const { buildDeterministic, generateReport } = require("../formation-server/desk/report");
const { parseFredCsv, parseRss, parseEcbCsv, parseEiaRows, fetchEia } = require("../formation-server/desk/connectors");
const { collectMissing } = require("../formation-server/desk/collect");
const { buildReportCharts, recordChartQuotes, mergePoints } = require("../formation-server/desk/charts");
const createDeskRouter = require("../formation-server/routes-desk");

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "desk-v1-"));
  const store = createDeskStore(tmp);

  const paris = parisParts(new Date("2026-12-21T08:00:00Z"));
  assert.ok(paris.dateKey);
  assert.strictEqual(paris.hour >= 0, true);
  const sess = marketSessions(new Date("2026-12-21T08:00:00Z"));
  assert.ok(sess.current);
  const sydneyNight = marketSessions(new Date("2026-12-22T22:11:00Z"));
  assert.ok(sydneyNight.active.includes("Sydney"));
  assert.ok(!sydneyNight.active.includes("Londres"));
  assert.ok(!sydneyNight.active.includes("Asie"));
  const asiaOpen = marketSessions(new Date("2026-12-22T23:30:00Z"));
  assert.ok(asiaOpen.active.includes("Asie"));
  assert.ok(asiaOpen.active.includes("Sydney"));
  const londonAfternoon = marketSessions(new Date("2026-12-22T13:00:00Z"));
  assert.ok(londonAfternoon.active.includes("Londres"));
  assert.ok(!londonAfternoon.active.includes("Sydney"));

  const fred = parseFredCsv("DATE,DGS10\n2026-12-16,4.90\n2026-12-17,4.99\n");
  assert.strictEqual(fred[fred.length - 1].value, 4.99);

  const eiaRows = parseEiaRows({
    response: {
      data: [
        { period: "2026-12-11", series: "WCESTUS1", value: "422481", units: "MBBL" },
        { period: "2026-12-04", series: "WCESTUS1", value: "424555", units: "MBBL" },
      ],
    },
  });
  assert.strictEqual(eiaRows.WCESTUS1[eiaRows.WCESTUS1.length - 1].value, 422481);
  const prevEiaKey = process.env.EIA_API_KEY;
  delete process.env.EIA_API_KEY;
  const eiaOff = await fetchEia(null, true);
  assert.strictEqual(eiaOff.disabled, true);

  const eiaServer = http.createServer((req, res) => {
    if (!String(req.url || "").includes("api_key=test-eia-key")) {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "bad key" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        response: {
          data: [
            { period: "2026-12-11", series: "WCESTUS1", value: "422481", units: "MBBL" },
            { period: "2026-12-04", series: "WCESTUS1", value: "424555", units: "MBBL" },
            { period: "2026-12-11", series: "WGTSTUS1", value: "220100", units: "MBBL" },
            { period: "2026-12-11", series: "WDISTUS1", value: "110200", units: "MBBL" },
            { period: "2026-12-11", series: "W_EPC0_SAX_YCUOK_MBBL", value: "25000", units: "MBBL" },
          ],
        },
      })
    );
  });
  await new Promise((resolve) => eiaServer.listen(0, resolve));
  process.env.EIA_API_KEY = "test-eia-key";
  process.env.FORGE_EIA_API_URL = "http://127.0.0.1:" + eiaServer.address().port + "/";
  const eiaLive = await fetchEia(fs.mkdtempSync(path.join(os.tmpdir(), "desk-eia-")), true);
  assert.strictEqual(eiaLive.ok, true);
  const crude = eiaLive.items.find((x) => x.id === "eiaCrude");
  assert.strictEqual(crude.value, 422481);
  assert.strictEqual(crude.change, -2074);
  eiaServer.close();
  delete process.env.FORGE_EIA_API_URL;
  if (prevEiaKey) process.env.EIA_API_KEY = prevEiaKey;
  else delete process.env.EIA_API_KEY;

  const ecb = parseEcbCsv(
    'KEY,TIME_PERIOD,OBS_VALUE,TITLE_COMPL\nEXR,2026-12-18,1.0704,"ECB reference exchange rate, US dollar/Euro"\n'
  );
  assert.strictEqual(ecb.value, 1.0704);
  assert.strictEqual(ecb.period, "2026-12-18");

  const rss = parseRss(
    "<rss><item><title>Fed decision</title><link>https://example.test/a</link></item></rss>",
    "fed",
    5
  );
  assert.strictEqual(rss[0].title, "Fed decision");

  const snapshot = {
    generatedAt: new Date().toISOString(),
    sessions: sess,
    quotes: {
      forex: [{ symbol: "EURUSD", ok: true, value: 1.07, source: "worker", quoteType: "flux" }],
      metals: [{ symbol: "XAUUSD", ok: false, reason: "test missing" }],
      indices: [],
      energy: [],
      crypto: [],
      rates: [],
    },
    macro: [
      { id: "us10y", label: "US 10Y", ok: true, value: 4.99, unit: "%", period: "2026-12-17", source: "fred-csv" },
      { id: "unrate", label: "Chômage", ok: false, error: "FRED 403" },
    ],
    news: [{ title: "ECB decision", source: "ecb", importance: "high" }],
    calendar: [],
    providers: [{ id: "fred", ok: true }],
    missing: [],
  };
  snapshot.missing = collectMissing(snapshot);
  assert.ok(snapshot.missing.some((m) => m.id === "XAUUSD" || m.label === "XAUUSD" || m.id === "unrate"));

  store.saveSnapshot(snapshot);
  const { yoyChange } = require("../formation-server/desk/report");
  const history = [
    { date: "2025-01-01", value: 100 },
    { date: "2025-06-01", value: 101 },
    { date: "2026-01-01", value: 103 },
  ];
  assert.strictEqual(yoyChange({ ok: true, history }), 3);
  assert.strictEqual(yoyChange({ ok: true, history: history.slice(0, 2) }), null);

  snapshot.macro.push({
    id: "cpi",
    ok: true,
    value: 103,
    period: "2026-01-01",
    history,
  });
  snapshot.generatedAt = "2026-12-21T08:00:00.000Z";
  snapshot.calendarSources = [{ id: "forexfactory", ok: true }];
  snapshot.calendar = [{ title: "Publication test", date: "2026-12-21", timeParis: "14:30", country: "USD", impact: "High" }];
  const det = buildDeterministic(snapshot, null);
  assert.ok(det.markdown.includes("Inflation CPI sur un an : 3 %"));
  assert.ok(det.markdown.includes("## En 5 lignes"));
  assert.ok(det.markdown.includes("## À faire aujourd’hui"));
  assert.ok(det.markdown.includes("Publication test"));
  assert.ok(!det.markdown.includes("Sources qui ont répondu"));
  assert.ok(!/CPI\s*:\s*103/.test(det.markdown));
  const { studentReportUsable } = require("../formation-server/desk/report");
  assert.strictEqual(studentReportUsable(det.markdown), true);
  assert.strictEqual(
    studentReportUsable("## En 5 lignes\n\nSources qui ont répondu : worker, fred, nyfed.\n\n## À faire aujourd’hui\n\nLire."),
    false
  );
  assert.ok(det.markdown.includes("Donnée indisponible"));
  assert.ok(!/acheter|vendre maintenant/i.test(det.markdown));
  assert.ok(!/CHOCH|WATCHLIST|Fait observé/.test(det.markdown));

  const chartDir = fs.mkdtempSync(path.join(os.tmpdir(), "desk-charts-"));
  const chartStore = createDeskStore(chartDir);
  chartStore.appendQuote("XAUUSD", { day: "2026-12-16", value: 3600, source: "worker" });
  chartStore.appendQuote("XAUUSD", { day: "2026-12-17", value: 3625, source: "worker" });
  chartStore.appendQuote("DXY", { day: "2026-12-16", value: 106.1, source: "worker" });
  chartStore.appendQuote("DXY", { day: "2026-12-17", value: 106.4, source: "worker" });
  const chartSnap = {
    generatedAt: "2026-12-17T06:00:00.000Z",
    quotes: {
      metals: [{ symbol: "XAUUSD", ok: true, value: 3625, changePct: 0.4, source: "worker", quoteType: "flux", retrievedAt: "2026-12-17T06:00:00.000Z" }],
    },
    chartQuotes: {
      DXY: { symbol: "DXY", ok: true, value: 106.4, changePct: 0.2, source: "worker", quoteType: "flux", retrievedAt: "2026-12-17T06:00:00.000Z" },
    },
    macro: [],
  };
  recordChartQuotes(chartStore, chartSnap, null);
  const built = buildReportCharts({ store: chartStore, snapshot: chartSnap, dataDir: chartDir });
  assert.strictEqual(built.length, 2);
  assert.strictEqual(built[0].id, "XAUUSD");
  assert.strictEqual(built[0].drawable, true);
  assert.ok(built[0].points.length >= 2);
  assert.strictEqual(built[1].id, "DXY");
  assert.strictEqual(built[1].value, 106.4);
  assert.strictEqual(built[1].drawable, true);
  assert.ok(!/CHOCH|FVG|WATCHLIST/.test(JSON.stringify(built)));

  const shortStore = createDeskStore(fs.mkdtempSync(path.join(os.tmpdir(), "desk-charts-short-")));
  const shortCharts = buildReportCharts({
    store: shortStore,
    snapshot: {
      quotes: { metals: [{ symbol: "XAUUSD", ok: false, reason: "absent" }] },
      chartQuotes: { DXY: { symbol: "DXY", ok: false, reason: "absent" } },
      macro: [{ id: "dxyFred", ok: true, source: "fred-csv", history: [{ date: "2026-12-16", value: 125.7 }, { date: "2026-12-17", value: 125.8 }] }],
    },
  });
  assert.strictEqual(shortCharts[0].ok, false);
  assert.strictEqual(shortCharts[0].reason, "absent");
  assert.strictEqual(shortCharts[1].drawable, true);
  assert.ok(/distinct du DXY/.test(shortCharts[1].seriesLabel));

  const merged = mergePoints(
    [{ day: "2026-12-16", value: 10, source: "macro-edge" }],
    [{ day: "2026-12-16", value: 11, source: "worker" }, { day: "2026-12-17", value: 12, source: "worker" }]
  );
  assert.strictEqual(merged[0].value, 11);
  assert.strictEqual(merged.length, 2);

  const report = await generateReport({ store, snapshot, useAi: false, force: true });
  assert.strictEqual(report.status, "published");
  assert.ok(Array.isArray(report.charts));
  assert.strictEqual(report.charts.length, 2);
  assert.ok(store.loadReport(report.dateKey));
  const again = await generateReport({ store, snapshot, useAi: false });
  assert.strictEqual(again.dateKey, report.dateKey);

  store.saveScenarios("a@test.com", [{ id: "s1", title: "Dollar stable", facts: "fait-a", invalidation: "cassure", status: "open" }]);
  store.saveScenarios("b@test.com", [{ id: "s2", title: "Or calme", facts: "fait-b", invalidation: "cassure", status: "open" }]);
  assert.strictEqual(store.loadScenarios("a@test.com").items[0].facts, "fait-a");
  assert.notStrictEqual(store.loadScenarios("a@test.com").items[0].facts, store.loadScenarios("b@test.com").items[0].facts);

  store.savePlan("a@test.com", { hypotheses: "secret-a" });
  store.savePlan("b@test.com", { hypotheses: "secret-b" });
  assert.strictEqual(store.loadPlan("a@test.com").hypotheses, "secret-a");
  assert.notStrictEqual(store.loadPlan("a@test.com").hypotheses, store.loadPlan("b@test.com").hypotheses);

  const app = express();
  app.use(express.json());
  const users = {
    anon: null,
    free: { email: "free@test.com", subscribed: false },
    prem: { email: "prem@test.com", subscribed: true },
    admin: { email: "admin@test.com", subscribed: true, isAdmin: true },
  };
  app.use((req, _res, next) => {
    const role = req.headers["x-test-user"];
    req.session = { user: users[role] || null };
    next();
  });
  function requireAuth(req, res, next) {
    if (!req.session.user) return res.status(401).json({ error: "auth" });
    return next();
  }
  process.env.FORGE_DESK = "0";
  app.use(createDeskRouter({ dataDir: tmp, requireAuth }));

  const server = app.listen(0);
  const port = server.address().port;

  function req(pathname, role, method, body) {
    return new Promise((resolve, reject) => {
      const r = http.request(
        {
          hostname: "127.0.0.1",
          port,
          path: pathname,
          method: method || "GET",
          headers: {
            "Content-Type": "application/json",
            "x-test-user": role || "anon",
          },
        },
        (res) => {
          let raw = "";
          res.on("data", (c) => (raw += c));
          res.on("end", () => resolve({ status: res.statusCode, json: JSON.parse(raw || "{}") }));
        }
      );
      r.on("error", reject);
      if (body) r.write(JSON.stringify(body));
      r.end();
    });
  }

  const u1 = await req("/api/desk/cockpit", "anon");
  assert.strictEqual(u1.status, 401);
  const u2 = await req("/api/desk/cockpit", "free");
  assert.strictEqual(u2.status, 403);
  const u3 = await req("/api/desk/cockpit", "prem");
  assert.strictEqual(u3.status, 200);
  const planned = (u3.json.departments || []).filter((d) => d.status === "planned");
  assert.strictEqual(planned.length, 0);
  const morningDep = (u3.json.departments || []).find((d) => d.id === "morning");
  assert.strictEqual(morningDep.title, "Rapport du matin");
  assert.ok(!(u3.json.departments || []).some((d) => /Overview|Scanner/.test(d.title)));
  assert.ok((u3.json.departments || []).some((d) => d.id === "regimes" && d.title === "Régimes économiques"));
  const scA = await req("/api/desk/scenarios", "prem");
  assert.strictEqual(scA.status, 200);
  const u4 = await req("/api/desk/admin/status", "prem");
  assert.strictEqual(u4.status, 403);
  const u5 = await req("/api/desk/admin/status", "admin");
  assert.strictEqual(u5.status, 200);
  const planA = await req("/api/desk/plan", "prem");
  assert.strictEqual(planA.status, 200);

  server.close();
  console.log("OK desk-v1", report.dateKey, "missing=", snapshot.missing.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
