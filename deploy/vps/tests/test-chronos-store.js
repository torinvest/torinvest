#!/usr/bin/env node
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { createChronosStore } = require("../formation-server/chronos/store");
const { buildSeed2026 } = require("../formation-server/chronos/seed-2026");
const { computeImpactScore } = require("../formation-server/chronos/config");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chronos-test-"));
const store = createChronosStore(tmp);

const score = computeImpactScore({
  macro: 20,
  monetary: 15,
  intermarket: 20,
  geopolitics: 10,
  persistence: 10,
});
if (score.total !== 75) {
  console.error("FAIL impact score", score);
  process.exit(1);
}

const seeded = buildSeed2026(store);
if (seeded.eventCount < 60) {
  console.error("FAIL seed count", seeded);
  process.exit(1);
}

const graph = store.buildGraph(2026, { includeDrafts: true });
if (!graph || graph.events.length < 60 || graph.links.length < 10) {
  console.error("FAIL graph", {
    events: graph && graph.events.length,
    links: graph && graph.links.length,
  });
  process.exit(1);
}

const majors = graph.events.filter((e) => e.role === "major");
if (majors.length !== 12) {
  console.error("FAIL majors", majors.length);
  process.exit(1);
}

console.log(
  "OK — chronos store/seed (" +
    graph.events.length +
    " events, " +
    graph.links.length +
    " links)"
);
