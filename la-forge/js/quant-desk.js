/**
 * TORINVEST QUANT DESK — scores pédagogiques (données simulées clairement labellisées).
 */
(function () {
  "use strict";

  /** Jeu pédagogique déterministe — PAS du temps réel */
  var SAMPLE = {
    asOf: "échantillon pédagogique (simulé)",
    assets: [
      { symbol: "XAUUSD", z: 0.8, volScore: 62, macro: 55, inter: 48, regime: "mixte" },
      { symbol: "DXY", z: -0.4, volScore: 40, macro: 58, inter: 52, regime: "risk-off léger" },
      { symbol: "EURUSD", z: 0.2, volScore: 45, macro: 50, inter: 51, regime: "range" },
      { symbol: "NDX", z: 1.1, volScore: 70, macro: 48, inter: 44, regime: "risk-on" },
      { symbol: "BTC", z: 1.6, volScore: 85, macro: 42, inter: 35, regime: "haute vol" },
      { symbol: "US10Y", z: -0.2, volScore: 38, macro: 60, inter: 57, regime: "taux stables" },
    ],
  };

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function render() {
    var root = document.getElementById("qa-desk-root");
    if (!root) return;
    var banner = document.getElementById("qa-desk-banner");
    if (banner) {
      banner.textContent =
        "Données SIMULÉES à but pédagogique — " +
        SAMPLE.asOf +
        ". Aucune cote live. Importez un CSV pour vos propres séries.";
    }
    var rows = SAMPLE.assets
      .map(function (a) {
        return (
          "<tr><td>" +
          esc(a.symbol) +
          "</td><td>" +
          a.z.toFixed(2) +
          "</td><td>" +
          a.volScore +
          "</td><td>" +
          a.macro +
          "</td><td>" +
          a.inter +
          "</td><td>" +
          esc(a.regime) +
          "</td></tr>"
        );
      })
      .join("");
    root.innerHTML =
      '<table class="qa-desk-table"><thead><tr>' +
      "<th>Actif</th><th>Z-score*</th><th>Vol score*</th><th>Macro*</th><th>Inter*</th><th>Régime*</th>" +
      "</tr></thead><tbody>" +
      rows +
      "</tbody></table>" +
      "<p class=\"qa-desk-foot\">* Scores fictifs normalisés 0–100 ou z simulé. Adapters de données réelles prévus (QUANT_ACADEMY_DATA_SOURCES.md).</p>" +
      '<div class="qa-desk-import"><label>Importer CSV pédagogique (symbol,value)<input type="file" id="qa-csv" accept=".csv,text/csv" /></label><pre id="qa-csv-out">—</pre></div>';

    var input = document.getElementById("qa-csv");
    if (input) {
      input.addEventListener("change", function () {
        var f = input.files && input.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var lines = String(reader.result || "")
            .trim()
            .split(/\r?\n/)
            .slice(0, 30);
          var vals = [];
          lines.forEach(function (line, i) {
            if (i === 0 && /symbol|value/i.test(line)) return;
            var parts = line.split(/[,;\t]/);
            var v = Number(parts[1] != null ? parts[1] : parts[0]);
            if (Number.isFinite(v)) vals.push(v);
          });
          var out = document.getElementById("qa-csv-out");
          if (!vals.length) {
            out.textContent = "Aucune valeur numérique lue.";
            return;
          }
          if (typeof QuantMath === "undefined") {
            out.textContent = "QuantMath manquant.";
            return;
          }
          var mu = QuantMath.mean(vals);
          var sig = QuantMath.stdDev(vals, 1);
          var last = vals[vals.length - 1];
          out.textContent =
            "n=" +
            vals.length +
            " · μ=" +
            mu.toFixed(6) +
            " · σ=" +
            sig.toFixed(6) +
            " · z(last)=" +
            QuantMath.zScore(last, mu, sig).toFixed(4) +
            "\n(Calcul local sur votre fichier — pas un flux marché.)";
        };
        reader.readAsText(f);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (typeof initForgeGate === "function") {
      initForgeGate({ requireLogin: true, requirePremium: false }).then(render);
    } else {
      render();
    }
  });
})();
