#!/usr/bin/env node
"use strict";

const assert = require("assert");
const japan = require("../formation-server/desk/japan-intel");

const curve = japan.parseMofCurve(
  "Interest Rate\nDate,1Y,2Y,5Y,10Y,20Y,30Y,40Y\n2026/12/1,1.1,1.8,2.1,2.7,3.6,3.9,4.0\n2026/12/2,1.1,1.81,2.12,2.72,3.62,3.94,4.03\n"
);
assert.strictEqual(curve.length, 2);
assert.strictEqual(curve[1]["10Y"], 2.72);
assert.strictEqual(curve[1]["5Y"], 2.12);

const merged = japan.mergeCurves(curve, japan.parseMofCurve("Date,2Y,10Y\n2026/12/2,1.90,2.80\n"));
assert.strictEqual(merged[1]["10Y"], 2.8);

assert.strictEqual(japan.spread(2.7, 1.8), 0.9);
assert.strictEqual(japan.spread(2.7, null), null);
assert.strictEqual(japan.spread(null, 1.8), null);

const tic = japan.parseTicTable5("Country\t2026-10\t2026-09\nJapan\t1094.0\t1063.1\n");
assert.strictEqual(tic.latest.value, 1094);
assert.strictEqual(tic.previous.value, 1063.1);
assert.match(tic.note, /pas un flux/);

const week = japan.parseMofWeek(
  'Period\n2026．12．6～12．12,"32,918 ","24,980 ","7,939 ","85,412 ","79,297 ","6,115 ","14,053 ","13,275 ","19,240 ","-5,965 ","8,088 ","343,818 ","349,289 ","-5,471 ","70,560 ","63,280 ","7,280 ","1,810 ","35,446 ","36,262 ","-816 ","993 "\n'
);
assert.strictEqual(week[0].residentEquityNet, 7939);
assert.strictEqual(week[0].foreignTotalNet, 993);

const statements = japan.parseBojStatements(
  '<a href="/en/mopo/mpmdeci/state_2024/k240319a.htm">Changes in the Monetary Policy Framework&nbsp;</a>',
  2024
);
assert.strictEqual(statements[0].date, "2024-03-19");
assert.match(statements[0].title, /Monetary Policy Framework/);

const accounts = japan.parseBojAccounts(
  "<p>Bank of Japan Accounts (December 20, 2026)</p><p>(thousand yen)</p><p>Japanese government securities 507,474,546,614</p><p>Total 624,194,856,353</p>",
  "https://www.boj.or.jp/example.htm"
);
assert.strictEqual(accounts.jgbHoldings, 507474546614);
assert.strictEqual(accounts.totalAssets, 624194856353);

const scores = japan.buildScores({
  policyRate: null,
  inflation: null,
  jgb10: 2.7,
  jgb30: 3.9,
  debtGdp: null,
  usjp2: 2.2,
  usdjpy: 150,
  vix: 16,
  equity: 39000,
});
assert.strictEqual(scores[0].display, "Non calculable");
assert.strictEqual(scores[1].display, "Non calculable");
assert.strictEqual(scores[2].ok, true);
assert.ok(scores[2].value != null);
assert.strictEqual(scores[3].ok, true);

const payload = japan.buildPayload(
  { collectedAt: "2026-12-23T00:00:00.000Z", curveRows: curve, fred: {}, memory: [], gaps: [] },
  { quotes: {}, macro: [] }
);
assert.strictEqual(payload.regime.label, "Non classé");

const cpi = japan.parseStatCpi(
  "類\nGroup/Item,All items,Food\ncode,1,2\n202511,100,99\n202611,102.5,101\n"
);
assert.strictEqual(cpi.period, "2026-11");
assert.strictEqual(cpi.yoy, 2.5);

const gdp = japan.parseGdpQoq(
  "reel\n,GDP\n2026/ 1- 3.,0.5\n4- 6.,0.6\n7- 9.,-0.2\n"
);
assert.strictEqual(gdp.latest.value, -0.2);
assert.strictEqual(gdp.latest.label, "2026 T3");
assert.strictEqual(japan.classifyJapan(null, -0.2).label, "Non classé");
assert.strictEqual(japan.classifyJapan(2.5, -0.2).label, "Croissance faible, inflation encore au-dessus de 2 %");
assert.strictEqual(payload.spreads.find((s) => s.id === "usjp2").ok, false);
assert.ok(payload.scenarios.every((s) => s.status === "hypothèse conditionnelle"));

console.log("ok japan intel");
