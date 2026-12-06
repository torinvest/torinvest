#!/usr/bin/env node
"use strict";

const assert = require("assert");
const M = require("../la-forge/js/quant-math.js");

assert.strictEqual(M.simpleReturn(100, 110), 0.1);
assert.ok(Math.abs(M.logReturn(100, 110) - Math.log(1.1)) < 1e-12);
assert.strictEqual(M.toBps(0.01), 100);
assert.ok(Math.abs(M.compoundFutureValue(100, 0.1, 2) - 121) < 1e-9);
assert.ok(Math.abs(M.mean([1, 2, 3]) - 2) < 1e-12);
assert.ok(Math.abs(M.variance([1, 2, 3], 0) - 2 / 3) < 1e-12);
assert.ok(Math.abs(M.zScore(12, 10, 2) - 1) < 1e-12);
assert.ok(Math.abs(M.pearsonCorrelation([1, 2, 3], [1, 2, 3]) - 1) < 1e-9);
assert.ok(Math.abs(M.tradingExpectation(0.5, 2, 1, 0) - 0.5) < 1e-12);
assert.ok(Math.abs(M.kellyFraction(0.6, 1, 1) - 0.2) < 1e-12);
assert.ok(Math.abs(M.positionSize(100, 50, 45) - 20) < 1e-12);

const paths = M.monteCarloPaths(5, 10, 0, 0.01, 7);
assert.strictEqual(paths.length, 5);
assert.strictEqual(paths[0].length, 11);
const paths2 = M.monteCarloPaths(5, 10, 0, 0.01, 7);
assert.deepStrictEqual(paths, paths2); // seed reproducibility

const bs = M.blackScholesCall(100, 100, 1, 0, 0.2);
assert.ok(bs.call > 0 && bs.delta > 0.4 && bs.delta < 0.6);

const dur = M.macaulayDuration(0.05, 0.05, 2, 100);
assert.ok(dur.price > 99 && dur.price < 101);
assert.ok(dur.duration > 1.5 && dur.duration < 2.1);

console.log("OK — test-quant-math (" + Object.keys(M).length + " exports)");
