/**
 * Lecteur de module La Forge du Patrimoine.
 * Un chapitre à la fois, blocs A–Q, schéma, navigation.
 */
(function () {
  "use strict";

  var LABELS = {
    A: "Introduction",
    B: "Objectifs",
    C: "Définitions",
    D: "Mécanisme",
    E: "Cadre juridique",
    F: "Exemple",
    G: "Calcul",
    H: "Schéma",
    I: "Mise en situation",
    J: "Erreurs fréquentes",
    K: "Exercice",
    L: "Correction",
    M: "Question",
    N: "Synthèse",
    O: "Glossaire",
    P: "Sources",
    Q: "Vérification",
  };

  var SCHEMAS = [
    ["Faits", "Objectifs", "Risques", "Options", "Décision du client"],
    ["Métier", "Statut", "Association", "ORIAS", "Contrôle"],
    ["Rôle", "Écrit", "Limites", "Renvoi pro", "Suivi"],
    ["Banque", "Assurance", "Entreprise d’investissement", "CIF"],
    ["Indépendance affichée", "Périmètre réel", "Rémunération", "Information client"],
    ["Compétence", "Assurance", "Association", "ORIAS"],
    ["Collecter", "Vérifier", "Adapter", "Expliquer", "Écrire"],
    ["Honoraires", "Commissions", "Conflit possible", "Transparence"],
    ["Intérêt du client", "Conflit", "Le dire", "Tracer"],
    ["Formation", "Titre RNCP", "Examen AMF", "Habilitation"],
  ];

  var state = { index: 0, steps: [], id: "" };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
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

  function parseBlocks(body) {
    var raw = String(body || "").trim();
    var parts = raw.split(/\n\n(?=[A-Q](?:–[A-Q])?\.\s)/);
    var blocks = [];
    parts.forEach(function (part) {
      var m = part.match(/^([A-Q](?:–[A-Q])?)\.\s*([\s\S]*)$/);
      if (!m) {
        blocks.push({ key: "", title: "", text: part });
        return;
      }
      var key = m[1];
      var first = key.charAt(0);
      blocks.push({
        key: key,
        title: LABELS[first] || key,
        text: m[2],
      });
    });
    return blocks;
  }

  function rich(text) {
    return esc(text).replace(/\n/g, "<br>");
  }

  var MODULE_CHRONO = {
    "pat-m01": [
      { when: "Avant le rendez-vous", what: "Vérifier l’immatriculation sur le registre ORIAS et le périmètre annoncé." },
      { when: "1er janvier 2020", what: "L’AMF indique que les personnes concernées doivent justifier de l’examen d’un organisme certifié." },
      { when: "1er janvier 2027", what: "Une révision du programme d’examen doit être relue avant toute inscription réelle." },
    ],
    "pat-m04": [
      { when: "Revenus 2025", what: "Le barème de l’impôt sur le revenu 2026 s’applique à ces revenus, par part." },
      { when: "1er janvier 2026", what: "Le seuil IFI vérifié est un patrimoine immobilier net taxable supérieur à 1 300 000 €." },
      { when: "17 juillet 2026", what: "La page impots.gouv.fr sur les plus-values mobilières indique un PFU de 31,4 %, à dater avant tout commentaire." },
    ],
    "pat-m08": [
      { when: "Du vivant", what: "Une donation peut utiliser l’abattement et entrer dans le rappel fiscal." },
      { when: "Pendant 15 ans", what: "Le rappel fiscal reprend certaines donations antérieures pour le calcul des droits." },
      { when: "Au décès", what: "Le notaire liquide la succession. Le conjoint marié et le partenaire de Pacs sont exonérés de droits." },
    ],
    "pat-m13": [
      { when: "Référentiel consulté", what: "DOC-2010-09 : 120 questions, 2 heures, 80 % en A et 80 % en C, sans compensation." },
      { when: "Pendant la préparation", what: "Les quiz et drills de ce module restent pédagogiques et non officiels." },
      { when: "1er janvier 2027", what: "La révision annoncée du référentiel doit être relue. Torinvest n’est pas l’organisme d’examen." },
    ],
  };

  function blockText(blocks, key) {
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].key === key || String(blocks[i].key).indexOf(key) === 0) return blocks[i].text || "";
    }
    return "";
  }

  function sentences(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .split(/(?<=[.!?])\s+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 40; });
  }

  function clip(text, max) {
    var s = String(text || "").trim();
    if (s.length <= max) return s;
    return s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
  }

  function schemaLabels(index, blocks) {
    var custom = state.lesson && state.lesson.schemas && state.lesson.schemas[index];
    if (custom && custom.length) return custom;
    var h = blockText(blocks, "H");
    var arrow = h.split(/→|->/).map(function (s) { return s.replace(/^[^:]*:\s*/, "").trim(); }).filter(Boolean);
    if (arrow.length >= 3) return arrow.slice(0, 6);
    return SCHEMAS[index] || [];
  }

  function buildVisuals(index, step) {
    var blocks = parseBlocks(step.body);
    var labels = schemaLabels(index, blocks);
    var mechSentences = sentences(blockText(blocks, "D"));
    var mechanism = labels.map(function (label, i) {
      return {
        label: label,
        detail: clip(mechSentences[i] || mechSentences[mechSentences.length - 1] || blockText(blocks, "H"), 180),
      };
    });
    var caseText = blockText(blocks, "F");
    var question = blockText(blocks, "K") || blockText(blocks, "M");
    var chrono = mechanism.map(function (item, i) {
      return { when: "Étape " + (i + 1), what: item.label + " — " + item.detail };
    });
    return {
      mechanism: mechanism,
      caseStudy: caseText
        ? { title: "Cas d’étude", body: clip(caseText, 520), question: clip(question, 240) }
        : null,
      chrono: chrono,
    };
  }

  function svgText(x, y, text, size) {
    return '<text x="' + x + '" y="' + y + '" fill="#f4f1ea" font-size="' + (size || 12) + '" text-anchor="middle">' + esc(text) + "</text>";
  }

  function wrapLabel(text, max) {
    var words = String(text || "").split(/\s+/);
    var lines = [];
    var cur = "";
    words.forEach(function (w) {
      var next = cur ? cur + " " + w : w;
      if (next.length > max && cur) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
  }

  function flowSvg(nodes) {
    var list = nodes || [];
    var boxW = 150;
    var boxH = 62;
    var gap = 28;
    var per = Math.min(4, Math.max(1, list.length));
    var rows = Math.ceil(list.length / per);
    var width = per * boxW + (per - 1) * gap + 20;
    var height = rows * (boxH + 24) + 10;
    var parts = ['<svg viewBox="0 0 ' + width + " " + height + '" role="img">'];
    list.forEach(function (label, i) {
      var col = i % per;
      var row = Math.floor(i / per);
      var x = 10 + col * (boxW + gap);
      var y = 8 + row * (boxH + 24);
      parts.push('<rect x="' + x + '" y="' + y + '" width="' + boxW + '" height="' + boxH + '" rx="8" fill="#1a1f2a" stroke="#d4af5f"/>');
      wrapLabel(label, 20).forEach(function (line, li) {
        parts.push(svgText(x + boxW / 2, y + 24 + li * 14, line, 12));
      });
      if (col < per - 1 && i < list.length - 1 && Math.floor((i + 1) / per) === row) {
        var ax = x + boxW + 4;
        parts.push('<path d="M' + ax + " " + (y + boxH / 2) + " h" + (gap - 10) + '" stroke="#d4af5f" stroke-width="2" marker-end="url(#pat-arrow)"/>');
      } else if (i < list.length - 1 && col === per - 1) {
        parts.push('<path d="M' + (x + boxW / 2) + " " + (y + boxH) + " v16" + '" stroke="#d4af5f" stroke-width="2"/>');
      }
    });
    parts.push('<defs><marker id="pat-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#d4af5f"/></marker></defs>');
    parts.push("</svg>");
    return parts.join("");
  }

  function branchSvg(d) {
    var width = 640;
    var height = 210;
    return (
      '<svg viewBox="0 0 ' + width + " " + height + '" role="img">' +
      '<rect x="170" y="8" width="300" height="58" rx="8" fill="#1a1f2a" stroke="#d4af5f"/>' +
      svgText(320, 42, d.question, 12) +
      '<path d="M320 66 v24" stroke="#d4af5f" stroke-width="2"/>' +
      '<path d="M150 90 h340" stroke="#d4af5f" stroke-width="2"/>' +
      '<path d="M150 90 v28" stroke="#d4af5f" stroke-width="2"/>' +
      '<path d="M490 90 v28" stroke="#d4af5f" stroke-width="2"/>' +
      '<rect x="20" y="118" width="260" height="78" rx="8" fill="#1a1f2a" stroke="#d4af5f"/>' +
      '<rect x="360" y="118" width="260" height="78" rx="8" fill="#1a1f2a" stroke="#d4af5f"/>' +
      svgText(150, 140, "Oui", 12) +
      svgText(490, 140, "Non", 12) +
      wrapLabel(d.yes, 32).map(function (line, i) { return svgText(150, 158 + i * 14, line, 11); }).join("") +
      wrapLabel(d.no, 32).map(function (line, i) { return svgText(490, 158 + i * 14, line, 11); }).join("") +
      "</svg>"
    );
  }

  function stackSvg(layers) {
    var list = layers || [];
    var width = 640;
    var rowH = 42;
    var height = list.length * rowH + 8;
    var parts = ['<svg viewBox="0 0 ' + width + " " + height + '" role="img">'];
    list.forEach(function (label, i) {
      var y = 4 + i * rowH;
      var inset = i * 18;
      parts.push('<rect x="' + (20 + inset) + '" y="' + y + '" width="' + (600 - inset * 2) + '" height="34" rx="6" fill="#1a1f2a" stroke="#d4af5f"/>');
      parts.push(svgText(320, y + 22, label, 12));
    });
    parts.push("</svg>");
    return parts.join("");
  }

  function barsSvg(items) {
    var list = items || [];
    var width = 640;
    var rowH = 36;
    var height = list.length * rowH + 8;
    var parts = ['<svg viewBox="0 0 ' + width + " " + height + '" role="img">'];
    list.forEach(function (item, i) {
      var y = 6 + i * rowH;
      var w = Math.max(24, Math.round((Number(item.pct) || 0) * 3.2));
      parts.push('<text x="8" y="' + (y + 16) + '" fill="#f4f1ea" font-size="12">' + esc(item.label) + "</text>");
      parts.push('<rect x="250" y="' + y + '" width="' + w + '" height="18" rx="4" fill="#d4af5f"/>');
    });
    parts.push("</svg>");
    return parts.join("");
  }

  function splitSvg(d) {
    var width = 640;
    var height = 168;
    function col(x, title, lines) {
      var out = '<rect x="' + x + '" y="8" width="290" height="150" rx="8" fill="#1a1f2a" stroke="#d4af5f"/>';
      out += svgText(x + 145, 32, title, 13);
      (lines || []).slice(0, 4).forEach(function (line, i) {
        out += svgText(x + 145, 58 + i * 22, line, 12);
      });
      return out;
    }
    return '<svg viewBox="0 0 ' + width + " " + height + '" role="img">' + col(16, d.leftTitle, d.left) + col(334, d.rightTitle, d.right) + "</svg>";
  }

  function diagramSvg(d) {
    if (!d) return "";
    if (d.kind === "branch") return branchSvg(d);
    if (d.kind === "stack") return stackSvg(d.layers);
    if (d.kind === "bars") return barsSvg(d.bars);
    if (d.kind === "split") return splitSvg(d);
    return flowSvg(d.nodes);
  }

  function schemaHtml(index) {
    var step = state.steps[index];
    var visuals = buildVisuals(index, step || { body: "" });
    var diagram = ((window.PATRIMOINE_DIAGRAMS || {})[state.id] || [])[index];
    if (diagram) {
      var caseHtml = "";
      if (visuals.caseStudy) {
        var official = /officiel|service-public/i.test(visuals.caseStudy.body);
        var fictif = /ficti/i.test(visuals.caseStudy.body) && !official;
        caseHtml =
          '<article class="pat-caseboard"><p class="pat-schema-kicker">Cas d’étude</p><p class="pat-case-flag">' +
          (fictif ? "Situation fictive, pas un dossier réel." : "Cas du chapitre, à lire avec la source citée.") +
          "</p><p>" +
          esc(visuals.caseStudy.body) +
          "</p>" +
          (visuals.caseStudy.question ? "<p><strong>À trancher.</strong> " + esc(visuals.caseStudy.question) + "</p>" : "") +
          "</article>";
      }
      return (
        '<div class="pat-visuals"><section class="pat-diagram" aria-label="Schéma du mécanisme">' +
        '<p class="pat-schema-kicker">Schéma du mécanisme</p>' +
        "<h3>" + esc(diagram.title) + "</h3>" +
        diagramSvg(diagram) +
        '<p class="pat-diagram-explain">' + esc(diagram.explain) + "</p>" +
        "</section>" +
        caseHtml +
        "</div>"
      );
    }
    if (!visuals.mechanism.length && !visuals.caseStudy) return "";
    var mech = visuals.mechanism
      .map(function (item, i) {
        return (
          '<li class="pat-mech-card" style="animation-delay:' +
          i * 0.06 +
          's"><span>' +
          (i + 1) +
          "</span><strong>" +
          esc(item.label) +
          "</strong><p>" +
          esc(item.detail) +
          "</p></li>"
        );
      })
      .join("");
    var caseHtml = "";
    if (visuals.caseStudy) {
      var official = /officiel|service-public/i.test(visuals.caseStudy.body);
      var fictif = /ficti/i.test(visuals.caseStudy.body) && !official;
      caseHtml =
        '<article class="pat-caseboard"><p class="pat-schema-kicker">Cas d’étude</p><p class="pat-case-flag">' +
        (fictif ? "Situation fictive, pas un dossier réel." : "Cas du chapitre, à lire avec la source citée.") +
        "</p><p>" +
        esc(visuals.caseStudy.body) +
        "</p>" +
        (visuals.caseStudy.question
          ? "<p><strong>À trancher.</strong> " + esc(visuals.caseStudy.question) + "</p>"
          : "") +
        "</article>";
    }
    return (
      '<div class="pat-visuals">' +
      '<section class="pat-mech" aria-label="Mécanisme du chapitre"><p class="pat-schema-kicker">Mécanisme</p><ol class="pat-mech-grid">' +
      mech +
      "</ol></section>" +
      caseHtml +
      "</div>"
    );
  }

  function moduleChronoHtml(id) {
    var items = MODULE_CHRONO[id] || [];
    if (!items.length) return "";
    return (
      '<section class="pat-panel pat-chrono"><h2>Chronologie du module</h2><ol>' +
      items
        .map(function (item) {
          return "<li><strong>" + esc(item.when) + "</strong><span>" + esc(item.what) + "</span></li>";
        })
        .join("") +
      "</ol><p class=\"pat-muted\">Repères datés déjà vérifiés dans le cours. Le détail se relit dans le chapitre concerné.</p></section>"
    );
  }

  function blocksHtml(body) {
    return parseBlocks(body)
      .map(function (b, i) {
        var tone = "pat-block";
        if (b.key === "J") tone += " pat-block--warn";
        if (b.key === "N" || b.key.indexOf("K") === 0) tone += " pat-block--focus";
        if (b.key === "F" || b.key === "I") tone += " pat-block--case";
        return (
          '<article class="' +
          tone +
          '" style="animation-delay:' +
          Math.min(i, 8) * 0.04 +
          's">' +
          (b.key
            ? '<header><span class="pat-block-key">' +
              esc(b.key) +
              "</span><h3>" +
              esc(b.title) +
              "</h3></header>"
            : "") +
          "<p>" +
          rich(b.text) +
          "</p></article>"
        );
      })
      .join("");
  }

  function renderChapter() {
    var step = state.steps[state.index];
    var stage = document.getElementById("pat-stage");
    var counter = document.getElementById("pat-counter");
    if (!step || !stage) return;
    stage.classList.remove("pat-stage--in");
    stage.innerHTML =
      '<p class="pat-kicker">Chapitre ' +
      (state.index + 1) +
      " / " +
      state.steps.length +
      "</p>" +
      "<h2>" +
      esc(step.title) +
      "</h2>" +
      schemaHtml(state.index) +
      '<div class="pat-blocks">' +
      blocksHtml(step.body) +
      "</div>";
    void stage.offsetWidth;
    stage.classList.add("pat-stage--in");
    if (counter) counter.textContent = state.index + 1 + " / " + state.steps.length;
    document.querySelectorAll("[data-chapter]").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-chapter")) === state.index);
    });
    var prev = document.getElementById("pat-prev");
    var next = document.getElementById("pat-next");
    if (prev) prev.disabled = state.index === 0;
    if (next) next.disabled = state.index >= state.steps.length - 1;
    try {
      history.replaceState(null, "", "?id=" + encodeURIComponent(state.id) + "&ch=" + (state.index + 1));
    } catch (e) {}
    if (typeof setModuleSteps === "function") {
      setModuleSteps(state.id, Math.max(state.index + 1, 1), 12);
    }
  }

  function go(delta) {
    var next = state.index + delta;
    if (next < 0 || next >= state.steps.length) return;
    state.index = next;
    renderChapter();
    var stage = document.getElementById("pat-stage");
    if (stage && stage.scrollIntoView) stage.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderQuiz(form, items, name) {
    form.innerHTML = (items || [])
      .map(function (q, i) {
        var opts = q.a || q.options || [];
        return (
          '<fieldset class="pat-q"><legend>' +
          esc(q.q) +
          "</legend>" +
          opts
            .map(function (opt, j) {
              return (
                '<label class="pat-opt"><input type="radio" name="' +
                name +
                i +
                '" value="' +
                j +
                '"/> <span>' +
                esc(opt) +
                "</span></label>"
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
      '<section class="pat-obj"><h2>Objectifs</h2><ol>' +
      (lesson.objectives || [])
        .map(function (o) {
          return "<li>" + esc(o) + "</li>";
        })
        .join("") +
      "</ol></section>" +
      moduleChronoHtml(id);

    state.steps = lesson.steps || [];
    state.lesson = lesson;
    state.id = id;
    var start = 0;
    try {
      var ch = Number(new URLSearchParams(location.search || "").get("ch") || "1");
      if (ch >= 1 && ch <= state.steps.length) start = ch - 1;
    } catch (e) {}
    state.index = start;

    var nav = document.getElementById("pat-chapters");
    if (nav) {
      nav.innerHTML = state.steps
        .map(function (s, i) {
          return (
            '<button type="button" data-chapter="' +
            i +
            '">' +
            esc(s.title) +
            "</button>"
          );
        })
        .join("");
      nav.querySelectorAll("[data-chapter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.index = Number(btn.getAttribute("data-chapter"));
          renderChapter();
        });
      });
    }
    var prev = document.getElementById("pat-prev");
    var next = document.getElementById("pat-next");
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    renderChapter();

    var atelier = document.getElementById("pat-atelier");
    if (atelier && lesson.atelier && lesson.atelier.length) {
      atelier.hidden = false;
      atelier.innerHTML =
        "<h2>Ateliers</h2>" +
        lesson.atelier
          .map(function (item, i) {
            return (
              '<article class="pat-atelier"><h3>Atelier ' +
              (i + 1) +
              " — " +
              esc(item.title || "") +
              "</h3><p>" +
              rich(item.brief || "") +
              "</p><p><strong>Travail demandé.</strong> " +
              rich(item.task || "") +
              '</p><details><summary>Correction</summary><p>' +
              rich(item.correction || "") +
              "</p></details></article>"
            );
          })
          .join("");
    }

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
        "<p class=\"pat-score\">" +
        r.ok +
        " / " +
        r.total +
        "</p>" +
        (lesson.practice || [])
          .map(function (q) {
            return '<p class="pat-explain"><strong>' + esc(q.q) + "</strong> " + esc(q.explain) + "</p>";
          })
          .join("");
      if (typeof setModulePractice === "function") setModulePractice(id, r.ok, r.total);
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
        "<p class=\"pat-score\">" +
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
            return '<p class="pat-explain"><strong>' + esc(q.q) + "</strong> " + esc(q.explain) + "</p>";
          })
          .join("");
      if (typeof setModuleQuiz === "function") setModuleQuiz(id, r.ok, r.total, 12);
    });

    var drillsPanel = document.getElementById("pat-drills-panel");
    var drillsForm = document.getElementById("pat-drills");
    if (drillsPanel && drillsForm && lesson.drills && lesson.drills.length) {
      drillsPanel.hidden = false;
      renderQuiz(drillsForm, lesson.drills, "pd");
      drillsForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var r = score(drillsForm, lesson.drills, "pd");
        var box = document.getElementById("pat-drills-result");
        box.hidden = false;
        if (r.missing) {
          box.textContent = "Réponds à toutes les questions d’entraînement.";
          return;
        }
        var pct = r.total ? Math.round((r.ok / r.total) * 100) : 0;
        box.innerHTML =
          '<p class="pat-score">' +
          r.ok +
          " / " +
          r.total +
          " (" +
          pct +
          "%).</p>" +
          (lesson.drills || [])
            .map(function (q) {
              return '<p class="pat-explain"><strong>' + esc(q.q) + "</strong> " + esc(q.explain) + "</p>";
            })
            .join("");
      });
    }

    document.getElementById("pat-review").innerHTML =
      "<h2>Fiche de synthèse</h2><p>" + esc(lesson.review || "") + "</p>";
    document.getElementById("pat-glossary").innerHTML =
      "<h2>Glossaire</h2><dl class=\"pat-glossary\">" +
      (lesson.glossary || [])
        .map(function (g) {
          return "<div><dt>" + esc(g.term) + "</dt><dd>" + esc(g.def) + "</dd></div>";
        })
        .join("") +
      "</dl>";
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
  }

  window.bootPatrimoineLesson = boot;
  window.patrimoineParseBlocks = parseBlocks;
  window.patrimoineBuildVisuals = buildVisuals;
})();

document.addEventListener("DOMContentLoaded", function () {
  if (typeof initForgeGate !== "function") return;
  initForgeGate({ requirePremium: true }).then(function (me) {
    if (!me) return;
    if (typeof bootPatrimoineLesson === "function") bootPatrimoineLesson();
  });
});
