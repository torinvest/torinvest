/**
 * Lecteur de module La Forge du Patrimoine.
 * N’ouvre que les modules ready. Progression locale + sync /api/progress si l’ID est autorisé.
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function prose(text) {
    return esc(text)
      .split(/\n\n+/)
      .map(function (p) {
        return "<p>" + p.replace(/\n/g, "<br/>") + "</p>";
      })
      .join("");
  }

  function qsId() {
    try {
      return new URLSearchParams(location.search || "").get("id") || "";
    } catch (e) {
      return "";
    }
  }

  function moduleById(id) {
    var list = window.PATRIMOINE_MODULES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function renderQuiz(form, items, name) {
    form.innerHTML = (items || [])
      .map(function (q, i) {
        var opts = q.a || q.options || [];
        return (
          '<fieldset class="pat-module"><legend>' +
          esc(q.q) +
          "</legend>" +
          opts
            .map(function (opt, j) {
              return (
                '<label style="display:block;margin:0.25rem 0"><input type="radio" name="' +
                name +
                i +
                '" value="' +
                j +
                '"/> ' +
                esc(opt) +
                "</label>"
              );
            })
            .join("") +
          "</fieldset>"
        );
      })
      .join("");
  }

  function score(form, items, name) {
    var ok = 0;
    var missing = 0;
    (items || []).forEach(function (q, i) {
      var picked = form.querySelector('input[name="' + name + i + '"]:checked');
      if (!picked) missing += 1;
      else if (Number(picked.value) === Number(q.correct)) ok += 1;
    });
    return { ok: ok, total: (items || []).length, missing: missing };
  }

  function boot() {
    var root = document.getElementById("pat-lesson-root");
    var id = qsId();
    var mod = moduleById(id);
    var lesson = (window.PATRIMOINE_LESSONS || {})[id];
    if (!root) return;
    root.hidden = false;
    var legal = document.getElementById("pat-legal");
    if (legal && window.PATRIMOINE_LEGAL_NOTICE) legal.textContent = window.PATRIMOINE_LEGAL_NOTICE;

    if (!mod || !mod.ready || !lesson) {
      root.innerHTML =
        '<div class="pat-legal">Module indisponible ou encore en rédaction. <a href="/forge-patrimoine/index.html">Retour au catalogue</a></div>';
      return;
    }

    document.title = mod.num + " — " + mod.title + " — La Forge du Patrimoine";
    document.getElementById("pat-title").textContent = mod.num + " · " + mod.title;
    document.getElementById("pat-desc").textContent =
      (mod.hoursNote || "") + " Vérifié le " + (lesson.verifiedAt || "") + ".";

    document.getElementById("pat-objectives").innerHTML =
      '<section class="pat-module"><h2>Objectifs</h2><ul>' +
      (lesson.objectives || [])
        .map(function (o) {
          return "<li>" + esc(o) + "</li>";
        })
        .join("") +
      "</ul></section>";

    document.getElementById("pat-steps").innerHTML = (lesson.steps || [])
      .map(function (s) {
        return '<article class="pat-module"><h2>' + esc(s.title) + "</h2>" + prose(s.body) + "</article>";
      })
      .join("");

    var practiceForm = document.getElementById("pat-practice");
    renderQuiz(practiceForm, lesson.practice, "pp");
    document.getElementById("pat-practice-check").addEventListener("click", function () {
      var r = score(practiceForm, lesson.practice, "pp");
      var box = document.getElementById("pat-practice-result");
      box.hidden = false;
      if (r.missing) {
        box.textContent = "Réponds à tous les exercices avant la correction.";
        return;
      }
      box.innerHTML =
        "<p>" +
        r.ok +
        " / " +
        r.total +
        "</p>" +
        (lesson.practice || [])
          .map(function (q) {
            return "<p><strong>" + esc(q.q) + "</strong> " + esc(q.explain) + "</p>";
          })
          .join("");
      save(id, { practiceTotal: r.total, practiceScore: r.ok, stepsDone: (lesson.steps || []).length, totalSteps: (lesson.steps || []).length });
    });

    var quizForm = document.getElementById("pat-quiz");
    renderQuiz(quizForm, lesson.quiz, "pq");
    quizForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var r = score(quizForm, lesson.quiz, "pq");
      var box = document.getElementById("pat-quiz-result");
      box.hidden = false;
      if (r.missing) {
        box.textContent = "Réponds à toutes les questions.";
        return;
      }
      var pct = r.total ? Math.round((r.ok / r.total) * 100) : 0;
      box.innerHTML =
        "<p>" +
        r.ok +
        " / " +
        r.total +
        " (" +
        pct +
        "%). " +
        (pct >= 70 ? "Seuil pédagogique atteint." : "Seuil 70 % non atteint.") +
        "</p>" +
        (lesson.quiz || [])
          .map(function (q) {
            return "<p><strong>" + esc(q.q) + "</strong> " + esc(q.explain) + "</p>";
          })
          .join("");
      save(id, {
        quizTotal: r.total,
        quizScore: r.ok,
        stepsDone: (lesson.steps || []).length,
        totalSteps: (lesson.steps || []).length,
      });
    });

    document.getElementById("pat-review").innerHTML = "<h2>Fiche de synthèse</h2><p>" + esc(lesson.review || "") + "</p>";
    document.getElementById("pat-glossary").innerHTML =
      "<h2>Glossaire</h2><ul>" +
      (lesson.glossary || [])
        .map(function (g) {
          return "<li><strong>" + esc(g.term) + "</strong> — " + esc(g.def) + "</li>";
        })
        .join("") +
      "</ul>";
    document.getElementById("pat-sources").innerHTML =
      "<h2>Sources</h2><ul>" +
      (lesson.sources || [])
        .map(function (s) {
          return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + "</a></li>";
        })
        .join("") +
      "</ul><p class=\"pat-muted\">Dernière vérification : " +
      esc(lesson.verifiedAt || "") +
      ".</p>";

    save(id, { stepsDone: (lesson.steps || []).length, totalSteps: (lesson.steps || []).length });
  }

  function save(id, patch) {
    var steps = patch.totalSteps || 12;
    if (typeof setModuleSteps === "function" && patch.stepsDone != null) {
      setModuleSteps(id, Math.max(patch.stepsDone, 12), Math.max(steps, 12));
    }
    if (typeof setModulePractice === "function" && patch.practiceTotal) {
      setModulePractice(id, patch.practiceScore, patch.practiceTotal);
    }
    if (typeof setModuleQuiz === "function" && patch.quizTotal) {
      setModuleQuiz(id, patch.quizScore, patch.quizTotal, 12);
    }
  }

  window.bootPatrimoineLesson = boot;
})();

document.addEventListener("DOMContentLoaded", function () {
  if (typeof initForgeGate !== "function") return;
  initForgeGate({ requirePremium: true }).then(function (me) {
    if (!me) return;
    if (typeof bootPatrimoineLesson === "function") bootPatrimoineLesson();
  });
});
