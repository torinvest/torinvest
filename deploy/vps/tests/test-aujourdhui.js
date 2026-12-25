#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const calendar = require("../formation-server/desk/economic-calendar");
const member = require("../formation-server/member-day-lib");
const { buildDeterministic } = require("../formation-server/desk/report");

const ff = calendar.parseForexFactory([
  {
    title: "Core PCE Price Index m/m",
    country: "USD",
    date: "2026-12-23T08:30:00-05:00",
    impact: "High",
    forecast: "0.2%",
    previous: "0.2%",
  },
  {
    title: "Bank Holiday",
    country: "USD",
    date: "2026-12-25T08:00:00-05:00",
    impact: "Holiday",
  },
]);
assert.strictEqual(ff[0].date, "2026-12-23");
assert.strictEqual(ff[0].timeParis, "14:30");
assert.strictEqual(ff[0].title, "Core PCE Price Index m/m");
assert.strictEqual(calendar.eventsOnDate(ff, "2026-12-23").length, 1);
assert.strictEqual(calendar.studentEvents(ff).length, 2);

const fed = calendar.parseFedCalendar({
  events: [
    { title: "FOMC Meeting", time: "2:00 p.m.", month: "2026-12", days: "9", type: "FOMC" },
    { title: "Speech", time: "11:00 a.m.", month: "2026-12", days: "18", type: "Speeches" },
    { title: "Holiday - Christmas Day", time: "", month: "2026-12", days: "25", type: "Other" },
  ],
});
assert.strictEqual(fed.length, 2);
assert.strictEqual(fed[0].date, "2026-12-09");
assert.strictEqual(fed[0].timeParis, "20:00");
assert.ok(fed.some((row) => row.impact === "Holiday"));

const snapshot = {
  generatedAt: "2026-12-23T08:00:00.000Z",
  sessions: { current: "Londres" },
  quotes: { forex: [], metals: [], indices: [], energy: [], crypto: [], rates: [] },
  macro: [],
  news: [],
  calendar: ff.filter((row) => row.date === "2026-12-23"),
  calendarSources: [{ id: "forexfactory", ok: true }],
  providers: [],
};
const report = buildDeterministic(snapshot, null);
assert.ok(report.markdown.includes("Core PCE Price Index m/m"));
assert.ok(report.markdown.includes("14:30"));
const holidaySnap = Object.assign({}, snapshot, {
  generatedAt: "2026-12-25T08:00:00.000Z",
  calendar: ff.filter((row) => row.date === "2026-12-25"),
});
const holidayReport = buildDeterministic(holidaySnap, null);
assert.ok(holidayReport.markdown.includes("Fériés : USD"));
assert.ok(!holidayReport.markdown.includes("Bank Holiday · férié ·"));
assert.ok(!report.markdown.includes("calendrier économique live non branché"));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "forge-day-"));
const email = "eleve@example.com";
fs.mkdirSync(path.join(tmp, "progress"), { recursive: true });
fs.mkdirSync(path.join(tmp, "journal-trades", "eleve@example.com"), { recursive: true });
fs.writeFileSync(
  path.join(tmp, "progress", "eleve@example.com.json"),
  JSON.stringify({
    modules: {
      intro: { completed: true, updated: "2026-12-22T10:00:00.000Z", stepsDone: 12, totalSteps: 12 },
    },
  })
);
fs.writeFileSync(
  path.join(tmp, "journal-trades", "eleve@example.com", "trades.json"),
  JSON.stringify({
    trades: [
      {
        id: "tr_1",
        symbol: "XAUUSD",
        side: "long",
        setup: "FVG",
        moduleId: "f02",
        openedAt: "2026-12-23",
        createdAt: "2026-12-23T15:00:00.000Z",
        updatedAt: "2026-12-23T15:00:00.000Z",
        pnl: -40,
        tags: ["fomo"],
        review: { q1: "non", q2: "entrée trop tôt après la news", q3: "attendre" },
        images: [{ id: "img1", file: "a.jpg", caption: "entrée" }],
      },
      {
        id: "tr_2",
        symbol: "EURUSD",
        side: "short",
        setup: "BOS",
        moduleId: "f02",
        openedAt: "2026-12-22",
        pnl: -10,
        tags: ["fomo"],
        review: { q1: "non", q2: "entrée trop tôt après la news", q3: "attendre" },
        images: [],
      },
    ],
  })
);

const brief = member.dayBrief(tmp, email, new Date("2026-12-23T16:00:00Z"));
assert.strictEqual(brief.dateKey, "2026-12-23");
assert.strictEqual(brief.journal.done, true);
assert.ok(brief.nextModule && brief.nextModule.id !== "intro");
assert.strictEqual(brief.week.tradeCount, 2);
assert.ok(brief.week.errors.some((row) => row.text.indexOf("entrée trop tôt") >= 0));
assert.strictEqual(brief.week.resume.id, "f02");

const prep = member.coachingPrep(tmp, email);
assert.strictEqual(prep.count, 2);
assert.strictEqual(prep.trades[0].setup, "FVG");
assert.strictEqual(prep.trades[0].review.length, 3);
assert.ok(prep.trades[0].images[0].url.indexOf("/media/a.jpg") >= 0);

const bounds = member.weekBounds("2026-12-27");
assert.strictEqual(bounds.from, "2026-12-21");
assert.strictEqual(bounds.to, "2026-12-27");

const middleware = fs.readFileSync(path.join(__dirname, "../formation-server/middleware-require-subscribed.js"), "utf8");
assert.ok(middleware.includes('"/today.html"'));
assert.ok(middleware.includes('"/js/forge-today.js"'));
const brand = fs.readFileSync(path.join(__dirname, "../../../la-forge/js/forge-brand.js"), "utf8");
assert.ok(brand.includes("/today.html"));
const journal = fs.readFileSync(path.join(__dirname, "../../../la-forge/js/forge-journal-native.js"), "utf8");
assert.ok(journal.includes("applyLivePrefill"));

console.log("test-aujourdhui ok");
