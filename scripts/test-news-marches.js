#!/usr/bin/env node
"use strict";

const assert = require("assert");
const news = require("../netlify/functions/news-marches.js");

const sample = [
  {
    id: "politics",
    title: "Burnham says men and boys need to call out abuse after Joanne Young case",
    impact: "MEDIUM",
    category: "GEOPOLITICS",
    score: 6,
  },
  {
    id: "japan",
    title: "Japan lifts interest rate again, ending the year with most hikes since 1989",
    impact: "MEDIUM",
    category: "MACRO",
    score: 7,
  },
  {
    id: "chips",
    title: "China and EU criticise US move to restrict AI chip exports",
    impact: "HIGH",
    category: "GEOPOLITICS",
    score: 9,
  },
  {
    id: "roblox",
    title: "US Federal Trade Commission sues Roblox and its CEO for empty promises over child safety claims",
    impact: "MEDIUM",
    category: "MACRO",
    score: 6,
  },
];

const picked = news.selectNews(sample, 3);
assert.strictEqual(picked[0].id, "chips");
assert.ok(picked.some(function (item) { return item.id === "japan"; }));
assert.ok(!picked.some(function (item) { return item.id === "politics"; }));
assert.ok(news.newsScore(sample[1]) > news.newsScore(sample[0]));

console.log("ok news marches");
