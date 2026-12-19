/**
 * MLF V1.0 — manuel, moteur de décision, score expérimental, journal.
 * Les données personnelles restent dans le navigateur. Aucun signal n’est produit.
 */
(function () {
  "use strict";

  var KEY = "torinvest-mlf-v1";
  var STATES = ["Non renseigné", "Validé", "Incertain", "Invalidé"];
  var GOLD = "#d4af5f";
  var INK = "#f4f1ea";
  var MUTED = "#b7bec9";
  var PANEL = "#10131a";

  function content() { return window.MLF_CONTENT; }

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); }
    catch (e) { return {}; }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function num(v) {
    var n = Number(String(v).replace(",", "."));
    return isFinite(n) ? n : null;
  }

  function stats(trades, kind) {
    var rows = trades.filter(function (t) { return t.kind === kind && num(t.resultR) != null; });
    if (!rows.length) return null;
    var rs = rows.map(function (t) { return num(t.resultR); });
    var wins = rs.filter(function (r) { return r > 0; });
    var losses = rs.filter(function (r) { return r < 0; });
    var sum = rs.reduce(function (a, b) { return a + b; }, 0);
    var grossWin = wins.reduce(function (a, b) { return a + b; }, 0);
    var grossLoss = Math.abs(losses.reduce(function (a, b) { return a + b; }, 0));
    var equity = 0;
    var peak = 0;
    var dd = 0;
    rs.forEach(function (r) {
      equity += r;
      if (equity > peak) peak = equity;
      dd = Math.min(dd, equity - peak);
    });
    return {
      n: rs.length,
      winRate: wins.length / rs.length,
      avgWin: wins.length ? grossWin / wins.length : null,
      avgLoss: losses.length ? losses.reduce(function (a, b) { return a + b; }, 0) / losses.length : null,
      expectancy: sum / rs.length,
      profitFactor: grossLoss ? grossWin / grossLoss : null,
      drawdown: dd
    };
  }

  function svgText(x, y, text, fill, size, anchor) {
    return '<text x="' + x + '" y="' + y + '" fill="' + (fill || MUTED) + '" text-anchor="' + (anchor || "start") + '" font-size="' + (size || 12) + '" font-family="system-ui,sans-serif">' + esc(text) + "</text>";
  }

  function svgBox(x, y, w, h, label, sub) {
    return '<g class="mlf-node"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + PANEL + '" stroke="' + GOLD + '" stroke-opacity="0.55"/>' +
      svgText(x + w / 2, y + (sub ? 22 : h / 2 + 4), label, INK, 12, "middle") +
      (sub ? svgText(x + w / 2, y + 40, sub, MUTED, 11, "middle") : "") +
      "</g>";
  }

  function svgArrow(x1, y1, x2, y2) {
    return '<line class="mlf-flowline" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + GOLD + '" stroke-width="1.6" marker-end="url(#mlf-arrow)"/>';
  }

  function schemaFrame(title, caption, body, height) {
    return '<figure class="mlf-schema"><figcaption><strong>' + esc(title) + "</strong><span>" + esc(caption) + "</span></figcaption>" +
      '<svg viewBox="0 0 720 ' + (height || 220) + '" role="img" aria-label="' + esc(title) + '">' +
      '<defs><marker id="mlf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="' + GOLD + '"/></marker></defs>' +
      body + '</svg><p class="mlf-schema-hint">Faites défiler le schéma</p></figure>';
  }

  function phaseSchema(id) {
    if (id === "p1") {
      var inputs = ["Croissance", "Inflation", "Emploi", "Conso.", "Invest.", "Budget", "Monétaire", "Taux"];
      var body = "";
      inputs.forEach(function (label, i) {
        var x = 16 + (i % 4) * 172;
        var y = 18 + Math.floor(i / 4) * 52;
        body += svgBox(x, y, 156, 40, label);
      });
      body += svgArrow(360, 122, 360, 148);
      ["Expansion", "Ralentis.", "Récession", "Reprise", "Désinfl.", "Stagflation"].forEach(function (label, i) {
        body += svgBox(16 + i * 116, 158, 108, 42, label);
      });
      return schemaFrame("Lecture datée du régime", "Les observations alimentent une fiche. Le régime peut être révisé.", body, 220);
    }
    if (id === "p2") {
      var body2 = svgBox(20, 24, 150, 48, "Banques centrales", "bilans et réserves");
      body2 += svgBox(196, 24, 150, 48, "Trésor US", "TGA et dette");
      body2 += svgBox(372, 24, 150, 48, "Repo", "RRP et SOFR");
      body2 += svgBox(548, 24, 150, 48, "Crédit", "financement");
      body2 += svgArrow(360, 84, 360, 112);
      body2 += svgBox(210, 118, 300, 46, "Conditions de liquidité");
      ["Accommodantes", "Restrictives", "Neutres", "Sous tension"].forEach(function (label, i) {
        body2 += svgBox(20 + i * 175, 178, 165, 40, label);
      });
      return schemaFrame("Faits, puis interprétation", "Une condition financière n’est pas un ordre.", body2, 236);
    }
    if (id === "p3") {
      var spokes = ["DXY", "Taux", "Taux réels", "Crédit", "VIX", "Actions", "Métaux", "Énergie", "Crypto", "Devises"];
      var body3 = '<circle cx="360" cy="118" r="46" fill="rgba(212,175,95,0.12)" stroke="' + GOLD + '"/>' + svgText(360, 114, "Lecture", INK, 13, "middle") + svgText(360, 132, "croisée", MUTED, 12, "middle");
      spokes.forEach(function (label, i) {
        var a = (-90 + i * 36) * Math.PI / 180;
        var x = 360 + Math.cos(a) * 150;
        var y = 118 + Math.sin(a) * 78;
        body3 += '<line class="mlf-flowline" x1="360" y1="118" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + GOLD + '" stroke-opacity="0.45"/>';
        body3 += svgBox(x - 42, y - 16, 84, 32, label);
      });
      return schemaFrame("Matrice intermarchés", "Une corrélation passée n’est pas une relation permanente.", body3, 230);
    }
    if (id === "p4") {
      var filters = ["Sensibilité", "Force rel.", "Volatilité", "Liquidité", "Catalyseurs", "Structure"];
      var body4 = "";
      filters.forEach(function (label, i) {
        body4 += svgBox(18 + i * 116, 28, 108, 44, label);
        if (i < filters.length - 1) body4 += svgArrow(126 + i * 116, 50, 134 + i * 116, 50);
      });
      body4 += svgArrow(360, 84, 360, 112);
      body4 += svgBox(70, 122, 170, 52, "Haussière");
      body4 += svgBox(275, 122, 170, 52, "Baissière");
      body4 += svgBox(480, 122, 170, 52, "Neutre");
      body4 += svgText(360, 198, "Confirmations et invalidations écrites", MUTED, 13, "middle");
      return schemaFrame("Filtre de sélection", "Un actif lisible n’est pas un actif sans risque.", body4, 216);
    }
    if (id === "p5") {
      var days = ["Lun", "Mar", "Mer", "Jeu", "Ven"];
      var body5 = '<line x1="40" y1="110" x2="680" y2="110" stroke="' + GOLD + '" stroke-opacity="0.4"/>';
      days.forEach(function (day, i) {
        var x = 70 + i * 130;
        body5 += '<circle cx="' + x + '" cy="110" r="7" fill="' + GOLD + '"/>';
        body5 += svgText(x, 88, day, INK, 13, "middle");
        body5 += svgBox(x - 52, 128, 104, 52, "Événement", "heure · actifs");
      });
      body5 += svgText(360, 36, "Calendrier de la semaine — consensus noté s’il existe", MUTED, 13, "middle");
      return schemaFrame("Catalyseurs datés", "Un consensus absent se note comme absent.", body5, 210);
    }
    if (id === "p6") {
      var body6 = svgBox(30, 28, 150, 48, "Contexte");
      body6 += svgArrow(180, 52, 210, 52);
      body6 += svgBox(210, 28, 150, 48, "Catalyseur");
      body6 += svgArrow(360, 52, 390, 52);
      body6 += svgBox(390, 28, 150, 48, "Biais");
      body6 += svgArrow(540, 52, 570, 52);
      body6 += svgBox(570, 28, 120, 48, "Horizon");
      body6 += svgBox(80, 120, 240, 56, "Zones de prix", "scénario écrit avant l’entrée");
      body6 += svgBox(400, 120, 240, 56, "Invalidation", "et scénario alternatif");
      body6 += svgArrow(320, 148, 400, 148);
      return schemaFrame("Scénario avant l’entrée", "Une hypothèse macro n’autorise pas, à elle seule, une exécution.", body6, 200);
    }
    if (id === "p7") {
      var tf = [["Weekly / Daily", "contexte"], ["H4 / H1", "structure"], ["M15", "validation"], ["M5", "setup"], ["M1", "précision"]];
      var body7 = "";
      tf.forEach(function (row, i) {
        var w = 520 - i * 70;
        var x = (720 - w) / 2;
        body7 += svgBox(x, 16 + i * 40, w, 34, row[0] + " — " + row[1]);
      });
      return schemaFrame("Carte des unités de temps", "Les pools de liquidité sont inférés du prix, pas du carnet.", body7, 220);
    }
    if (id === "p8") {
      var proto = ["Compatibles", "Obligatoires", "Déclencheur", "Invalidation", "Abstention", "Fiche datée"];
      var body8 = "";
      proto.forEach(function (label, i) {
        body8 += svgBox(24 + (i % 3) * 232, 28 + Math.floor(i / 3) * 90, 210, 64, label, i === 2 ? "à valider" : "écrit avant");
      });
      return schemaFrame("Protocole versionné", "Un setup décrit une séquence à tester. Il ne garantit aucun résultat.", body8, 210);
    }
    if (id === "p9") {
      var body9 = svgBox(30, 36, 140, 52, "Capital");
      body9 += svgText(186, 68, "×", GOLD, 20, "middle");
      body9 += svgBox(206, 36, 140, 52, "Risque %");
      body9 += svgText(362, 68, "/", GOLD, 20, "middle");
      body9 += svgBox(382, 36, 140, 52, "Stop");
      body9 += svgText(538, 68, "×", GOLD, 20, "middle");
      body9 += svgBox(556, 36, 140, 52, "Point");
      body9 += svgArrow(360, 100, 360, 128);
      body9 += svgBox(230, 136, 260, 52, "Taille indicative");
      body9 += svgText(360, 210, "Compte personnel et prop firm restent distincts", MUTED, 13, "middle");
      return schemaFrame("Contrôle avant exécution", "Aucun pourcentage n’est imposé. Les plafonds appartiennent au membre.", body9, 228);
    }
    var body10 = svgBox(30, 40, 190, 70, "Backtest", "séparé");
    body10 += svgBox(265, 40, 190, 70, "Forward test", "séparé");
    body10 += svgBox(500, 40, 190, 70, "Trading réel", "séparé");
    body10 += svgArrow(125, 118, 300, 150);
    body10 += svgArrow(360, 118, 360, 150);
    body10 += svgArrow(595, 118, 420, 150);
    body10 += svgBox(210, 158, 300, 48, "Statistiques seulement si trades");
    return schemaFrame("Trois journaux", "Aucun historique fictif n’est préchargé.", body10, 226);
  }

  function setupSchema() {
    var steps = ["Zone", "Sweep", "Reclaim", "Déplacement", "Confirmation"];
    var body = "";
    steps.forEach(function (label, i) {
      body += svgBox(18 + i * 142, 70, 124, 52, label);
      if (i < steps.length - 1) body += svgArrow(142 + i * 142, 96, 160 + i * 142, 96);
    });
    body += svgText(360, 40, "Séquence pédagogique — aucun graphique réel dans V1.0", MUTED, 13, "middle");
    body += svgText(360, 156, "Sweep sans reclaim, ou reclaim contre le scénario : séquence incomplète", MUTED, 12, "middle");
    return schemaFrame("MLF-01, lecture de la séquence", "Le déclencheur exact reste à valider.", body, 180);
  }

  function weightWheel(weights) {
    var total = weights.reduce(function (a, w) { return a + Number(w.weight || 0); }, 0) || 1;
    var r = 54;
    var c = 2 * Math.PI * r;
    var offset = 0;
    var colors = ["#d4af5f", "#e0c07a", "#c4923a", "#f0d7a2", "#b8893a", "#8a6a2f", "#f4e4bc"];
    var arcs = weights.map(function (w, i) {
      var len = (Number(w.weight || 0) / total) * c;
      var dash = '<circle cx="80" cy="80" r="' + r + '" fill="none" stroke="' + colors[i % colors.length] + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + " " + (c - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 80 80)"/>';
      offset += len;
      return dash;
    }).join("");
    return '<div class="mlf-wheel"><svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="54" fill="none" stroke="#1c212b" stroke-width="16"/>' + arcs +
      '<text x="80" y="76" text-anchor="middle" fill="#f4f1ea" font-size="18">100</text><text x="80" y="94" text-anchor="middle" fill="#b7bec9" font-size="11">points</text></svg>' +
      '<ul>' + weights.map(function (w) { return "<li><b>" + esc(w.weight) + "</b> " + esc(w.label) + "</li>"; }).join("") + "</ul></div>";
  }

  function bootMlf() {
    var root = document.getElementById("mlf-root");
    var data = load();
    data.journal = data.journal || [];
    data.watchlist = data.watchlist || [];
    data.catalysts = data.catalysts || [];
    data.scenarios = data.scenarios || [];
    data.gates = data.gates || content().gates.map(function () { return "Non renseigné"; });
    data.weights = data.weights || content().weights.map(function (w) { return w.weight; });
    data.notes = data.notes || content().weights.map(function () { return ""; });
    data.scores = data.scores || content().weights.map(function () { return ""; });
    var tab = "bord";
    var phaseIndex = 0;
    var boardView = "semaine";

    function persist() { save(data); }

    function render() {
      var html = '<nav class="mlf-tabs" aria-label="Parcours MLF">';
      [["bord", "01", "Tableau"], ["manuel", "02", "Phases"], ["setup", "03", "Setup"], ["moteur", "04", "Portes"], ["score", "05", "Score"], ["risque", "06", "Risque"], ["journal", "07", "Journal"], ["docs", "08", "Docs"]].forEach(function (item) {
        html += '<button type="button" class="mlf-tab' + (tab === item[0] ? " is-on" : "") + '" data-tab="' + item[0] + '"><span>' + item[1] + "</span>" + item[2] + "</button>";
      });
      html += "</nav>";
      if (tab === "bord" || tab === "manuel") html += phaseRail();
      if (tab === "bord") html += board();
      if (tab === "manuel") html += manual();
      if (tab === "setup") html += setup();
      if (tab === "moteur") html += engine();
      if (tab === "score") html += score();
      if (tab === "risque") html += risk();
      if (tab === "journal") html += journal();
      if (tab === "docs") html += docs();
      root.innerHTML = html;
      root.querySelectorAll("[data-tab]").forEach(function (btn) {
        btn.addEventListener("click", function () { tab = btn.getAttribute("data-tab"); render(); });
      });
      root.querySelectorAll("[data-phase]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          phaseIndex = Number(btn.getAttribute("data-phase"));
          tab = "manuel";
          render();
        });
      });
      root.querySelectorAll("[data-board]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          boardView = btn.getAttribute("data-board");
          tab = "bord";
          render();
        });
      });
      bind();
    }

    function phaseRail() {
      var html = '<div class="mlf-rail" aria-label="Chaîne des dix phases">';
      content().phases.forEach(function (p, i) {
        html += '<button type="button" class="mlf-rail-node' + (tab === "manuel" && phaseIndex === i ? " is-on" : "") + '" data-phase="' + i + '"><b>' + (i + 1) + "</b><span>" + esc(p.title.replace(/^Phase \d+ — /, "")) + "</span></button>";
      });
      html += "</div>";
      return html;
    }

    function board() {
      var tiles = [
        ["semaine", "Semaine", data.weekContext ? "1" : "0"],
        ["watch", "Watchlist", String(data.watchlist.length)],
        ["cata", "Catalyseurs", String(data.catalysts.length)],
        ["scen", "Scénarios", String(data.scenarios.length)],
        ["journal", "Journal", String(data.journal.length)]
      ];
      var html = '<section class="mlf-board">';
      html += '<div class="mlf-tiles">' + tiles.map(function (t) {
        if (t[0] === "journal") return '<button type="button" class="mlf-tile" data-tab="journal"><strong>' + t[2] + "</strong><span>" + t[1] + "</span></button>";
        return '<button type="button" class="mlf-tile' + (boardView === t[0] ? " is-on" : "") + '" data-board="' + t[0] + '"><strong>' + t[2] + "</strong><span>" + t[1] + "</span></button>";
      }).join("") + "</div>";
      html += '<div class="mlf-gate-strip" aria-label="État des sept portes">' + data.gates.map(function (g, i) {
        return '<button type="button" class="mlf-dot is-' + stateClass(g) + '" data-tab="moteur" title="' + esc(content().gates[i]) + '">' + (i + 1) + "</button>";
      }).join("") + "</div>";
      if (boardView === "semaine") {
        html += '<section class="mlf-panel"><h2>Contexte de la semaine</h2>' +
          '<p class="mlf-lead">' + esc(data.weekContext || "Pas encore renseigné") + "</p>" +
          '<label>Contexte macroéconomique hebdomadaire<textarea id="mlf-week" rows="4">' + esc(data.weekContext || "") + "</textarea></label>" +
          '<p class="mlf-muted">Les analyses restent sur cet appareil. Le journal sert ensuite à les confronter aux mouvements observés.</p></section>';
      }
      if (boardView === "watch") {
        html += '<section class="mlf-panel"><h2>Watchlist</h2>' + field("w-asset", "Actif", "") +
          '<div class="mlf-hyp"><label>Hypothèse haussière<textarea id="mlf-w-bull" rows="3"></textarea></label>' +
          '<label>Hypothèse baissière<textarea id="mlf-w-bear" rows="3"></textarea></label>' +
          '<label>Scénario neutre<textarea id="mlf-w-neutral" rows="3"></textarea></label></div>' +
          '<div class="mlf-hyp"><label>Confirmation<textarea id="mlf-w-confirm" rows="2"></textarea></label>' +
          '<label>Invalidation<textarea id="mlf-w-invalid" rows="2"></textarea></label></div>' +
          '<button type="button" class="btn btn-secondary" id="mlf-w-add">Ajouter à la watchlist</button>' +
          '<div class="mlf-cards">' + data.watchlist.map(function (w) {
            return '<article class="mlf-mini"><strong>' + esc(w.asset || "Actif") + "</strong><span>Hausse : " + esc(w.bull || "—") + "</span><span>Baisse : " + esc(w.bear || "—") + "</span><span>Invalidation : " + esc(w.invalid || "—") + "</span></article>";
          }).join("") + "</div></section>";
      }
      if (boardView === "cata") {
        html += '<section class="mlf-panel"><h2>Catalyseurs</h2><div class="mlf-form-grid">' +
          field("c-when", "Date et heure", "") +
          field("c-name", "Événement", "") +
          field("c-assets", "Actifs concernés", "") +
          field("c-consensus", "Consensus si disponible", "") +
          '</div><button type="button" class="btn btn-secondary" id="mlf-c-add">Ajouter au calendrier</button>' +
          '<div class="mlf-cards">' + data.catalysts.map(function (c) {
            return '<article class="mlf-mini"><strong>' + esc(c.name || "Événement") + "</strong><span>" + esc(c.when) + "</span><span>" + esc(c.assets) + "</span><span>Consensus : " + esc(c.consensus || "absent") + "</span></article>";
          }).join("") + "</div></section>";
      }
      if (boardView === "scen") {
        html += '<section class="mlf-panel"><h2>Scénarios</h2>' +
          field("s-asset", "Actif", "") +
          '<label>Biais et zones<textarea id="mlf-s-text" rows="3"></textarea></label>' +
          field("s-invalid", "Invalidation", "") +
          '<button type="button" class="btn btn-secondary" id="mlf-s-add">Enregistrer le scénario</button>' +
          '<div class="mlf-cards">' + data.scenarios.map(function (s) {
            return '<article class="mlf-mini"><strong>' + esc(s.asset || "Scénario") + "</strong><span>" + esc(s.text) + "</span><span>Invalidation : " + esc(s.invalid || "—") + "</span></article>";
          }).join("") + "</div></section>";
      }
      html += "</section>";
      return html;
    }

    function stateClass(state) {
      if (state === "Validé") return "ok";
      if (state === "Incertain") return "wait";
      if (state === "Invalidé") return "bad";
      return "idle";
    }

    function manual() {
      var p = content().phases[phaseIndex] || content().phases[0];
      var html = '<article class="mlf-panel mlf-phase">';
      html += '<p class="mlf-kicker">Phase ' + (phaseIndex + 1) + " / 10</p>";
      html += "<h2>" + esc(p.title) + "</h2>";
      html += phaseSchema(p.id);
      html += '<div class="mlf-study">' + p.study.map(function (s, i) {
        return '<div class="mlf-study-card" style="animation-delay:' + (i * 35) + 'ms"><b>' + String(i + 1).padStart(2, "0") + "</b><span>" + esc(s) + "</span></div>";
      }).join("") + "</div>";
      if (p.regimes.length) {
        html += '<div class="mlf-regimes">' + p.regimes.map(function (r) { return "<b>" + esc(r) + "</b>"; }).join("") + "</div>";
      }
      html += '<div class="mlf-split"><div class="mlf-mini"><strong>Livrable</strong><span>' + esc(p.deliverable) + '</span></div><div class="mlf-mini mlf-warn"><strong>À retenir</strong><span>' + esc(p.note) + "</span></div></div>";
      html += '<div class="mlf-pager"><button type="button" class="btn btn-secondary" data-phase="' + Math.max(0, phaseIndex - 1) + '">Phase précédente</button>';
      html += '<button type="button" class="btn btn-primary" data-phase="' + Math.min(content().phases.length - 1, phaseIndex + 1) + '">Phase suivante</button></div>';
      html += "</article>";
      return html;
    }

    function setup() {
      var s = content().setup;
      var html = '<article class="mlf-panel"><p class="mlf-kicker">' + esc(s.version) + "</p><h2>" + esc(s.id + " — " + s.name) + "</h2>";
      html += setupSchema();
      html += '<ol class="mlf-flow">';
      s.sequence.forEach(function (step, i) {
        html += '<li style="animation-delay:' + (i * 50) + 'ms"><b>' + (i + 1) + "</b><span>" + esc(step) + "</span></li>";
      });
      html += "</ol><div class=\"mlf-grid\">";
      [["Compatibles", s.compatible], ["Obligatoires", s.mandatory], ["Facultatives", s.optional], ["Déclencheur", s.trigger], ["Invalidation avant", s.invalidationBefore], ["Invalidation après", s.invalidationAfter], ["Gestion", s.management], ["Abstention", s.abstention], ["Exemples", s.examples], ["Contre-exemples", s.counterexamples], ["Tests", s.tests]].forEach(function (row) {
        html += '<div class="mlf-mini"><strong>' + esc(row[0]) + "</strong><span>" + esc(row[1]) + "</span></div>";
      });
      html += "</div></article>";
      return html;
    }

    function engine() {
      var blocked = data.gates.indexOf("Invalidé") !== -1;
      var complete = !blocked && data.gates.every(function (g) { return g === "Validé"; });
      var html = '<section class="mlf-panel"><h2>MLF Decision Engine</h2><p class="mlf-warn">Assistant de discipline. Il ne fournit aucun signal.</p>';
      html += '<div class="mlf-corridor" aria-hidden="true">' + data.gates.map(function (g, i) {
        return '<span class="mlf-corridor-step is-' + stateClass(g) + '">' + (i + 1) + "</span>";
      }).join('<i></i>') + "</div>";
      html += '<div class="mlf-gates">';
      content().gates.forEach(function (label, i) {
        html += '<div class="mlf-gate is-' + stateClass(data.gates[i]) + '"><span class="mlf-gate-num">' + (i + 1) + "</span><div><strong>" + esc(label) + '</strong><select data-gate="' + i + '">';
        STATES.forEach(function (st) {
          html += '<option' + (data.gates[i] === st ? " selected" : "") + ">" + st + "</option>";
        });
        html += "</select></div></div>";
      });
      html += "</div>";
      html += "<p>Conditions propres au setup MLF-01 : la séquence doit être complète, et l’invalidation doit être écrite avant l’entrée.</p>";
      if (blocked) html += '<p class="mlf-bad">Une condition obligatoire est invalidée. Le processus ne peut pas être marqué complet.</p>';
      else if (complete) html += '<p class="mlf-ok">Les sept portes sont validées. Cela ne constitue pas une autorisation de performance.</p>';
      else html += "<p>Processus incomplet.</p>";
      html += "</section>";
      return html;
    }

    function score() {
      var totalW = data.weights.reduce(function (a, b) { return a + Number(b || 0); }, 0);
      var blocked = data.gates.indexOf("Invalidé") !== -1;
      var weighted = 0;
      var ready = data.scores.every(function (s, i) { return s !== "" && data.notes[i]; });
      if (ready && totalW) {
        data.scores.forEach(function (s, i) { weighted += Number(s) * Number(data.weights[i] || 0); });
        weighted = weighted / totalW;
      }
      var html = '<section class="mlf-panel"><h2>Score de convergence expérimental</h2>';
      html += '<p class="mlf-warn">Mesure expérimentale de convergence analytique. Ce n’est pas une probabilité de réussite. Les pondérations pourront évoluer avec les résultats statistiques.</p>';
      html += weightWheel(content().weights.map(function (w, i) { return { label: w.label, weight: data.weights[i] }; }));
      content().weights.forEach(function (w, i) {
        var note = Number(data.scores[i] || 0);
        html += '<div class="mlf-score-row"><div class="mlf-score-head"><strong>' + esc(w.label) + "</strong><span>" + esc(data.weights[i]) + " %</span></div>";
        html += '<div class="mlf-bar"><i style="width:' + Math.max(0, Math.min(100, note * 10)) + '%"></i></div>';
        html += '<div class="mlf-score-inputs"><label>Poids <input data-weight="' + i + '" type="number" min="0" value="' + esc(data.weights[i]) + '" /></label>';
        html += '<label>Note 0 à 10 <input data-score="' + i + '" type="number" min="0" max="10" value="' + esc(data.scores[i]) + '" /></label></div>';
        html += '<label>Justification écrite <textarea data-note="' + i + '" rows="2">' + esc(data.notes[i]) + "</textarea></label></div>";
      });
      if (blocked) html += '<p class="mlf-bad">Une porte invalidée bloque le processus. Une note élevée ne compense pas cette invalidation.</p>';
      else if (!ready) html += "<p>Chaque variable demande une note et une justification.</p>";
      else html += '<p class="mlf-score-total">Score expérimental : <strong>' + weighted.toFixed(1) + " / 10</strong></p>";
      html += "</section>";
      return html;
    }

    function risk() {
      var r = data.risk || {};
      return '<section class="mlf-panel"><h2>Gestion du risque</h2>' + phaseSchema("p9") + '<div class="mlf-form-grid">' +
        '<label>Type de compte<select id="mlf-account"><option' + (r.account !== "prop" ? " selected" : "") + ' value="perso">Compte personnel</option><option value="prop"' + (r.account === "prop" ? " selected" : "") + ">Prop firm</option></select></label>" +
        field("capital", "Capital disponible", r.capital) +
        field("riskPct", "Risque maximum par position (%)", r.riskPct) +
        field("stop", "Distance du stop", r.stop) +
        field("point", "Valeur du point", r.point) +
        field("exposure", "Exposition cumulée déjà prise", r.exposure) +
        field("daily", "Perte maximale journalière", r.daily) +
        field("weekly", "Perte maximale hebdomadaire", r.weekly) +
        field("slip", "Risque de slippage estimé", r.slip) +
        field("fees", "Frais et commissions", r.fees) +
        '</div><p class="mlf-muted">Corrélation et risque événementiel se notent dans le scénario. Aucun plafond n’est prérempli.</p>' +
        '<p id="mlf-size" class="mlf-size"></p></section>';
    }

    function field(id, label, value) {
      return "<label>" + label + '<input id="mlf-' + id + '" value="' + esc(value || "") + '" /></label>';
    }

    function journal() {
      var html = '<section class="mlf-panel"><h2>Journal</h2><div class="mlf-form-grid">' +
        field("j-date", "Date", "") +
        field("j-asset", "Actif", "") +
        field("j-session", "Session", "") +
        field("j-regime", "Régime macroéconomique", "") +
        '<label>Scénario initial<textarea id="mlf-j-scenario" rows="2"></textarea></label>' +
        field("j-setup", "Setup", "MLF-01") +
        field("j-risk", "Risque initial", "") +
        field("j-r", "Résultat en R", "") +
        field("j-fees", "Frais", "") +
        '<label>Type<select id="mlf-j-kind"><option value="backtest">Backtest</option><option value="forward">Forward test</option><option value="reel">Trading réel</option></select></label>' +
        '<label>Respect du processus<select id="mlf-j-process"><option>Oui</option><option>Non</option></select></label>' +
        '<label>Erreurs<textarea id="mlf-j-errors" rows="2"></textarea></label>' +
        '<label>Enseignements<textarea id="mlf-j-lesson" rows="2"></textarea></label>' +
        '<label>Capture avant<input id="mlf-j-before" type="file" accept="image/*" /></label>' +
        '<label>Capture après<input id="mlf-j-after" type="file" accept="image/*" /></label></div>' +
        '<button type="button" class="btn btn-primary" id="mlf-j-add">Enregistrer</button>' +
        '<p class="mlf-muted">Les captures restent sur cet appareil. Une image trop lourde est refusée.</p></section>';
      html += '<div class="mlf-grid">';
      ["backtest", "forward", "reel"].forEach(function (kind) {
        var s = stats(data.journal, kind);
        html += '<section class="mlf-mini"><strong>' + kind + "</strong>";
        if (!s) html += "<span>Aucun trade enregistré. Aucune statistique n’est affichée.</span>";
        else {
          html += "<span>Trades : " + s.n + " · Win rate : " + (s.winRate * 100).toFixed(1) + " %</span>";
          html += "<span>Gain moyen : " + fmt(s.avgWin) + " · Perte moyenne : " + fmt(s.avgLoss) + "</span>";
          html += "<span>Espérance : " + fmt(s.expectancy) + " · Profit factor : " + fmt(s.profitFactor) + " · Drawdown : " + fmt(s.drawdown) + " R</span>";
        }
        html += "</section>";
      });
      html += "</div>";
      html += '<section class="mlf-panel"><h3>Historique</h3><div class="mlf-cards">';
      if (!data.journal.length) html += "<p>Journal vide.</p>";
      data.journal.slice().reverse().forEach(function (t) {
        html += '<article class="mlf-mini"><strong>' + esc(t.date || "Sans date") + " · " + esc(t.asset || "Actif") + "</strong><span>" + esc(t.kind) + " · " + esc(t.resultR) + " R · " + esc(t.setup) + "</span></article>";
      });
      html += "</div></section>";
      return html;
    }

    function fmt(v) { return v == null ? "—" : Number(v).toFixed(2); }

    function docs() {
      return '<section class="mlf-panel"><h2>Documentation V1.0</h2><div class="mlf-study">' +
        content().docs.map(function (d, i) { return '<div class="mlf-study-card"><b>' + String(i + 1).padStart(2, "0") + "</b><span>" + esc(d) + "</span></div>"; }).join("") +
        "</div><p>Version en cours : " + esc(content().version) + ". Les évolutions de règles se font dans le fichier de contenu, sans réécrire l’application.</p>" +
        "<p>Les registres d’hypothèses et de résultats se remplissent avec vos analyses. Ils ne contiennent aucun résultat préchargé.</p></section>";
    }

    function bind() {
      var week = document.getElementById("mlf-week");
      if (week) week.addEventListener("change", function () { data.weekContext = week.value; persist(); render(); });
      var wAdd = document.getElementById("mlf-w-add");
      if (wAdd) wAdd.addEventListener("click", function () {
        data.watchlist.push({
          asset: document.getElementById("mlf-w-asset").value,
          bull: document.getElementById("mlf-w-bull").value,
          bear: document.getElementById("mlf-w-bear").value,
          neutral: document.getElementById("mlf-w-neutral").value,
          confirm: document.getElementById("mlf-w-confirm").value,
          invalid: document.getElementById("mlf-w-invalid").value
        });
        persist();
        render();
      });
      var cAdd = document.getElementById("mlf-c-add");
      if (cAdd) cAdd.addEventListener("click", function () {
        data.catalysts.push({
          when: document.getElementById("mlf-c-when").value,
          name: document.getElementById("mlf-c-name").value,
          assets: document.getElementById("mlf-c-assets").value,
          consensus: document.getElementById("mlf-c-consensus").value
        });
        persist();
        render();
      });
      var sAdd = document.getElementById("mlf-s-add");
      if (sAdd) sAdd.addEventListener("click", function () {
        data.scenarios.push({
          asset: document.getElementById("mlf-s-asset").value,
          text: document.getElementById("mlf-s-text").value,
          invalid: document.getElementById("mlf-s-invalid").value
        });
        persist();
        render();
      });
      root.querySelectorAll("[data-gate]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          data.gates[Number(sel.getAttribute("data-gate"))] = sel.value;
          persist();
          render();
        });
      });
      root.querySelectorAll("[data-weight]").forEach(function (input) {
        input.addEventListener("change", function () {
          data.weights[Number(input.getAttribute("data-weight"))] = Number(input.value || 0);
          persist();
          render();
        });
      });
      root.querySelectorAll("[data-score]").forEach(function (input) {
        input.addEventListener("change", function () {
          data.scores[Number(input.getAttribute("data-score"))] = input.value;
          persist();
          render();
        });
      });
      root.querySelectorAll("[data-note]").forEach(function (input) {
        input.addEventListener("change", function () {
          data.notes[Number(input.getAttribute("data-note"))] = input.value;
          persist();
          render();
        });
      });
      var account = document.getElementById("mlf-account");
      if (account) {
        ["capital", "riskPct", "stop", "point", "exposure", "daily", "weekly", "slip", "fees"].forEach(function (id) {
          var el = document.getElementById("mlf-" + id);
          if (!el) return;
          el.addEventListener("change", function () {
            data.risk = data.risk || {};
            data.risk.account = account.value;
            data.risk[id] = el.value;
            persist();
            showSize();
          });
        });
        account.addEventListener("change", function () {
          data.risk = data.risk || {};
          data.risk.account = account.value;
          persist();
        });
        showSize();
      }
      var add = document.getElementById("mlf-j-add");
      if (add) add.addEventListener("click", addTrade);
    }

    function showSize() {
      var out = document.getElementById("mlf-size");
      if (!out) return;
      var r = data.risk || {};
      var capital = num(r.capital);
      var pct = num(r.riskPct);
      var stop = num(r.stop);
      var point = num(r.point);
      if (capital == null || pct == null || stop == null || point == null || stop === 0 || point === 0) {
        out.textContent = "Taille non calculée : capital, risque, distance du stop et valeur du point doivent être renseignés.";
        return;
      }
      var size = (capital * pct / 100) / (stop * point);
      out.textContent = "Taille indicative : " + size.toFixed(4) + ". Vérifier aussi l’exposition cumulée, le slippage et les frais.";
    }

    function readFile(input) {
      return new Promise(function (resolve) {
        var file = input && input.files && input.files[0];
        if (!file) return resolve("");
        if (file.size > 400000) return resolve("trop-lourd");
        var reader = new FileReader();
        reader.onload = function () { resolve(String(reader.result || "")); };
        reader.readAsDataURL(file);
      });
    }

    function addTrade() {
      Promise.all([
        readFile(document.getElementById("mlf-j-before")),
        readFile(document.getElementById("mlf-j-after"))
      ]).then(function (shots) {
        if (shots[0] === "trop-lourd" || shots[1] === "trop-lourd") {
          alert("Capture trop lourde. Utiliser une image de moins de 400 Ko.");
          return;
        }
        data.journal.push({
          date: document.getElementById("mlf-j-date").value,
          asset: document.getElementById("mlf-j-asset").value,
          session: document.getElementById("mlf-j-session").value,
          regime: document.getElementById("mlf-j-regime").value,
          scenario: document.getElementById("mlf-j-scenario").value,
          setup: document.getElementById("mlf-j-setup").value,
          risk: document.getElementById("mlf-j-risk").value,
          resultR: document.getElementById("mlf-j-r").value,
          fees: document.getElementById("mlf-j-fees").value,
          kind: document.getElementById("mlf-j-kind").value,
          process: document.getElementById("mlf-j-process").value,
          errors: document.getElementById("mlf-j-errors").value,
          lesson: document.getElementById("mlf-j-lesson").value,
          before: shots[0],
          after: shots[1]
        });
        persist();
        render();
      });
    }

    render();
  }

  window.bootMlf = bootMlf;
})();
