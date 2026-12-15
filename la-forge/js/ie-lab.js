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

  /** Sim 4 — Refinancement entreprises */
  function runRefi() {
    var debt = num("lab-refi-debt", 100);
    var ebit = Math.max(0.01, num("lab-refi-ebit", 12));
    var cf = num("lab-refi-cf", 10);
    var rate = num("lab-refi-rate", 5) / 100;
    var years = Math.max(1, num("lab-refi-years", 5));
    var interest = debt * rate;
    var icr = ebit / interest;
    var result = cf - interest;
    var fragile = icr < 2 || result < 0;
    setText("lab-refi-int", interest.toFixed(2));
    setText("lab-refi-icr", icr.toFixed(2) + "x");
    setText("lab-refi-res", result.toFixed(2));
    setText("lab-refi-flag", fragile ? "Seuil de fragilité : OUI" : "Seuil de fragilité : non (schéma)");
    setText(
      "lab-refi-explain",
      "Charges d’intérêt ≈ " +
        interest.toFixed(2) +
        " ; ICR = EBIT/intérêts ≈ " +
        icr.toFixed(2) +
        "x ; cash-flow net simplifié ≈ " +
        result.toFixed(2) +
        ". Échéance moyenne " +
        years +
        " ans. Modèle pédagogique (pas de covenants ni amortissement détaillé)."
    );
  }

  /** Sim 5 — IS-LM stylisé : Y et i d'équilibre */
  function runIslm() {
    var G = num("lab-is-g", 10);
    var M = num("lab-lm-m", 100);
    // IS: Y = A + gG - b*i  ; LM: M/P = kY - h*i  → solve stylisé
    var A = 50;
    var g = 1.2;
    var b = 2;
    var k = 0.5;
    var h = 4;
    var P = 1;
    // From LM: i = (kY - M/P)/h
    // IS: Y = A + gG - b*(kY - M/P)/h
    // Y + (b k /h) Y = A + gG + (b/h)(M/P)
    var coef = b * k / h;
    var Y = (A + g * G + (b / h) * (M / P)) / (1 + coef);
    var i = (k * Y - M / P) / h;
    setText("lab-islm-y", Y.toFixed(2));
    setText("lab-islm-i", i.toFixed(2));
    setText(
      "lab-islm-explain",
      "Équilibre stylisé IS-LM : Y≈" +
        Y.toFixed(2) +
        ", i≈" +
        i.toFixed(2) +
        ". ↑G déplace IS (activité↑) ; ↑M déplace LM (taux↓ ceteris paribus). Trappe à liquidité et IS-MP modernes non modélisées ici."
    );
  }

  /** Sim 6 — Phillips court terme */
  function runPhillips() {
    var u = num("lab-ph-u", 5);
    var un = num("lab-ph-un", 4.5);
    var pie = num("lab-ph-pie", 2);
    var alpha = num("lab-ph-a", 0.5);
    var supply = num("lab-ph-shock", 0);
    var pi = pie - alpha * (u - un) + supply;
    setText("lab-ph-pi", pi.toFixed(2) + " %");
    setText(
      "lab-ph-explain",
      "π ≈ πᵉ − α(u−u*) + choc d’offre = " +
        pi.toFixed(2) +
        "%. Court terme seulement : à long terme, beaucoup de modèles ramènent u vers u* (NAIRU) si anticipations s’ajustent. Pas une loi empirique fixe."
    );
  }

  /** Sim 9 — Courbe des taux */
  function runCurve() {
    var y2 = num("lab-y2", 4.2);
    var y10 = num("lab-y10", 4.0);
    var y30 = num("lab-y30", 4.3);
    var slope = y10 - y2;
    var shape =
      slope < -0.15 ? "Inversion (2s10s)" : slope > 0.4 ? "Pentification" : "Aplatissement / neutre";
    var move2 = num("lab-dy2", 0);
    var move10 = num("lab-dy10", 0);
    var regime = "—";
    if (move2 < 0 && move10 < 0 && Math.abs(move10) > Math.abs(move2)) regime = "Bull steepening (schéma)";
    else if (move2 > 0 && move10 > 0 && move2 > move10) regime = "Bear flattening (schéma)";
    else if (move2 < 0 && move10 < 0 && Math.abs(move2) > Math.abs(move10)) regime = "Bull flattening (schéma)";
    else if (move2 > 0 && move10 > 0 && move10 > move2) regime = "Bear steepening (schéma)";
    setText("lab-curve-slope", slope.toFixed(2) + " pts");
    setText("lab-curve-shape", shape);
    setText("lab-curve-regime", regime);
    setText(
      "lab-curve-explain",
      "2s=" +
        y2.toFixed(2) +
        "% · 10s=" +
        y10.toFixed(2) +
        "% · 30s=" +
        y30.toFixed(2) +
        "%. Pente 10s−2s = " +
        slope.toFixed(2) +
        ". Une inversion est un indicateur avancé imparfait — pas un timer de marché."
    );
    var svg = el("lab-curve-svg");
    if (svg) {
      var pts = [
        [40, 160 - y2 * 18],
        [200, 160 - y10 * 18],
        [360, 160 - y30 * 18],
      ];
      svg.setAttribute(
        "points",
        pts
          .map(function (p) {
            return p[0] + "," + Math.max(20, Math.min(170, p[1]));
          })
          .join(" ")
      );
    }
  }

  /** Sim 10 — Matrice régimes */
  function runRegime() {
    var growth = num("lab-reg-g", 2);
    var infl = num("lab-reg-i", 2.5);
    var credit = num("lab-reg-c", 5);
    var emp = num("lab-reg-e", 4);
    var liq = num("lab-reg-l", 0);
    var label = "Transition / mixte";
    if (growth > 2 && infl >= 1.5 && infl <= 3 && credit < 8) label = "Goldilocks (hypothèse)";
    else if (growth > 2.5 && infl > 3.5) label = "Surchauffe / late-cycle (hypothèse)";
    else if (growth < 0.5 && infl > 3) label = "Stagflation (hypothèse)";
    else if (growth < 0 && infl < 1.5) label = "Récession désinflationniste (hypothèse)";
    else if (growth > 1.5 && infl < 1.2 && liq > 0) label = "Reflation douce / liquidité (hypothèse)";
    else if (credit > 10 && emp < 4) label = "Expansion créditée — vigilance ABCT (hypothèse)";
    setText("lab-reg-label", label);
    setText(
      "lab-reg-explain",
      "Diagnostic conditionnel : « " +
        label +
        " ». Croissance " +
        growth +
        "%, inflation " +
        infl +
        "%, crédit " +
        credit +
        ", chômage " +
        emp +
        "%, liquidité " +
        liq +
        ". Toujours confronter aux trois grilles (structurelle / conjoncturelle / monétaire) et définir des invalidations."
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
    ["lab-refi-debt", "lab-refi-ebit", "lab-refi-cf", "lab-refi-rate", "lab-refi-years"].forEach(
      function (id) {
        bind(id, runRefi);
      }
    );
    ["lab-is-g", "lab-lm-m"].forEach(function (id) {
      bind(id, runIslm);
    });
    ["lab-ph-u", "lab-ph-un", "lab-ph-pie", "lab-ph-a", "lab-ph-shock"].forEach(function (id) {
      bind(id, runPhillips);
    });
    ["lab-nom", "lab-inf"].forEach(function (id) {
      bind(id, runReal);
    });
    ["lab-d0", "lab-growth", "lab-rint", "lab-primary", "lab-years"].forEach(function (id) {
      bind(id, runDebt);
    });
    ["lab-y2", "lab-y10", "lab-y30", "lab-dy2", "lab-dy10"].forEach(function (id) {
      bind(id, runCurve);
    });
    ["lab-reg-g", "lab-reg-i", "lab-reg-c", "lab-reg-e", "lab-reg-l"].forEach(function (id) {
      bind(id, runRegime);
    });
    runQty();
    runMult();
    runAbct();
    runRefi();
    runIslm();
    runPhillips();
    runReal();
    runDebt();
    runCurve();
    runRegime();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    if (typeof initForgeGate === "function") {
      var me = await initForgeGate({ requirePremium: true });
      if (!me) return;
    }
    init();
  });
})();
