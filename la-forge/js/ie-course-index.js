/**
 * Index L'Intelligence Économique — déblocage lots de 3 (modules ready uniquement).
 */
(function () {
  "use strict";

  var BATCH = 3;

  function isModuleDone(p) {
    if (!p || typeof p !== "object") return false;
    if (p.completed) return true;
    var totalSteps = Number(p.totalSteps) || 5;
    var stepsDone = Number(p.stepsDone) || 0;
    if (stepsDone < totalSteps) return false;
    var quizTotal = Number(p.quizTotal) || 0;
    var quizScore = Number(p.quizScore) || 0;
    if (quizTotal < 1 || quizScore < quizTotal * 0.7) return false;
    var practiceTotal = Number(p.practiceTotal) || 0;
    var practiceScore = Number(p.practiceScore) || 0;
    if (practiceTotal < 1 || practiceScore < practiceTotal * 0.7) return false;
    return true;
  }

  function computeMaxUnlockedIndex(ids, modFn) {
    if (!ids.length) return -1;
    var maxIdx = Math.min(BATCH - 1, ids.length - 1);
    var batchStart = 0;
    while (batchStart + BATCH <= ids.length) {
      var batch = ids.slice(batchStart, batchStart + BATCH);
      var allDone = batch.every(function (id) {
        return isModuleDone(modFn(id));
      });
      if (!allDone) break;
      batchStart += BATCH;
      maxIdx = Math.min(batchStart + BATCH - 1, ids.length - 1);
    }
    return maxIdx;
  }

  function lotHint(ids, modFn, maxIdx) {
    if (maxIdx >= ids.length - 1) {
      return "Tous les modules actuellement livrés sont ouverts. Les parties II–V arrivent par lots.";
    }
    var batchStart = Math.floor(maxIdx / BATCH) * BATCH;
    var batch = ids.slice(batchStart, batchStart + BATCH);
    var missing = batch.filter(function (id) {
      return !isModuleDone(modFn(id));
    });
    if (!missing.length) return "Le lot suivant est en cours d'ouverture…";
    var labels = missing.map(function (id) {
      var m = typeof getIeModuleById === "function" ? getIeModuleById(id) : null;
      return m ? m.num : id;
    });
    return (
      "Validez les " +
      missing.length +
      " module(s) restant(s) de ce lot (" +
      labels.join(", ") +
      ") pour débloquer la suite."
    );
  }

  window.isIeModuleUnlocked = function isIeModuleUnlocked(moduleId, progressFn) {
    var ids =
      typeof getIeReadyModuleIds === "function"
        ? getIeReadyModuleIds()
        : (window.IE_MODULES || [])
            .filter(function (m) {
              return m.ready;
            })
            .map(function (m) {
              return m.id;
            });
    var modFn =
      progressFn ||
      (typeof getModuleProgress === "function"
        ? getModuleProgress
        : function () {
            return {};
          });
    var maxIdx = computeMaxUnlockedIndex(ids, modFn);
    var idx = ids.indexOf(moduleId);
    return idx >= 0 && idx <= maxIdx;
  };

  window.renderIeCourseIndex = function renderIeCourseIndex(me) {
    var list = document.getElementById("module-list");
    if (!list || typeof IE_MODULES === "undefined") return;

    var ids = typeof getIeReadyModuleIds === "function" ? getIeReadyModuleIds() : [];
    var modFn =
      typeof getModuleProgress === "function"
        ? getModuleProgress
        : function () {
            return {};
          };
    var overall =
      typeof getOverallProgress === "function"
        ? getOverallProgress(ids)
        : { done: 0, total: ids.length, pct: 0 };
    var subscribed = me && me.subscribed;
    var maxIdx = computeMaxUnlockedIndex(ids, modFn);
    var unlockFn = subscribed
      ? function (moduleId) {
          return isIeModuleUnlocked(moduleId, modFn);
        }
      : function () {
          return true;
        };
    var hintText = subscribed ? lotHint(ids, modFn, maxIdx) : "";

    var bar = document.getElementById("overall-bar");
    if (bar) bar.style.width = (subscribed ? overall.pct : 0) + "%";
    var text = document.getElementById("overall-text");
    if (text) {
      text.textContent = subscribed
        ? overall.done +
          " / " +
          overall.total +
          " modules livrés validés (" +
          overall.pct +
          "%)"
        : "Aperçu curriculum — Premium requis pour progresser.";
    }
    var banner = document.getElementById("unlock-banner");
    if (banner && subscribed) {
      banner.hidden = false;
      banner.textContent = hintText;
    }

    var hours = document.getElementById("forge-hours");
    if (hours && typeof getIeStatsLine === "function") {
      hours.textContent = getIeStatsLine();
    }
    var slogan = document.getElementById("forge-slogan-line");
    if (slogan && typeof IE_TAGLINE !== "undefined") slogan.textContent = IE_TAGLINE;

    list.innerHTML = "";

    if (!subscribed) {
      var lock = document.createElement("li");
      lock.style.cssText = "display:block;border:none;background:transparent;padding:0";
      lock.innerHTML =
        '<div class="alert alert-warn">L’Intelligence Économique est réservée aux abonnés Premium. <a href="' +
        (typeof forgePricingUrl === "function" ? forgePricingUrl() : "/la-forge/pricing.html") +
        '">Voir l’offre</a></div>';
      list.appendChild(lock);
    }

    IE_COURSE_PARTS.forEach(function (part) {
      var partMods = IE_MODULES.filter(function (m) {
        return m.part === part.id;
      });
      if (!partMods.length) return;

      var readyMods = partMods.filter(function (m) {
        return m.ready;
      });
      var header = document.createElement("li");
      header.className = "course-part-header";
      header.style.cssText =
        "display:block;border:none;background:transparent;padding:1.5rem 0 0.5rem";
      var schoolBadge = part.school
        ? '<span class="ie-school-pill ie-school-' +
          part.school +
          '">' +
          (part.school === "autrichienne"
            ? "Autrichienne"
            : part.school === "keynesienne"
              ? "Keynésienne"
              : "Monétariste") +
          "</span>"
        : "";
      header.innerHTML =
        '<div class="course-part-block"><h2>' +
        part.title +
        " " +
        schoolBadge +
        "</h2>" +
        '<div class="part-meta">' +
        part.week +
        " · ~" +
        part.hours +
        " h — " +
        part.blurb +
        "</div></div>";
      list.appendChild(header);

      if (!readyMods.length) {
        var soon = document.createElement("li");
        soon.className = "ie-roadmap-item";
        soon.innerHTML =
          '<div class="ie-roadmap-card"><strong>Feuille de route</strong><p>' +
          partMods
            .map(function (m) {
              return m.num + " · " + m.title;
            })
            .join(" · ") +
          "</p><em>Contenu en rédaction (lots suivants) — pas de coquille vide.</em></div>";
        list.appendChild(soon);
        return;
      }

      partMods.forEach(function (m) {
        if (!m.ready) return;
        if (subscribed && !unlockFn(m.id)) return;

        var p = modFn(m.id);
        var practice = p.practiceTotal
          ? " · Exo " + (p.practiceScore || 0) + "/" + p.practiceTotal
          : "";
        var hintFn =
          typeof getModuleCompletionHint === "function" ? getModuleCompletionHint : null;
        var done = isModuleDone(p);
        var li = document.createElement("li");
        li.className = done ? "done" : "";
        li.innerHTML =
          '<a class="mod-link" href="' +
          m.href +
          '"><div class="mod-info"><span class="mod-num">' +
          m.num +
          '</span><div><strong>' +
          m.title +
          "</strong><div class=\"mod-meta\">" +
          m.desc +
          (p.quizTotal
            ? " · Quiz " + (p.quizScore || 0) + "/" + p.quizTotal
            : "") +
          practice +
          (hintFn && !done ? " · " + hintFn(p) : "") +
          (done ? " · Validé" : "") +
          '</div></div></div><span class="mod-arrow">→</span></a>';
        list.appendChild(li);
      });

      var pending = partMods.filter(function (m) {
        return !m.ready;
      });
      if (pending.length) {
        var road = document.createElement("li");
        road.className = "ie-roadmap-item";
        road.innerHTML =
          '<div class="ie-roadmap-card"><strong>À venir dans cette partie</strong><p>' +
          pending
            .map(function (m) {
              return m.num + " · " + m.title;
            })
            .join(" · ") +
          "</p></div>";
        list.appendChild(road);
      }
    });
  };

  async function boot() {
    var me =
      typeof initForgeGate === "function"
        ? await initForgeGate({ requirePremium: true })
        : typeof getMe === "function"
          ? await getMe()
          : null;
    if (!me) return;
    if (typeof initForgeProgress === "function") {
      await initForgeProgress(me.email);
    }
    renderIeCourseIndex(me);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
