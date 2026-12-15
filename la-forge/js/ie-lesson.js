/**
 * Affiche une leçon Intelligence Économique : steps + quiz + practice + fiche.
 */
(function () {
  "use strict";

  function qsId() {
    try {
      return new URLSearchParams(location.search || "").get("id") || "";
    } catch (e) {
      return "";
    }
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function proseHtml(text) {
    return escapeHtml(text)
      .split(/\n\n+/)
      .map(function (p) {
        return "<p>" + p.replace(/\n/g, "<br/>") + "</p>";
      })
      .join("");
  }

  function neighborHrefs(moduleId) {
    var ids = typeof getIeReadyModuleIds === "function" ? getIeReadyModuleIds() : [];
    var i = ids.indexOf(moduleId);
    return {
      prev: i > 0 ? "/intelligence-economique/module.html?id=" + ids[i - 1] : null,
      next:
        i >= 0 && i < ids.length - 1
          ? "/intelligence-economique/module.html?id=" + ids[i + 1]
          : null,
    };
  }

  function renderObjectives(list) {
    var el = document.getElementById("ie-objectives");
    if (!el || !list || !list.length) return;
    el.innerHTML =
      "<ul>" +
      list
        .map(function (o) {
          return "<li>" + escapeHtml(o) + "</li>";
        })
        .join("") +
      "</ul>";
  }

  function schemaHtml(schemaId) {
    var sch = null;
    if (schemaId && typeof getIeSchema === "function") sch = getIeSchema(schemaId);
    if (!sch) return "";
    return (
      '<figure class="ie-schema">' +
      '<div class="ie-schema-frame">' +
      sch.svg +
      "</div>" +
      "<figcaption><strong>" +
      escapeHtml(sch.title) +
      "</strong> — " +
      escapeHtml(sch.caption) +
      "</figcaption></figure>"
    );
  }

  function bulletsHtml(bullets) {
    if (!bullets || !bullets.length) return "";
    return (
      '<ul class="ie-bullets">' +
      bullets
        .map(function (b) {
          return "<li>" + escapeHtml(b) + "</li>";
        })
        .join("") +
      "</ul>"
    );
  }

  function box(cls, title, text) {
    if (!text) return "";
    return (
      '<div class="' +
      cls +
      '"><strong>' +
      title +
      "</strong>" +
      proseHtml(text) +
      "</div>"
    );
  }

  function renderStepContent(step) {
    var html = "";
    if (step.sub) html += '<div class="step-sub">' + escapeHtml(step.sub) + "</div>";
    html += "<h4>" + escapeHtml(step.title) + "</h4>";
    if (step.schema) html += schemaHtml(step.schema);
    html += proseHtml(step.body || "");
    html += bulletsHtml(step.bullets);
    if (step.detail) html += '<div class="step-detail">' + proseHtml(step.detail) + "</div>";
    html += box("inst-box", "Institutions / sources", step.institution);
    html += box("err-box", "Erreur fréquente", step.error);
    html += box("example-box", "Exemple", step.example);
    html += box("key-box", "À retenir", step.key);
    if (step.checklist && step.checklist.length) {
      html +=
        '<div class="ie-checklist"><strong>Checklist</strong><ol>' +
        step.checklist
          .map(function (c) {
            return "<li>" + escapeHtml(c) + "</li>";
          })
          .join("") +
        "</ol></div>";
    }
    var mins = step.readMin || 6;
    html +=
      '<p class="reading-time">Lecture estimée : ~' + mins + " min pour cette section</p>";
    return html;
  }

  function initIeSteps(moduleId, steps, totalSteps) {
    var textEl = document.getElementById("step-text");
    var progressEl = document.getElementById("lesson-progress");
    var stepLabel = document.getElementById("step-counter");
    var readLabel = document.getElementById("step-reading");
    var nav = document.getElementById("step-buttons");
    if (!textEl || !nav || !steps.length) return;

    nav.innerHTML = steps
      .map(function (s, i) {
        return (
          '<button type="button" class="step-btn" data-step="' +
          i +
          '">' +
          (i + 1) +
          ". " +
          escapeHtml(s.title) +
          "</button>"
        );
      })
      .join("");

    var buttons = nav.querySelectorAll("[data-step]");
    var current = 0;
    var total = totalSteps || steps.length;

    function goTo(index) {
      current = Math.max(0, Math.min(steps.length - 1, index));
      buttons.forEach(function (btn) {
        btn.classList.toggle("active", Number(btn.dataset.step) === current);
      });
      textEl.innerHTML = renderStepContent(steps[current]);
      if (progressEl) progressEl.style.width = ((current + 1) / steps.length) * 100 + "%";
      if (stepLabel) stepLabel.textContent = "Section " + (current + 1) + " / " + steps.length;
      if (readLabel && steps[current].readMin) {
        readLabel.textContent = "~" + steps[current].readMin + " min";
      }
      if (moduleId && typeof setModuleSteps === "function") {
        setModuleSteps(moduleId, current + 1, total);
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        goTo(Number(btn.dataset.step));
      });
    });
    var prev = document.getElementById("step-prev");
    var next = document.getElementById("step-next");
    if (prev) prev.addEventListener("click", function () { goTo(current - 1); });
    if (next) next.addEventListener("click", function () { goTo(current + 1); });
    goTo(0);
  }

  function renderReview(lesson) {
    var root = document.getElementById("ie-review-root");
    if (!root || !lesson.review) return;
    var r = lesson.review;
    root.hidden = false;
    root.innerHTML =
      "<h2>Fiche de révision</h2><h3>" +
      escapeHtml(r.title || "Révision") +
      "</h3><ul>" +
      (r.bullets || [])
        .map(function (b) {
          return "<li>" + escapeHtml(b) + "</li>";
        })
        .join("") +
      "</ul>";
  }

  function renderGlossary(lesson) {
    var root = document.getElementById("ie-glossary-root");
    if (!root || !lesson.glossary || !lesson.glossary.length) return;
    root.hidden = false;
    root.innerHTML =
      "<h2>Glossaire du module</h2><dl class=\"ie-glossary\">" +
      lesson.glossary
        .map(function (g) {
          return (
            "<dt>" +
            escapeHtml(g.term) +
            "</dt><dd>" +
            escapeHtml(g.def) +
            "</dd>"
          );
        })
        .join("") +
      "</dl>";
  }

  function renderSources(lesson) {
    var root = document.getElementById("ie-sources-root");
    if (!root || !lesson.sources || !lesson.sources.length) return;
    root.hidden = false;
    root.innerHTML =
      "<h2>Sources et bibliographie</h2><ul>" +
      lesson.sources
        .map(function (s) {
          return "<li>" + escapeHtml(s) + "</li>";
        })
        .join("") +
      "</ul><p class=\"ie-disclaimer\">Explications originales Torinvest — pas de reproduction d’ouvrages protégés. Ce parcours n’est pas un diplôme d’État ni une certification AMF.</p>";
  }

  window.initIeLesson = async function initIeLesson() {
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

    var id = qsId();
    var mod = typeof getIeModuleById === "function" ? getIeModuleById(id) : null;
    var lesson = typeof getIeLesson === "function" ? getIeLesson(id) : null;
    var root = document.getElementById("ie-lesson-root");

    if (!mod || !mod.ready || !lesson) {
      if (root) {
        root.hidden = false;
        root.innerHTML =
          '<div class="alert alert-warn">Module indisponible ou encore en rédaction. <a href="/intelligence-economique/index.html">Retour au parcours</a></div>';
      }
      return;
    }

    if (me.subscribed && typeof isIeModuleUnlocked === "function") {
      if (!isIeModuleUnlocked(id)) {
        window.location.replace("/intelligence-economique/index.html?locked_module=1");
        return;
      }
    }

    document.title = mod.num + " — " + mod.title + " — Intelligence Économique";
    var titleEl = document.getElementById("ie-module-title");
    if (titleEl) titleEl.textContent = mod.num + " · " + mod.title;
    var descEl = document.getElementById("ie-module-desc");
    if (descEl) descEl.textContent = mod.desc;
    var part = typeof getIePartById === "function" ? getIePartById(mod.part) : null;
    var partEl = document.getElementById("ie-module-part");
    if (partEl && part) partEl.textContent = part.title;

    // Afficher le cadre tout de suite — sinon un throw quiz/practice laisse la page vide.
    if (root) root.hidden = false;

    renderObjectives(lesson.objectives || []);
    initIeSteps(id, lesson.steps || [], lesson.totalSteps || (lesson.steps || []).length);

    function normQuiz(items) {
      return (items || []).map(function (q) {
        return {
          q: q.q,
          a: q.a || q.options || [],
          correct: q.correct != null ? q.correct : q.answer,
          explain: q.explain || "",
        };
      });
    }
    function normPractice(items) {
      return (items || []).map(function (p) {
        var out = {
          q: p.q,
          options: p.options || p.a || [],
          correct: p.correct != null ? p.correct : p.answer,
          explain: p.explain || "",
        };
        if (p.type) out.type = p.type;
        return out;
      });
    }

    try {
      if (typeof initPractice === "function" && lesson.practice) {
        initPractice(id, normPractice(lesson.practice));
      }
      if (typeof initQuiz === "function" && lesson.quiz) {
        initQuiz(id, normQuiz(lesson.quiz), lesson.totalSteps || lesson.steps.length);
      }
    } catch (err) {
      var qr = document.getElementById("quiz-result");
      if (qr) {
        qr.hidden = false;
        qr.className = "alert alert-warn";
        qr.textContent = "Quiz/exercices temporairement indisponibles — le cours reste lisible.";
      }
      if (typeof console !== "undefined" && console.warn) console.warn("IE quiz/practice", err);
    }

    renderReview(lesson);
    renderGlossary(lesson);
    renderSources(lesson);

    var nav = neighborHrefs(id);
    if (typeof renderModuleNav === "function") {
      renderModuleNav(nav.prev, nav.next);
    }
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  if (typeof initIeLesson === "function") initIeLesson();
});
