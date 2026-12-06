/**
 * Rendu leçon Quant Academy + quiz / practice + sync progress API.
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

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function api(path, opts) {
    opts = opts || {};
    return fetch(path, {
      credentials: "include",
      headers: Object.assign(
        { Accept: "application/json", "Content-Type": "application/json" },
        opts.headers || {}
      ),
      method: opts.method || "GET",
      body: opts.body,
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw j;
        return j;
      });
    });
  }

  function renderKatexOrCode(tex) {
    if (!tex) return "";
    if (typeof katex !== "undefined") {
      try {
        return '<div class="qa-formula">' + katex.renderToString(tex, { throwOnError: false }) + "</div>";
      } catch (e) {}
    }
    return '<pre class="qa-formula-fallback">' + esc(tex) + "</pre>";
  }

  function stepHtml(step) {
    var h = "";
    h += "<h4>" + esc(step.title) + "</h4>";
    if (step.body) h += "<p>" + esc(step.body) + "</p>";
    if (step.formula) h += renderKatexOrCode(step.formula);
    if (step.bullets && step.bullets.length) {
      h +=
        "<ul>" +
        step.bullets
          .map(function (b) {
            return "<li>" + esc(b) + "</li>";
          })
          .join("") +
        "</ul>";
    }
    if (step.example) h += '<div class="qa-box qa-box--ex"><strong>Exemple (simulé)</strong><p>' + esc(step.example) + "</p></div>";
    if (step.error) h += '<div class="qa-box qa-box--err"><strong>Erreur fréquente</strong><p>' + esc(step.error) + "</p></div>";
    if (step.key) h += '<div class="qa-box qa-box--key"><strong>À retenir</strong><p>' + esc(step.key) + "</p></div>";
    if (step.institution) h += '<div class="qa-box qa-box--inst"><strong>Desk / institutions</strong><p>' + esc(step.institution) + "</p></div>";
    if (step.detail) h += '<p class="qa-detail">' + esc(step.detail) + "</p>";
    if (step.checklist && step.checklist.length) {
      h +=
        "<ol class=\"qa-check\">" +
        step.checklist
          .map(function (c) {
            return "<li>" + esc(c) + "</li>";
          })
          .join("") +
        "</ol>";
    }
    return h;
  }

  function pushProgress(moduleId, patch) {
    return api("/api/quant-academy/progress", {
      method: "PUT",
      body: JSON.stringify({ moduleId: moduleId, patch: patch }),
    }).catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    var id = qsId();
    var root = document.getElementById("qa-lesson-root");
    if (!id || !root) return;

    function boot(user) {
      var mod = typeof getQuantModule === "function" ? getQuantModule(id) : null;
      var lesson = typeof getQuantLesson === "function" ? getQuantLesson(id) : null;
      if (!mod || !lesson) {
        root.hidden = false;
        root.innerHTML = "<p>Module introuvable.</p>";
        return;
      }

      document.getElementById("qa-module-title").textContent = mod.num + " — " + mod.title;
      document.getElementById("qa-module-desc").textContent = mod.desc;
      var part = typeof getQuantPart === "function" ? getQuantPart(mod.part) : null;
      var badge = document.getElementById("qa-module-part");
      if (badge) badge.textContent = part ? part.title : "Quant Academy";

      var obj = document.getElementById("qa-objectives");
      if (obj) {
        obj.innerHTML =
          "<ul>" +
          (lesson.objectives || [])
            .map(function (o) {
              return "<li>" + esc(o) + "</li>";
            })
            .join("") +
          "</ul>";
      }

      var steps = lesson.steps || [];
      var nav = document.getElementById("step-buttons");
      var textEl = document.getElementById("step-text");
      var progressEl = document.getElementById("lesson-progress");
      var counter = document.getElementById("step-counter");
      var current = 0;

      function go(i) {
        current = Math.max(0, Math.min(steps.length - 1, i));
        if (textEl) textEl.innerHTML = stepHtml(steps[current] || { title: "—" });
        if (counter) counter.textContent = "Section " + (current + 1) + " / " + steps.length;
        if (progressEl) progressEl.style.width = steps.length ? Math.round(((current + 1) / steps.length) * 100) + "%" : "0%";
        if (nav) {
          nav.querySelectorAll("[data-step]").forEach(function (btn) {
            btn.classList.toggle("active", Number(btn.dataset.step) === current);
          });
        }
        pushProgress(id, {
          stepsDone: current + 1,
          totalSteps: Math.max(steps.length, 12),
        });
      }

      if (nav) {
        nav.innerHTML = steps
          .map(function (s, i) {
            return (
              '<button type="button" class="step-btn" data-step="' +
              i +
              '">' +
              (i + 1) +
              ". " +
              esc(s.title) +
              "</button>"
            );
          })
          .join("");
        nav.querySelectorAll("[data-step]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            go(Number(btn.dataset.step));
          });
        });
      }
      var prev = document.getElementById("step-prev");
      var next = document.getElementById("step-next");
      if (prev) prev.onclick = function () { go(current - 1); };
      if (next) next.onclick = function () { go(current + 1); };
      go(0);

      // Practice
      var practiceRoot = document.getElementById("practice-root");
      if (practiceRoot && lesson.practice) {
        practiceRoot.innerHTML = lesson.practice
          .map(function (p, i) {
            return (
              '<div class="qa-practice"><label>' +
              esc(p.q) +
              '</label><input data-pi="' +
              i +
              '" type="text" autocomplete="off" /></div>'
            );
          })
          .join("");
      }
      var practiceBtn = document.getElementById("practice-check");
      var practiceRes = document.getElementById("practice-result");
      if (practiceBtn) {
        practiceBtn.onclick = function () {
          var ok = 0;
          (lesson.practice || []).forEach(function (p, i) {
            var inp = practiceRoot.querySelector('[data-pi="' + i + '"]');
            var val = (inp && inp.value || "").trim().replace(",", ".");
            if (String(p.a).toLowerCase() === val.toLowerCase()) ok++;
          });
          var total = (lesson.practice || []).length || 1;
          if (practiceRes) {
            practiceRes.hidden = false;
            practiceRes.textContent = "Score exercices : " + ok + " / " + total;
          }
          pushProgress(id, { practiceScore: ok, practiceTotal: total });
        };
      }

      // Quiz
      var quizRoot = document.getElementById("quiz-root");
      if (quizRoot && lesson.quiz) {
        quizRoot.innerHTML = lesson.quiz
          .map(function (q, i) {
            return (
              '<fieldset class="qa-quiz"><legend>' +
              esc(q.q) +
              "</legend>" +
              (q.choices || [])
                .map(function (c, j) {
                  return (
                    '<label><input type="radio" name="qq' +
                    i +
                    '" value="' +
                    j +
                    '" /> ' +
                    esc(c) +
                    "</label>"
                  );
                })
                .join("") +
              "</fieldset>"
            );
          })
          .join("");
      }
      var quizBtn = document.getElementById("quiz-check");
      var quizRes = document.getElementById("quiz-result");
      if (quizBtn) {
        quizBtn.onclick = function () {
          var ok = 0;
          (lesson.quiz || []).forEach(function (q, i) {
            var sel = quizRoot.querySelector('input[name="qq' + i + '"]:checked');
            if (sel && Number(sel.value) === q.answer) ok++;
          });
          var total = (lesson.quiz || []).length || 1;
          if (quizRes) {
            quizRes.hidden = false;
            quizRes.textContent =
              "Quiz : " + ok + " / " + total + (ok / total >= 0.7 ? " — validé (≥70 %)" : " — à retravailler");
          }
          var completed = ok / total >= 0.7;
          pushProgress(id, {
            quizScore: ok,
            quizTotal: total,
            completed: completed,
            totalSteps: Math.max(steps.length, 12),
            stepsDone: steps.length,
          });
        };
      }

      // Glossary / limits / sources
      var side = document.getElementById("qa-side-meta");
      if (side) {
        side.innerHTML =
          "<h3>Glossaire</h3><ul>" +
          (lesson.glossary || [])
            .map(function (g) {
              return "<li><strong>" + esc(g.term) + "</strong> — " + esc(g.def) + "</li>";
            })
            .join("") +
          "</ul><h3>Limites</h3><ul>" +
          (lesson.limits || [])
            .map(function (l) {
              return "<li>" + esc(l) + "</li>";
            })
            .join("") +
          "</ul><h3>Sources</h3><ul>" +
          (lesson.sources || [])
            .map(function (s) {
              return "<li>" + esc(s) + "</li>";
            })
            .join("") +
          "</ul><p class=\"qa-summary\"><strong>Synthèse :</strong> " +
          esc(lesson.summary || "") +
          "</p>";
      }

      root.hidden = false;
    }

    if (typeof initForgeGate === "function") {
      initForgeGate({ requireLogin: true, requirePremium: false }).then(boot);
    } else {
      boot(null);
    }
  });
})();
