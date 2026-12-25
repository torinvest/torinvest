#!/usr/bin/env node
"use strict";

const assert = require("assert");
const path = require("path");
const mw = require("../deploy/vps/formation-server/middleware-require-subscribed.js");
const t = mw._test;

function test(name, fn) {
  try {
    fn();
    console.log("PASS — " + name);
  } catch (e) {
    console.log("FAIL — " + name + " :: " + e.message);
    process.exitCode = 1;
  }
}

test("course + crypto gated", function () {
  assert.strictEqual(t.isCoursePath("/course/index.html"), true);
  assert.strictEqual(t.isCryptoPath("/crypto/module.html"), true);
});

test("hub auth-only", function () {
  assert.strictEqual(t.isAuthOnlyShell("/dashboard.html"), true);
  assert.strictEqual(t.isAuthOnlyShell("/dashboard"), true);
  assert.strictEqual(t.isAuthOnlyShell("/start.html"), true);
  assert.strictEqual(t.isAuthOnlyShell("/calendar.html"), false);
  assert.strictEqual(t.isPremiumShell("/calendar.html"), true);
  assert.strictEqual(t.isPremiumShell("/desk.html"), true);
  assert.strictEqual(t.isPremiumShell("/dashboard.html"), false);
});

test("premium shells", function () {
  assert.strictEqual(t.isPremiumShell("/books.html"), true);
  assert.strictEqual(t.isPremiumShell("/chronos.html"), true);
  assert.strictEqual(t.isPremiumShell("/quant-academy/index.html"), true);
  assert.strictEqual(t.isPremiumShell("/intelligence-economique/module.html"), true);
  assert.strictEqual(t.isPremiumShell("/journal.html"), true);
  assert.strictEqual(t.isPremiumShell("/live-exercises.html"), true);
  assert.strictEqual(t.isPremiumShell("/etudes/index.html"), true);
  assert.strictEqual(t.isPremiumShell("/etudes/etude.html"), true);
  assert.strictEqual(t.isPremiumShell("/mlf/index.html"), true);
});

test("premium curriculum assets", function () {
  assert.strictEqual(t.isPremiumAsset("/js/crypto-course-data.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/ie-course-data.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/quant-course-data.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/auth.js"), false);
  assert.strictEqual(t.isPremiumAsset("/js/etudes-data.js"), true);
  assert.strictEqual(t.isPremiumAsset("/img/etudes/meadows/01-les-limites-a-la-croissance.png"), true);
  assert.strictEqual(t.isPremiumAsset("/img/torinvest-logo-full.png?v=clear1"), false);
  assert.strictEqual(t.isPremiumAsset("/js/mlf-content.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/quant-lessons-q1.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/patrimoine-lessons-m01.js?v=2"), true);
  assert.strictEqual(t.isPremiumAsset("/js/forge-ict-atlas.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/crypto-schemas.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/ie-dictionary.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/forge-brand.js"), false);
  assert.strictEqual(t.isPremiumAsset("/js/forge-pedagogy.js"), true);
  assert.strictEqual(t.isPremiumAsset("/js/forge-ecosystem-guide.js"), true);
});

test("public leftovers", function () {
  assert.strictEqual(t.isPremiumShell("/login.html"), false);
  assert.strictEqual(t.isAuthOnlyShell("/login.html"), false);
  assert.strictEqual(t.isPremiumShell("/fondamental.html"), false);
  assert.strictEqual(t.isCoursePath("/login.html"), false);
});

test("middleware export", function () {
  assert.equal(typeof mw, "function");
});

console.log("\nDone — " + path.basename(__filename));
