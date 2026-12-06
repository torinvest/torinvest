/**
 * TORINVEST QUANT LAB — simulateurs interactifs (calculs via QuantMath).
 */
(function () {
  "use strict";

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }

  function num(id, fallback) {
    var v = Number(document.getElementById(id).value);
    return Number.isFinite(v) ? v : fallback;
  }

  function setOut(id, text) {
    var o = document.getElementById(id);
    if (o) o.textContent = text;
  }

  function warn(msg) {
    return "⚠ " + msg;
  }

  function card(id, title, formula, fieldsHtml, compute) {
    var section = el("section", { class: "qa-sim", id: id });
    section.innerHTML =
      "<h2>" +
      title +
      "</h2><p class=\"qa-sim-formula\"><code>" +
      formula +
      "</code></p>" +
      fieldsHtml +
      '<div class="qa-sim-actions"><button type="button" class="btn btn-primary" data-run>Calculer</button>' +
      '<button type="button" class="btn btn-secondary" data-reset>Réinitialiser</button></div>' +
      '<pre class="qa-sim-out" id="' +
      id +
      '-out">—</pre>' +
      '<p class="qa-sim-limit">Limites : modèle pédagogique — pas un conseil financier. Entrées validées ; résultats déterministes.</p>';
    var defaults = {};
    section.querySelectorAll("input").forEach(function (inp) {
      defaults[inp.id] = inp.value;
    });
    section.querySelector("[data-run]").onclick = function () {
      try {
        compute();
      } catch (e) {
        setOut(id + "-out", warn(e.message || String(e)));
      }
    };
    section.querySelector("[data-reset]").onclick = function () {
      Object.keys(defaults).forEach(function (k) {
        var i = document.getElementById(k);
        if (i) i.value = defaults[k];
      });
      setOut(id + "-out", "—");
    };
    return section;
  }

  function field(id, label, value, step) {
    return (
      '<label class="qa-field">' +
      label +
      '<input id="' +
      id +
      '" type="number" step="' +
      (step || "any") +
      '" value="' +
      value +
      '" /></label>'
    );
  }

  function build() {
    var root = document.getElementById("qa-lab-root");
    if (!root || typeof QuantMath === "undefined") return;
    var M = QuantMath;
    root.innerHTML = "";

    root.appendChild(
      card(
        "sim-return",
        "1. Calculateur de rendements",
        "R=(P1-P0)/P0 ; r=ln(P1/P0) ; bps=10000·R",
        field("sr-p0", "P0", 2000) + field("sr-p1", "P1", 2060),
        function () {
          var R = M.simpleReturn(num("sr-p0"), num("sr-p1"));
          var r = M.logReturn(num("sr-p0"), num("sr-p1"));
          setOut(
            "sim-return-out",
            "R = " + (100 * R).toFixed(4) + " %\nr = " + r.toFixed(6) + "\nbps = " + M.toBps(R).toFixed(2)
          );
        }
      )
    );

    root.appendChild(
      card(
        "sim-compound",
        "2. Intérêts composés",
        "FV = PV·(1+r)^n",
        field("cp-pv", "PV", 1000) + field("cp-r", "r (décimal)", 0.05, "0.001") + field("cp-n", "n périodes", 3),
        function () {
          var fv = M.compoundFutureValue(num("cp-pv"), num("cp-r"), num("cp-n"));
          setOut("sim-compound-out", "FV = " + fv.toFixed(4));
        }
      )
    );

    root.appendChild(
      card(
        "sim-stats",
        "3. Moyenne & écart-type",
        "μ, σ (échantillon ddof=1)",
        '<label class="qa-field">Série (csv)<input id="st-series" type="text" value="0.01,-0.02,0.015,0.005,-0.01" /></label>',
        function () {
          var arr = document
            .getElementById("st-series")
            .value.split(/[,;\s]+/)
            .filter(Boolean)
            .map(Number);
          setOut(
            "sim-stats-out",
            "μ = " + M.mean(arr).toFixed(6) + "\nσ = " + M.stdDev(arr, 1).toFixed(6)
          );
        }
      )
    );

    root.appendChild(
      card(
        "sim-z",
        "4. Z-score",
        "z = (x-μ)/σ",
        field("z-x", "x", 1.02) + field("z-mu", "μ", 1) + field("z-sig", "σ", 0.02, "0.001"),
        function () {
          setOut("sim-z-out", "z = " + M.zScore(num("z-x"), num("z-mu"), num("z-sig")).toFixed(4));
        }
      )
    );

    root.appendChild(
      card(
        "sim-vol",
        "5. Volatilité annualisée",
        "σ_ann = σ_période · √N",
        '<label class="qa-field">Rendements csv<input id="vol-series" type="text" value="0.01,-0.02,0.015,0.005,-0.01,0.012" /></label>' +
          field("vol-n", "Périodes / an", 252),
        function () {
          var arr = document
            .getElementById("vol-series")
            .value.split(/[,;\s]+/)
            .filter(Boolean)
            .map(Number);
          setOut("sim-vol-out", "σ_ann = " + M.annualizedVol(arr, num("vol-n")).toFixed(6));
        }
      )
    );

    root.appendChild(
      card(
        "sim-corr",
        "6. Corrélation de Pearson",
        "ρ = Cov(x,y)/(σx σy)",
        '<label class="qa-field">X csv<input id="c-x" type="text" value="1,2,3,4,5" /></label>' +
          '<label class="qa-field">Y csv<input id="c-y" type="text" value="2,2,4,3,5" /></label>',
        function () {
          var xs = document.getElementById("c-x").value.split(/[,;\s]+/).filter(Boolean).map(Number);
          var ys = document.getElementById("c-y").value.split(/[,;\s]+/).filter(Boolean).map(Number);
          setOut("sim-corr-out", "ρ = " + M.pearsonCorrelation(xs, ys).toFixed(6));
        }
      )
    );

    root.appendChild(
      card(
        "sim-exp",
        "7. Espérance mathématique du trading",
        "E = p·W − (1−p)·L − coûts",
        field("e-p", "winrate p", 0.45, "0.01") +
          field("e-w", "gain W", 2) +
          field("e-l", "perte L", 1) +
          field("e-c", "coûts", 0.05, "0.01"),
        function () {
          var e = M.tradingExpectation(num("e-p"), num("e-w"), num("e-l"), num("e-c"));
          setOut(
            "sim-exp-out",
            "E = " + e.toFixed(4) + (e > 0 ? " (edge positif sur ces hypothèses)" : " (edge ≤ 0)")
          );
        }
      )
    );

    root.appendChild(
      card(
        "sim-kelly",
        "8. Critère de Kelly",
        "f* = p/a − (1−p)/b",
        field("k-p", "p", 0.55, "0.01") + field("k-b", "b (gain unitaire)", 1) + field("k-a", "a (perte unitaire)", 1),
        function () {
          var f = M.kellyFraction(num("k-p"), num("k-b"), num("k-a"));
          setOut(
            "sim-kelly-out",
            "f* = " +
              f.toFixed(4) +
              "\n" +
              warn("Kelly plein est souvent trop agressif — fractionner (ex. 1/4 Kelly) et stress-tester.")
          );
        }
      )
    );

    root.appendChild(
      card(
        "sim-size",
        "9. Position sizing",
        "Q = risque$ / |entrée − stop|",
        field("ps-r", "Risque $", 200) + field("ps-e", "Entrée", 2500) + field("ps-s", "Stop", 2480),
        function () {
          setOut("sim-size-out", "Q = " + M.positionSize(num("ps-r"), num("ps-e"), num("ps-s")).toFixed(4));
        }
      )
    );

    root.appendChild(
      card(
        "sim-mc",
        "10. Monte-Carlo (GBM pédagogique)",
        "S ← S·exp((μ−½σ²)+σZ) ; seed reproductible",
        field("mc-paths", "Trajectoires", 50) +
          field("mc-steps", "Pas", 30) +
          field("mc-mu", "μ", 0) +
          field("mc-sig", "σ", 0.02, "0.001") +
          field("mc-seed", "Seed", 42),
        function () {
          var paths = M.monteCarloPaths(num("mc-paths"), num("mc-steps"), num("mc-mu"), num("mc-sig"), num("mc-seed"));
          var finals = paths.map(function (p) {
            return p[p.length - 1];
          });
          var canvas = document.getElementById("mc-canvas");
          if (!canvas) {
            canvas = el("canvas", { id: "mc-canvas", width: "640", height: "220" });
            document.getElementById("sim-mc-out").after(canvas);
          }
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#0a0a10";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          paths.slice(0, 40).forEach(function (path) {
            ctx.beginPath();
            path.forEach(function (v, i) {
              var x = (i / (path.length - 1)) * (canvas.width - 10) + 5;
              var y = canvas.height / 2 - (v - 1) * 180;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
            ctx.strokeStyle = "rgba(255,180,0,0.35)";
            ctx.stroke();
          });
          setOut(
            "sim-mc-out",
            "Terminaux : μ≈" +
              M.mean(finals).toFixed(4) +
              " · min=" +
              Math.min.apply(null, finals).toFixed(4) +
              " · max=" +
              Math.max.apply(null, finals).toFixed(4) +
              "\nDonnées simulées (seed=" +
              num("mc-seed") +
              ") — pas du marché réel."
          );
        }
      )
    );

    root.appendChild(
      card(
        "sim-bs",
        "11. Black-Scholes call + Greeks (pédagogique)",
        "C = S N(d1) − K e^{-rT} N(d2)",
        field("bs-s", "S", 100) +
          field("bs-k", "K", 100) +
          field("bs-t", "T (années)", 0.5, "0.01") +
          field("bs-r", "r", 0.02, "0.001") +
          field("bs-sig", "σ", 0.2, "0.01"),
        function () {
          var o = M.blackScholesCall(num("bs-s"), num("bs-k"), num("bs-t"), num("bs-r"), num("bs-sig"));
          setOut(
            "sim-bs-out",
            "Call = " +
              o.call.toFixed(4) +
              "\nΔ = " +
              o.delta.toFixed(4) +
              " · Γ = " +
              o.gamma.toFixed(6) +
              "\nVega = " +
              o.vega.toFixed(4) +
              " · Θ ≈ " +
              o.theta.toFixed(4) +
              "\n" +
              warn("Hypothèses BS (lognormale, vol constante, etc.) rarement vraies sur marchés réels.")
          );
        }
      )
    );

    root.appendChild(
      card(
        "sim-dur",
        "12. Duration de Macaulay (obligation coupon annuel)",
        "D = Σ t·CF_t/(1+y)^t  / Prix",
        field("d-c", "Coupon rate", 0.05, "0.001") +
          field("d-y", "YTM", 0.05, "0.001") +
          field("d-n", "Maturité (ans)", 5) +
          field("d-f", "Nominal", 100),
        function () {
          var o = M.macaulayDuration(num("d-c"), num("d-y"), num("d-n"), num("d-f"));
          setOut(
            "sim-dur-out",
            "Prix ≈ " + o.price.toFixed(4) + "\nDuration Macaulay ≈ " + o.duration.toFixed(4) + " ans"
          );
        }
      )
    );

    var note = el(
      "p",
      { class: "qa-lab-note" },
      "Simulateurs v1 (12/25). Prochains : distributions, Bayes, régressions, matrice corrélation UI, ruin, courbe des taux, Markov, SMT lab, backtest lab, portefeuille, régimes, multifactoriel. Voir QUANT_ACADEMY_PROGRESS.md."
    );
    root.appendChild(note);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (typeof initForgeGate === "function") {
      initForgeGate({ requireLogin: true, requirePremium: false }).then(build);
    } else {
      build();
    }
  });
})();
