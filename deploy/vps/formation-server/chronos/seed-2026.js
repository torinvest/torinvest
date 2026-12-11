/**
 * Seed / import CHRONOS 2026.
 * Délègue à content/import-content.js (idempotent, IDs stables).
 */
"use strict";

const { importChronosContent } = require("./content/import-content");
const { MONTH_THEMES } = require("./content/month-themes-legacy");

function buildSeed2026(store, opts) {
  const options = Object.assign({ replaceSeed: true }, opts || {});
  return importChronosContent(store, options);
}

module.exports = { buildSeed2026, MONTH_THEMES };
