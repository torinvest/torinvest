/**
 * MLF V1.0 — manuel, moteur de décision, score expérimental, journal.
 * Les données personnelles restent dans le navigateur. Aucun signal n’est produit.
 */
(function () {
  "use strict";

  var KEY = "torinvest-mlf-v1";
  var STATES = ["Non renseigné", "Validé", "Incertain", "Invalidé"];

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

    function persist() { save(data); }

    function render() {
      var html = '<div class="mlf-tabs">';
      [["bord", "Tableau de bord"], ["manuel", "Manuel"], ["setup", "Setup MLF-01"], ["moteur", "Decision Engine"], ["score", "Convergence"], ["risque", "Risque"], ["journal", "Journal"], ["docs", "Documentation"]].forEach(function (item) {
        html += '<button type="button" class="btn ' + (tab === item[0] ? "btn-primary" : "btn-secondary") + '" data-tab="' + item[0] + '">' + item[1] + "</button>";
      });
      html += "</div>";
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
      bind();
    }

    function board() {
      return '<section class="mlf-panel"><h2>Tableau de bord</h2>' +
        "<p>Contexte de la semaine : " + esc(data.weekContext || "non renseigné") + "</p>" +
        "<p>Watchlist : " + data.watchlist.length + " · Catalyseurs : " + data.catalysts.length + " · Scénarios : " + data.scenarios.length + " · Journal : " + data.journal.length + "</p>" +
        '<label>Contexte macroéconomique hebdomadaire<textarea id="mlf-week" rows="3">' + esc(data.weekContext || "") + "</textarea></label>" +
        '<p class="mlf-muted">Les analyses sont historisées sur cet appareil. Le journal permet ensuite de les comparer aux mouvements observés.</p>' +
        "<h3>Watchlist</h3>" +
        field("w-asset", "Actif", "") +
        '<label>Hypothèse haussière<textarea id="mlf-w-bull" rows="2"></textarea></label>' +
        '<label>Hypothèse baissière<textarea id="mlf-w-bear" rows="2"></textarea></label>' +
        '<label>Scénario neutre<textarea id="mlf-w-neutral" rows="2"></textarea></label>' +
        '<label>Confirmation<textarea id="mlf-w-confirm" rows="2"></textarea></label>' +
        '<label>Invalidation<textarea id="mlf-w-invalid" rows="2"></textarea></label>' +
        '<button type="button" class="btn btn-secondary" id="mlf-w-add">Ajouter à la watchlist</button>' +
        data.watchlist.map(function (w) { return "<p>" + esc(w.asset) + " · invalidation : " + esc(w.invalid) + "</p>"; }).join("") +
        "<h3>Catalyseurs</h3>" +
        field("c-when", "Date et heure", "") +
        field("c-name", "Événement", "") +
        field("c-assets", "Actifs concernés", "") +
        field("c-consensus", "Consensus si disponible", "") +
        '<button type="button" class="btn btn-secondary" id="mlf-c-add">Ajouter au calendrier</button>' +
        data.catalysts.map(function (c) { return "<p>" + esc(c.when) + " · " + esc(c.name) + " · " + esc(c.assets) + "</p>"; }).join("") +
        "<h3>Scénarios</h3>" +
        field("s-asset", "Actif", "") +
        '<label>Biais et zones<textarea id="mlf-s-text" rows="2"></textarea></label>' +
        field("s-invalid", "Invalidation", "") +
        '<button type="button" class="btn btn-secondary" id="mlf-s-add">Enregistrer le scénario</button>' +
        data.scenarios.map(function (s) { return "<p>" + esc(s.asset) + " · " + esc(s.text) + "</p>"; }).join("") +
        "<p>Portes du moteur : " + esc(data.gates.join(" · ")) + "</p>" +
        "</section>";
    }

    function manual() {
      return content().phases.map(function (p) {
        return '<article class="mlf-panel"><h2>' + esc(p.title) + "</h2><ul>" +
          p.study.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
          "</ul>" +
          (p.regimes.length ? "<p><strong>Lectures possibles :</strong> " + esc(p.regimes.join(" · ")) + "</p>" : "") +
          "<p><strong>Livrable :</strong> " + esc(p.deliverable) + "</p>" +
          '<p class="mlf-warn">' + esc(p.note) + "</p></article>";
      }).join("");
    }

    function setup() {
      var s = content().setup;
      return '<article class="mlf-panel"><h2>' + esc(s.id + " — " + s.name) + " · " + esc(s.version) + "</h2><ol>" +
        s.sequence.map(function (step) { return "<li>" + esc(step) + "</li>"; }).join("") +
        "</ol>" +
        "<p><strong>Conditions compatibles :</strong> " + esc(s.compatible) + "</p>" +
        "<p><strong>Obligatoires :</strong> " + esc(s.mandatory) + "</p>" +
        "<p><strong>Facultatives :</strong> " + esc(s.optional) + "</p>" +
        "<p><strong>Déclencheur :</strong> " + esc(s.trigger) + "</p>" +
        "<p><strong>Invalidation avant entrée :</strong> " + esc(s.invalidationBefore) + "</p>" +
        "<p><strong>Invalidation après entrée :</strong> " + esc(s.invalidationAfter) + "</p>" +
        "<p><strong>Gestion :</strong> " + esc(s.management) + "</p>" +
        "<p><strong>Abstention :</strong> " + esc(s.abstention) + "</p>" +
        "<p><strong>Exemples :</strong> " + esc(s.examples) + "</p>" +
        "<p><strong>Contre-exemples :</strong> " + esc(s.counterexamples) + "</p>" +
        "<p><strong>Tests :</strong> " + esc(s.tests) + "</p></article>";
    }

    function engine() {
      var blocked = data.gates.indexOf("Invalidé") !== -1;
      var complete = !blocked && data.gates.every(function (g) { return g === "Validé"; });
      var html = '<section class="mlf-panel"><h2>MLF Decision Engine</h2><p class="mlf-warn">Assistant de discipline. Il ne fournit aucun signal.</p>';
      content().gates.forEach(function (label, i) {
        html += '<div class="mlf-gate"><span>' + (i + 1) + ". " + esc(label) + '</span><select data-gate="' + i + '">';
        STATES.forEach(function (st) {
          html += '<option' + (data.gates[i] === st ? " selected" : "") + ">" + st + "</option>";
        });
        html += "</select></div>";
      });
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
      content().weights.forEach(function (w, i) {
        html += "<label>" + esc(w.label) + " · poids <input data-weight=\"" + i + "\" type=\"number\" min=\"0\" value=\"" + esc(data.weights[i]) + "\" /></label>";
        html += "<label>Note 0 à 10 <input data-score=\"" + i + "\" type=\"number\" min=\"0\" max=\"10\" value=\"" + esc(data.scores[i]) + "\" /></label>";
        html += "<label>Justification écrite <textarea data-note=\"" + i + "\" rows=\"2\">" + esc(data.notes[i]) + "</textarea></label>";
      });
      if (blocked) html += '<p class="mlf-bad">Une porte invalidée bloque le processus. Une note élevée ne compense pas cette invalidation.</p>';
      else if (!ready) html += "<p>Chaque variable demande une note et une justification.</p>";
      else html += "<p>Score expérimental : <strong>" + weighted.toFixed(1) + " / 10</strong></p>";
      html += "</section>";
      return html;
    }

    function risk() {
      var r = data.risk || {};
      return '<section class="mlf-panel"><h2>Gestion du risque</h2>' +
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
        '<p class="mlf-muted">Corrélation et risque événementiel se notent dans le scénario. Aucun plafond n’est prérempli.</p>' +
        '<p id="mlf-size"></p></section>';
    }

    function field(id, label, value) {
      return "<label>" + label + '<input id="mlf-' + id + '" value="' + esc(value || "") + '" /></label>';
    }

    function journal() {
      var html = '<section class="mlf-panel"><h2>Journal</h2>' +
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
        '<label>Capture après<input id="mlf-j-after" type="file" accept="image/*" /></label>' +
        '<button type="button" class="btn btn-primary" id="mlf-j-add">Enregistrer</button>' +
        '<p class="mlf-muted">Les captures restent sur cet appareil. Une image trop lourde est refusée.</p></section>';
      ["backtest", "forward", "reel"].forEach(function (kind) {
        var s = stats(data.journal, kind);
        html += '<section class="mlf-panel"><h3>' + kind + "</h3>";
        if (!s) html += "<p>Aucun trade enregistré. Aucune statistique n’est affichée.</p>";
        else {
          html += "<p>Trades : " + s.n + " · Win rate : " + (s.winRate * 100).toFixed(1) + " %</p>";
          html += "<p>Gain moyen : " + fmt(s.avgWin) + " · Perte moyenne : " + fmt(s.avgLoss) + "</p>";
          html += "<p>Espérance : " + fmt(s.expectancy) + " · Profit factor : " + fmt(s.profitFactor) + " · Drawdown : " + fmt(s.drawdown) + " R</p>";
        }
        html += "</section>";
      });
      html += '<section class="mlf-panel"><h3>Historique</h3>';
      if (!data.journal.length) html += "<p>Journal vide.</p>";
      data.journal.slice().reverse().forEach(function (t) {
        html += "<p>" + esc(t.date) + " · " + esc(t.asset) + " · " + esc(t.kind) + " · " + esc(t.resultR) + " R · " + esc(t.setup) + "</p>";
      });
      html += "</section>";
      return html;
    }

    function fmt(v) { return v == null ? "—" : Number(v).toFixed(2); }

    function docs() {
      return '<section class="mlf-panel"><h2>Documentation V1.0</h2><ul>' +
        content().docs.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") +
        "</ul><p>Version en cours : " + esc(content().version) + ". Les évolutions de règles se font dans le fichier de contenu, sans réécrire l’application.</p>" +
        "<p>Les registres d’hypothèses et de résultats se remplissent avec vos analyses. Ils ne contiennent aucun résultat préchargé.</p></section>";
    }

    function bind() {
      var week = document.getElementById("mlf-week");
      if (week) week.addEventListener("change", function () { data.weekContext = week.value; persist(); });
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
