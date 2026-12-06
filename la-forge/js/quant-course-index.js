/**
 * Index Quant Academy — liste modules, unlock lots de 3, progression dédiée API.
 */
(function () {
  "use strict";

  var progressMap = {};
  var me = null;

  function api(path, opts) {
    opts = opts || {};
    return fetch(path, {
      credentials: "include",
      headers: Object.assign({ Accept: "application/json" }, opts.headers || {}),
      method: opts.method || "GET",
      body: opts.body,
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw j;
        return j;
      });
    });
  }

  function isAdmin() {
    return !!(me && me.isAdmin);
  }

  function render() {
    var list = document.getElementById("module-list");
    var bar = document.getElementById("overall-bar");
    var text = document.getElementById("overall-text");
    var banner = document.getElementById("unlock-banner");
    if (!list || typeof QUANT_MODULES === "undefined") return;

    var parts = QUANT_COURSE_PARTS || [];
    var completed = 0;
    var html = "";

    parts.forEach(function (part) {
      html +=
        '<li class="qa-part"><h2 class="qa-part-title">' +
        part.title +
        '</h2><p class="qa-part-blurb">' +
        (part.blurb || "") +
        '</p><ul class="qa-module-sublist">';

      QUANT_MODULES.filter(function (m) {
        return m.part === part.id;
      }).forEach(function (m) {
        var p = progressMap[m.id] || {};
        if (p.completed) completed++;
        var unlocked = isQuantModuleUnlocked(m.id, progressMap, isAdmin());
        var status = m.status || "non_commence";
        var cls = "qa-mod" + (unlocked ? "" : " is-locked") + (p.completed ? " is-done" : "");
        html +=
          '<li class="' +
          cls +
          '">' +
          (unlocked
            ? '<a href="' + m.href + '">'
            : '<span class="qa-locked-link">') +
          '<span class="qa-num">' +
          m.num +
          "</span> " +
          "<strong>" +
          m.title +
          "</strong>" +
          '<span class="qa-desc">' +
          m.desc +
          "</span>" +
          '<span class="qa-status" data-status="' +
          status +
          '">' +
          status.replace(/_/g, " ") +
          "</span>" +
          (unlocked ? "</a>" : " 🔒</span>") +
          "</li>";
      });
      html += "</ul></li>";
    });

    list.innerHTML = html;
    var pct = QUANT_MODULES.length ? Math.round((100 * completed) / QUANT_MODULES.length) : 0;
    if (bar) bar.style.width = pct + "%";
    if (text) {
      text.textContent =
        completed +
        " / " +
        QUANT_MODULES.length +
        " modules complétés · " +
        (typeof getQuantStatsLine === "function" ? getQuantStatsLine() : "");
    }
    if (banner) {
      banner.hidden = false;
      banner.textContent =
        "Déblocage par lots de " +
        (QUANT_BATCH || 3) +
        " — complétez un lot (quiz + leçon) pour ouvrir le suivant.";
    }
  }

  function loadProgress() {
    return api("/api/quant-academy/progress")
      .then(function (data) {
        progressMap = (data && data.modules) || {};
      })
      .catch(function () {
        progressMap = {};
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var hours = document.getElementById("forge-hours");
    if (hours && typeof getQuantStatsLine === "function") {
      hours.textContent = getQuantStatsLine();
    }
    if (typeof initForgeGate === "function") {
      initForgeGate({ requireLogin: true, requirePremium: false }).then(function (user) {
        me = user || null;
        // Accès Quant : premium OU grant (vérifié aussi serveur) — si free sans grant, gate API échouera
        return loadProgress().then(render);
      });
    } else {
      loadProgress().then(render);
    }
  });
})();
