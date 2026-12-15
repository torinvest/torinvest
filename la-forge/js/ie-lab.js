/**
 * Macro Lab — simulateurs L'Intelligence Économique (Lot 8 — fondation).
 * Modèles pédagogiques : pas des outils de prévision certaine.
 */
(function () {
  "use strict";

  function el(id) {
    return document.getElementById(id);
  }

  function num(id, fallback) {
    var n = Number(el(id) && el(id).value);
    return Number.isFinite(n) ? n : fallback;
  }

  function setText(id, text) {
    var node = el(id);
    if (node) node.textContent = text;
  }

  /** Sim 1 — MV = PY → P = MV / Y */
  function runQty() {
    var M = num("lab-m", 100);
    var V = num("lab-v", 1.2);
    var Y = Math.max(0.01, num("lab-y", 100));
    var P = (M * V) / Y;
    setText("lab-qty-p", P.toFixed(3));
    setText(
      "lab-qty-explain",
      "Sous l’hypothèse stylisée MV=PY, le niveau des prix implicite est P = MV/Y = " +
        P.toFixed(3) +
        ". Si M augmente à Y et V constants, P monte proportionnellement — c’est une implication du modèle, pas une loi empirique universelle (la vélocité varie)."
    );
    var bar = el("lab-qty-bar");
    if (bar) bar.style.width = Math.min(100, Math.max(5, (P / 3) * 100)) + "%";
  }

  /** Sim 2 — Multiplicateur keynésien simplifié */
  function runMult() {
    var G = num("lab-g", 10);
    var c = Math.min(0.95, Math.max(0, num("lab-c", 0.8)));
    var t = Math.min(0.6, Math.max(0, num("lab-t", 0.2)));
    var m = Math.min(0.4, Math.max(0, num("lab-imp", 0.1)));
    var mpcEff = c * (1 - t) * (1 - m);
    var denom = Math.max(0.05, 1 - mpcEff);
    var mult = 1 / denom;
    var dY = G * mult;
    setText("lab-mult-k", mult.toFixed(2));
    setText("lab-mult-dy", dY.toFixed(2));
    var waves = el("lab-mult-waves");
    if (waves) {
      var html = "";
      var shock = G;
      var cum = 0;
      for (var i = 0; i < 8; i++) {
        cum += shock;
        html +=
          "<li>Vague " +
          (i + 1) +
          " : +" +
          shock.toFixed(2) +
          " (cumul " +
          cum.toFixed(2) +
          ")</li>";
        shock *= mpcEff;
      }
      waves.innerHTML = html;
    }
    setText(
      "lab-mult-explain",
      "Multiplicateur simplifié 1/(1−c(1−t)(1−m)) = " +
        mult.toFixed(2) +
        ". Les fuites (épargne, fiscalité, importations) et les contraintes d’offre réduisent l’effet réel. Ce n’est pas une prévision de PIB."
    );
  }

  /** Sim 3 — Cycle crédit autrichien (indice de tension pédagogique) */
  function runAbct() {
    var rate = num("lab-rate", 2);
    var credit = num("lab-credit", 8);
    var debt = num("lab-debt", 60);
    var duration = num("lab-dur", 5);
    var roi = num("lab-roi", 6);
    var refi = num("lab-refi", 5);
    // Indice stylisé : tension = crédit élevé + durée longue + refinancement > ROI + taux bas
    var cheap = Math.max(0, 5 - rate);
    var tension =
      0.35 * credit + 0.25 * (debt / 20) + 0.2 * duration + 0.3 * Math.max(0, refi - roi) + 0.25 * cheap;
    var score = Math.min(100, Math.round(tension * 4));
    setText("lab-abct-score", String(score));
    var label =
      score < 35 ? "Tension faible (schéma)" : score < 65 ? "Tension modérée" : "Tension élevée";
    setText("lab-abct-label", label);
    setText(
      "lab-abct-explain",
      "Indice pédagogique de déséquilibre crédit/structure (0–100) = " +
        score +
        " (« " +
        label +
        " »). Il illustre l’idée ABCT de malinvestment sous crédit bon marché — ce n’est PAS un outil de prévision certaine ni un signal de trading."
    );
    var bar = el("lab-abct-bar");
    if (bar) {
      bar.style.width = score + "%";
      bar.style.background =
        score < 35 ? "var(--ie-monetariste,#3dba7a)" : score < 65 ? "var(--gold,#ffd700)" : "#e85d5d";
    }
  }

  /** Sim 7 — Taux réel */
  function runReal() {
    var nom = num("lab-nom", 4);
    var inf = num("lab-inf", 2.5);
    var real = nom - inf;
    setText("lab-real-r", real.toFixed(2) + " %");
    setText(
      "lab-real-explain",
      "Taux réel approximatif ≈ taux nominal − inflation anticipée = " +
        real.toFixed(2) +
        "%. Un taux réel bas soutient souvent les actifs risqués (hypothèse conditionnelle) ; un taux réel élevé les contraint. Utilisez des anticipations (breakevens), pas seulement l’inflation passée."
    );
  }

  /** Sim 8 — Soutenabilité dette (Δ(d) ≈ (r−g)d − s) */
  function runDebt() {
    var d0 = num("lab-d0", 100);
    var g = num("lab-growth", 3) / 100;
    var r = num("lab-rint", 4) / 100;
    var s = num("lab-primary", 0) / 100; // solde primaire / PIB
    var years = Math.min(30, Math.max(1, Math.round(num("lab-years", 10))));
    var d = d0;
    var rows = [];
    for (var y = 1; y <= years; y++) {
      d = d * (1 + r - g) - s * 100;
      rows.push(d);
    }
    setText("lab-debt-final", d.toFixed(1) + " %");
    var path = el("lab-debt-path");
    if (path) {
      path.innerHTML = rows
        .map(function (v, i) {
          return "<li>An " + (i + 1) + " : " + v.toFixed(1) + " %</li>";
        })
        .join("");
    }
    setText(
      "lab-debt-explain",
      "Approximation discrète dₜ = dₜ₋₁(1+r−g) − s·100. Ici d₁₀ ≈ " +
        d.toFixed(1) +
        "% du PIB. Si r>g et solde primaire nul, le ratio tend à monter. Modèle pédagogique — ignore stock-flow, primes de risque et défaut."
    );
  }

  function bind(id, fn) {
    var node = el(id);
    if (!node) return;
    node.addEventListener("input", fn);
    node.addEventListener("change", fn);
  }

  function init() {
    ["lab-m", "lab-v", "lab-y"].forEach(function (id) {
      bind(id, runQty);
    });
    ["lab-g", "lab-c", "lab-t", "lab-imp"].forEach(function (id) {
      bind(id, runMult);
    });
    ["lab-rate", "lab-credit", "lab-debt", "lab-dur", "lab-roi", "lab-refi"].forEach(function (id) {
      bind(id, runAbct);
    });
    ["lab-nom", "lab-inf"].forEach(function (id) {
      bind(id, runReal);
    });
    ["lab-d0", "lab-growth", "lab-rint", "lab-primary", "lab-years"].forEach(function (id) {
      bind(id, runDebt);
    });
    runQty();
    runMult();
    runAbct();
    runReal();
    runDebt();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    if (typeof initForgeGate === "function") {
      var me = await initForgeGate({ requirePremium: true });
      if (!me) return;
    }
    init();
  });
})();
