#!/usr/bin/env node
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var root = path.join(__dirname, "..");
var failed = 0;

function words(text) {
  return String(text || "")
    .split(/\s+/)
    .filter(Boolean).length;
}

for (var i = 1; i <= 13; i++) {
  var n = String(i).padStart(2, "0");
  var file = path.join(root, "la-forge/js/patrimoine-lessons-m" + n + ".js");
  var g = {};
  vm.runInNewContext(fs.readFileSync(file, "utf8"), { window: g, globalThis: g });
  var lesson = g.PATRIMOINE_LESSONS["pat-m" + n];
  var min = i === 13 ? 1400 : 1000;
  var counts = (lesson.steps || []).map(function (s) {
    return words(s.body);
  });
  var low = counts.filter(function (c) {
    return c < min;
  });
  var blocksOk = (lesson.steps || []).every(function (s) {
    return ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q"].every(function (k) {
      return new RegExp("(^|\\n\\n)" + k + "\\.\\s").test(s.body);
    });
  });
  var quizMin = i === 13 ? 20 : 15;
  var ok =
    low.length === 0 &&
    blocksOk &&
    (lesson.practice || []).length >= 8 &&
    (lesson.quiz || []).length >= quizMin &&
    (lesson.atelier || []).length >= 3 &&
    (i !== 13 || (lesson.drills || []).length >= 120);
  if (!ok) failed += 1;
  console.log(
    (ok ? "PASS" : "FAIL") +
      " m" +
      n +
      " chapters=" +
      counts.length +
      " minWords=" +
      Math.min.apply(null, counts) +
      " below=" +
      low.length +
      " blocks=" +
      blocksOk +
      " practice=" +
      (lesson.practice || []).length +
      " quiz=" +
      (lesson.quiz || []).length +
      " atelier=" +
      (lesson.atelier || []).length +
      " drills=" +
      (lesson.drills || []).length
  );
}

process.exit(failed ? 1 : 0);
