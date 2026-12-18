#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const srcPath = path.join(
  __dirname,
  "../deploy/vps/formation-server/routes-live-exercises.js"
);
const src = fs.readFileSync(srcPath, "utf8");
const shell = fs.readFileSync(
  path.join(__dirname, "../deploy/vps/app-shells/live-exercises.html"),
  "utf8"
);
const mw = fs.readFileSync(
  path.join(__dirname, "../deploy/vps/formation-server/middleware-require-subscribed.js"),
  "utf8"
);

function test(name, fn) {
  try {
    fn();
    console.log("PASS — " + name);
  } catch (e) {
    console.log("FAIL — " + name + " :: " + e.message);
    process.exitCode = 1;
  }
}

test("max files > 50", function () {
  const m = src.match(/MAX_FILES_PER_SUBMISSION\s*=\s*(\d+)/);
  assert.ok(m, "const manquante");
  assert.ok(Number(m[1]) > 50, "attendu > 50, got " + m[1]);
});

test("pdf + images mime", function () {
  assert.ok(src.includes('"application/pdf"'));
  assert.ok(src.includes('"image/png"'));
});

test("admin create + student upload routes", function () {
  assert.ok(src.includes('router.post("/api/live-exercises"'));
  assert.ok(src.includes("/mine/files"));
  assert.ok(src.includes("/submissions"));
  assert.ok(src.includes('"/api/live-exercises-health"'));
});

test("shell + middleware gated", function () {
  assert.ok(shell.includes("initLiveExercises"));
  assert.ok(mw.includes('"/live-exercises.html"'));
});

test("wire + hotfix present", function () {
  const wire = fs.readFileSync(
    path.join(__dirname, "../deploy/vps/wire-formation-server-patches.js"),
    "utf8"
  );
  assert.ok(wire.includes("ensureLiveExercisesMounted"));
  assert.ok(
    fs.existsSync(path.join(__dirname, "../deploy/vps/HOTFIX-LIVE-EXERCISES.sh"))
  );
});

console.log("\nDone — " + path.basename(__filename));
