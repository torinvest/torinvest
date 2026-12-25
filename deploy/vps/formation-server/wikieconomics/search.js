"use strict";

function fold(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 1) return 2;
  const prev = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let left = i;
    let diag = i - 1;
    for (let j = 1; j <= b.length; j++) {
      const nextDiag = prev[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const value = Math.min(prev[j] + 1, left + 1, diag + cost);
      prev[j - 1] = left;
      left = value;
      diag = nextDiag;
    }
    prev[b.length] = left;
  }
  return prev[b.length];
}

function haystack(fiche) {
  return fold(
    [
      fiche.nameFr,
      fiche.nameEn,
      (fiche.synonyms || []).join(" "),
      (fiche.keywords || []).join(" "),
      fiche.shortDef,
      fiche.deepDef,
      fiche.mechanism,
    ].join(" ")
  );
}

function scoreFiche(fiche, query) {
  const q = fold(query);
  if (!q) return 1;
  const hay = haystack(fiche);
  if (fold(fiche.nameFr) === q || fold(fiche.nameEn) === q) return 100;
  if (hay.includes(q)) return 80;
  const tokens = q.split(" ").filter(Boolean);
  const words = hay.split(" ").filter(Boolean);
  let hits = 0;
  tokens.forEach((token) => {
    if (hay.includes(token)) {
      hits += 1;
      return;
    }
    if (token.length >= 4 && words.some((word) => editDistance(token, word) <= 1)) hits += 0.6;
  });
  if (!hits) return 0;
  return Math.round((hits / tokens.length) * 50);
}

function searchFiches(fiches, query) {
  return (fiches || [])
    .map((fiche) => ({ fiche, score: scoreFiche(fiche, query) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || String(a.fiche.nameFr).localeCompare(String(b.fiche.nameFr), "fr"))
    .map((row) => row.fiche);
}

module.exports = { fold, searchFiches, scoreFiche, editDistance };
