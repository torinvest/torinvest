#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const lib = require("../formation-server/weekly-digest-lib");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "weekly-digest-"));

function writeProgress(email, modules) {
  const dir = path.join(tmp, "progress");
  fs.mkdirSync(dir, { recursive: true });
  const slug = String(email).replace(/[^a-z0-9@._-]/gi, "_");
  fs.writeFileSync(
    path.join(dir, slug + ".json"),
    JSON.stringify({ modules, updated: new Date().toISOString() }, null, 2)
  );
}

function writeJournal(email, trades) {
  const dir = path.join(tmp, "journal-trades", String(email).replace(/[^a-z0-9@._-]/gi, "_"));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "trades.json"), JSON.stringify({ trades }, null, 2));
}

async function main() {
  writeProgress("eleve@example.com", {
    intro: { stepsDone: 12, totalSteps: 12, quizScore: 10, quizTotal: 10, practiceScore: 0, practiceTotal: 0 },
    f01: { stepsDone: 4, totalSteps: 12, quizScore: 0, quizTotal: 0, practiceScore: 0, practiceTotal: 0 },
    "c01-intro-crypto": {
      stepsDone: 12,
      totalSteps: 12,
      quizScore: 8,
      quizTotal: 10,
      practiceScore: 3,
      practiceTotal: 3,
    },
  });
  writeJournal("eleve@example.com", [
    { id: "t1", openedAt: new Date().toISOString(), createdAt: new Date().toISOString() },
  ]);
  fs.mkdirSync(path.join(tmp), { recursive: true });
  fs.writeFileSync(
    path.join(tmp, "users.json"),
    JSON.stringify([{ email: "eleve@example.com", firstName: "Alex" }], null, 2)
  );

  const sent = [];
  const sendFn = async (payload) => {
    sent.push(payload);
    return { ok: true };
  };

  const r = await lib.tickWeeklyDigest({
    dataDir: tmp,
    nowMs: Date.now(),
    force: true,
    sendFn,
  });
  assert.ok(r.ok, "force send ok");
  assert.strictEqual(sent.length, 1, "one campaign");
  assert.ok(sent[0].weekKey, "weekKey present");
  assert.ok(sent[0].dashboardUrl.includes("dashboard"));
  assert.strictEqual(sent[0].mode, "personal");
  assert.ok(Array.isArray(sent[0].recipients) && sent[0].recipients.length >= 1, "recipients");
  const me = sent[0].recipients.find((x) => x.email === "eleve@example.com");
  assert.ok(me, "eleve present");
  assert.strictEqual(me.firstName, "Alex");
  assert.ok(me.formationDone >= 1, "formation done");
  assert.ok(me.cryptoDone >= 1, "crypto done");
  assert.ok(me.journalWeek >= 1, "journal week");
  assert.ok(Array.isArray(me.actions) && me.actions.length > 0, "actions");

  const r3 = await lib.tickWeeklyDigest({
    dataDir: tmp,
    nowMs: Date.now(),
    force: false,
    sendFn,
  });
  assert.ok(r3.skipped, "second non-force skipped or not sunday");

  console.log("OK weekly-digest", r.weekKey, "recipients=", sent[0].recipients.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
