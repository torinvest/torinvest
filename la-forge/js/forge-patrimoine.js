/**
 * Hub La Forge du Patrimoine — Phase 1 (catalogue, matrice, mentions).
 * N’ouvre aucun cours : aucun module ready.
 */
(function (global) {
  "use strict";

  var LEGAL =
    "La Forge du Patrimoine est un parcours pédagogique préparatoire aux connaissances et compétences des métiers de la gestion de patrimoine. Il ne délivre pas, à lui seul, un diplôme reconnu par l’État, une certification AMF ou une habilitation professionnelle. L’accès aux certifications officielles et aux professions réglementées est soumis aux conditions des organismes compétents.";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusLabel(st) {
    var map = {
      brouillon: "Brouillon",
      en_redaction: "En cours de rédaction",
      a_verifier: "En attente de vérification",
      valide: "Validé",
      publie: "Publié",
      a_actualiser: "À actualiser",
      archive: "Archivé",
    };
    return map[st] || st;
  }

  function renderHub() {
    var root = document.getElementById("patrimoine-modules");
    var stats = document.getElementById("patrimoine-stats");
    var legal = document.getElementById("patrimoine-legal");
    if (legal) legal.textContent = LEGAL;
    if (stats && typeof getPatrimoineStatsLine === "function") {
      stats.textContent = getPatrimoineStatsLine();
    }
    if (!root || !global.PATRIMOINE_MODULES) return;

    var html = "";
    (global.PATRIMOINE_PARTS || []).forEach(function (part) {
      var mods = global.PATRIMOINE_MODULES.filter(function (m) {
        return m.part === part.id;
      });
      if (!mods.length) return;
      html +=
        '<section class="pat-part"><h2>' +
        esc(part.title) +
        "</h2><p class=\"pat-muted\">" +
        esc(part.blurb) +
        "</p>";
      mods.forEach(function (m) {
        html +=
          '<article class="pat-module"><header><span class="pat-num">' +
          esc(m.num) +
          "</span><div><h3>" +
          esc(m.title) +
          '</h3><p class="pat-muted">Cible ' +
          esc(m.targetHours) +
          " h · publié " +
          esc(m.publishedHours) +
          ' h · <span class="pat-status">' +
          esc(statusLabel(m.status)) +
          "</span></p></div></header>";
        if (m.note) html += '<p class="pat-note">' + esc(m.note) + "</p>";
        html += "<ol>";
        (m.chapters || []).forEach(function (c) {
          html += "<li>" + esc(c.title) + "</li>";
        });
        html += "</ol>";
        if (m.ready) {
          html +=
            '<p><a class="btn btn-primary" href="/forge-patrimoine/module.html?id=' +
            encodeURIComponent(m.id) +
            '">Ouvrir le cours</a></p>';
          if (m.hoursNote) html += '<p class="pat-note">' + esc(m.hoursNote) + "</p>";
        } else {
          html +=
            '<p class="pat-locked">Cours non publié. Aucune leçon vide n’est ouverte.</p>';
        }
        html += "</article>";
      });
      html += "</section>";
    });
    root.innerHTML = html;
  }

  function coverageLabel(c) {
    if (c === "insuffisant") return "Insuffisamment couvert (plan)";
    if (c === "planifie") return "Planifié — cours non publiés";
    return c;
  }

  function renderMatrix() {
    var refsEl = document.getElementById("patrimoine-refs");
    var tableEl = document.getElementById("patrimoine-matrix");
    var gapsEl = document.getElementById("patrimoine-gaps");
    var dateEl = document.getElementById("patrimoine-verified");
    if (dateEl) dateEl.textContent = global.PATRIMOINE_MATRIX_VERIFIED_AT || "";
    if (refsEl && global.PATRIMOINE_REFS) {
      refsEl.innerHTML = global.PATRIMOINE_REFS.map(function (r) {
        return (
          '<article class="pat-module"><h3>' +
          esc(r.label) +
          "</h3><p>" +
          esc(r.level) +
          "</p><p class=\"pat-muted\">" +
          esc(r.status) +
          "</p><p>" +
          esc(r.note) +
          '</p><p><a href="' +
          esc(r.source) +
          '" target="_blank" rel="noopener noreferrer">Source</a></p></article>'
        );
      }).join("");
    }
    if (tableEl && global.PATRIMOINE_MATRIX) {
      var rows = global.PATRIMOINE_MATRIX.map(function (row) {
        return (
          "<tr><td>" +
          esc(row.ref) +
          "</td><td>" +
          esc(row.competency) +
          "</td><td>" +
          esc((row.modules || []).join(", ")) +
          "</td><td>" +
          esc(coverageLabel(row.coverage)) +
          "</td></tr>"
        );
      }).join("");
      tableEl.innerHTML =
        "<table class=\"pat-table\"><thead><tr><th>Référentiel</th><th>Compétence</th><th>Modules</th><th>Couverture</th></tr></thead><tbody>" +
        rows +
        "</tbody></table>";
    }
    if (gapsEl && global.PATRIMOINE_MATRIX) {
      var gaps = global.PATRIMOINE_MATRIX.filter(function (r) {
        return r.coverage === "insuffisant";
      });
      gapsEl.innerHTML = gaps
        .map(function (g) {
          return "<li><strong>" + esc(g.competency) + "</strong> — " + esc(g.gap || "") + "</li>";
        })
        .join("");
    }
  }

  function bootPatrimoineHub() {
    renderHub();
  }
  function bootPatrimoineMatrix() {
    renderMatrix();
  }

  global.bootPatrimoineHub = bootPatrimoineHub;
  global.bootPatrimoineMatrix = bootPatrimoineMatrix;
  global.PATRIMOINE_LEGAL_NOTICE = LEGAL;
})(typeof window !== "undefined" ? window : globalThis);
