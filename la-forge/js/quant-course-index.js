/**
 * Index Quant Academy — liste modules, unlock lots de 3, progression dédiée API.
 */
(function () {
  "use strict";

  var progressMap = {};
  var me = null;

  var BLOCK_ICONS = {
    q1: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 36 L18 22 L26 28 L40 10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 40 H40" stroke="currentColor" stroke-width="1.4" opacity=".35"/><circle cx="40" cy="10" r="3" fill="currentColor"/></svg>',
    q2: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 32 C14 12, 20 40, 26 22 C30 10, 36 30, 40 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M8 38 H40" stroke="currentColor" opacity=".35"/></svg>',
    q3: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="18" cy="24" r="10" stroke="currentColor" stroke-width="2"/><circle cx="30" cy="24" r="10" stroke="currentColor" stroke-width="2" opacity=".7"/></svg>',
    q4: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="10" y="14" width="28" height="20" rx="2" stroke="currentColor" stroke-width="2"/><path d="M16 28 L22 22 L28 26 L34 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    q5: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M10 38 V18 H18 V38 M22 38 V12 H30 V38 M34 38 V22 H42 V38" stroke="currentColor" stroke-width="2"/></svg>',
    q6: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="2"/><path d="M24 10 V24 L34 30" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    q7: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 30 H18 L22 18 L28 34 L32 24 H40" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    q8: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M12 36 L24 10 L36 36 Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M18 28 H30" stroke="currentColor" stroke-width="2"/></svg>',
    q9: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="10" y="12" width="28" height="24" rx="3" stroke="currentColor" stroke-width="2"/><path d="M16 20 H32 M16 26 H28 M16 32 H24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    q10: '<svg class="qa-part-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="6" stroke="currentColor" stroke-width="2"/><path d="M24 8 V14 M24 34 V40 M8 24 H14 M34 24 H40 M12 12 L16 16 M32 32 L36 36 M36 12 L32 16 M16 32 L12 36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };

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

  function statusLabel(status) {
    return String(status || "non_commence").replace(/_/g, " ");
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

    parts.forEach(function (part, partIndex) {
      var mods = QUANT_MODULES.filter(function (m) {
        return m.part === part.id;
      });
      var doneInPart = 0;
      mods.forEach(function (m) {
        if ((progressMap[m.id] || {}).completed) doneInPart++;
      });

      html +=
        '<li class="qa-part" data-block="' +
        String(part.id || "").toUpperCase() +
        '" style="animation-delay:' +
        (0.08 + partIndex * 0.06).toFixed(2) +
        's">' +
        '<div class="qa-part-head">' +
        (BLOCK_ICONS[part.id] || BLOCK_ICONS.q1) +
        '<h2 class="qa-part-title">' +
        part.title +
        "</h2>" +
        '<p class="qa-part-blurb">' +
        (part.blurb || "") +
        "</p>" +
        '<div class="qa-part-meta">' +
        (part.hours || "?") +
        " h · " +
        doneInPart +
        "/" +
        mods.length +
        " modules</div></div>" +
        '<ul class="qa-module-sublist">';

      mods.forEach(function (m) {
        var p = progressMap[m.id] || {};
        if (p.completed) completed++;
        var unlocked = isQuantModuleUnlocked(m.id, progressMap, isAdmin());
        var status = m.status || "non_commence";
        var cls =
          "qa-mod" + (unlocked ? "" : " is-locked") + (p.completed ? " is-done" : "");
        html +=
          '<li class="' +
          cls +
          '">' +
          (unlocked ? '<a href="' + m.href + '">' : '<span class="qa-locked-link">') +
          '<span class="qa-num">' +
          m.num +
          "</span><strong>" +
          m.title +
          '</strong><span class="qa-status" data-status="' +
          status +
          '">' +
          statusLabel(status) +
          '</span><span class="qa-desc">' +
          m.desc +
          (unlocked ? "" : " · verrouillé") +
          "</span>" +
          (unlocked ? "</a>" : "</span>") +
          "</li>";
      });
      html += "</ul></li>";
    });

    list.innerHTML = html;
    var pct = QUANT_MODULES.length
      ? Math.round((100 * completed) / QUANT_MODULES.length)
      : 0;
    if (bar) {
      bar.style.width = "0%";
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          bar.style.width = pct + "%";
        });
      });
    }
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
        " — validez le quiz (≥70 %) pour ouvrir le lot suivant.";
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
      hours.textContent =
        getQuantStatsLine() +
        " — progression par lots de 3. Accès Premium La Forge ou grant Quant Academy.";
    }
    if (typeof initForgeGate === "function") {
      initForgeGate({ requireLogin: true, requirePremium: false }).then(function (user) {
        me = user || null;
        return loadProgress().then(render);
      });
    } else {
      loadProgress().then(render);
    }
  });
})();
