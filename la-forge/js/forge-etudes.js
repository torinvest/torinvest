/**
 * Les Études Torinvest — bibliothèque et fiche d’étude.
 * Le contenu vient de etudes-data.js, généré depuis docs/etudes/sources.
 */
(function () {
  "use strict";

  function catalog() {
    return window.TORINVEST_ETUDES || { etudes: [], categories: [] };
  }

  function published() {
    return (catalog().etudes || []).filter(function (e) {
      return e && e.statut === "publie";
    });
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inline(text) {
    return esc(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function studyHref(study) {
    return "/etudes/etude.html?slug=" + encodeURIComponent(study.slug);
  }

  function formatDate(iso) {
    if (!iso) return "";
    var parts = String(iso).split("-");
    if (parts.length !== 3) return iso;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function cardHtml(study, featured) {
    return (
      '<article class="etu-card' + (featured ? " etu-card--featured" : "") + '">' +
      '<a class="etu-card-visual" href="' + studyHref(study) + '">' +
      '<img src="' + esc(study.visuelCouverture.src) + '" alt="' + esc(study.visuelCouverture.alt) + '" width="836" height="470" />' +
      "</a>" +
      '<div class="etu-card-body">' +
      '<p class="etu-kicker">' + esc(study.categorie) + " · étude " + esc(study.dateOriginale.valeur) + "</p>" +
      "<h2><a href=\"" + studyHref(study) + "\">" + esc(study.title) + "</a></h2>" +
      '<p class="etu-muted">' + esc(study.sousTitre) + "</p>" +
      "<p>" + esc(study.resume) + "</p>" +
      '<p class="etu-meta">Publiée le ' + esc(formatDate(study.datePublication)) +
      (study.duree ? " · " + esc(study.duree) : "") + "</p>" +
      '<a class="btn btn-primary" href="' + studyHref(study) + '">Lire l’étude</a>' +
      "</div></article>"
    );
  }

  function bootIndex() {
    var root = document.getElementById("etudes-root");
    if (!root) return;
    var studies = published();
    var state = { q: "", categorie: "", tag: "", tri: "recent", origine: "" };

    function matches(study) {
      var hay = [study.title, study.sousTitre, study.resume, study.categorie]
        .concat(study.tags || [], study.auteurs || [])
        .join(" ")
        .toLowerCase();
      if (state.q && hay.indexOf(state.q) === -1) return false;
      if (state.categorie && study.categorie !== state.categorie) return false;
      if (state.tag && (study.tags || []).indexOf(state.tag) === -1) return false;
      if (state.origine && String(study.dateOriginale.valeur) !== state.origine) return false;
      return true;
    }

    function sorted(list) {
      return list.slice().sort(function (a, b) {
        var cmp = String(a.datePublication).localeCompare(String(b.datePublication));
        return state.tri === "ancien" ? cmp : -cmp;
      });
    }

    function render() {
      var visible = sorted(studies.filter(matches));
      var featured = visible[0];
      var tags = [];
      var years = [];
      studies.forEach(function (s) {
        (s.tags || []).forEach(function (t) {
          if (tags.indexOf(t) === -1) tags.push(t);
        });
        var y = String(s.dateOriginale.valeur);
        if (years.indexOf(y) === -1) years.push(y);
      });

      var html = "";
      html += '<form class="etu-filters" id="etu-filters">';
      html += '<label>Recherche <input type="search" name="q" value="' + esc(state.q) + '" placeholder="Mot-clé, auteur, thème" /></label>';
      html += '<label>Catégorie <select name="categorie"><option value="">Toutes</option>';
      (catalog().categories || []).forEach(function (c) {
        html += '<option value="' + esc(c) + '"' + (state.categorie === c ? " selected" : "") + ">" + esc(c) + "</option>";
      });
      html += "</select></label>";
      html += '<label>Tag <select name="tag"><option value="">Tous</option>';
      tags.forEach(function (t) {
        html += '<option value="' + esc(t) + '"' + (state.tag === t ? " selected" : "") + ">" + esc(t) + "</option>";
      });
      html += "</select></label>";
      html += '<label>Année d’origine <select name="origine"><option value="">Toutes</option>';
      years.forEach(function (y) {
        html += '<option value="' + esc(y) + '"' + (state.origine === y ? " selected" : "") + ">" + esc(y) + "</option>";
      });
      html += "</select></label>";
      html += '<label>Tri publication Torinvest <select name="tri">';
      html += '<option value="recent"' + (state.tri === "recent" ? " selected" : "") + ">Plus récentes</option>";
      html += '<option value="ancien"' + (state.tri === "ancien" ? " selected" : "") + ">Plus anciennes</option>";
      html += "</select></label></form>";

      if (!studies.length) {
        html += '<p class="etu-empty" role="status">Aucune étude n’est publiée pour le moment.</p>';
      } else if (!visible.length) {
        html += '<p class="etu-empty" role="status">Aucune étude ne correspond à ces critères.</p>';
      } else {
        html += '<section aria-labelledby="etu-featured-title"><h2 id="etu-featured-title">Dernière étude</h2>';
        html += cardHtml(featured, true) + "</section>";
        if (visible.length > 1) {
          html += '<section aria-labelledby="etu-list-title"><h2 id="etu-list-title">Toutes les études</h2><div class="etu-grid">';
          visible.slice(1).forEach(function (s) { html += cardHtml(s, false); });
          html += "</div></section>";
        }
      }
      root.innerHTML = html;
      var form = document.getElementById("etu-filters");
      form.addEventListener("input", onFilter);
      form.addEventListener("change", onFilter);
    }

    function onFilter(ev) {
      var form = ev.currentTarget;
      state.q = String(form.q.value || "").trim().toLowerCase();
      state.categorie = form.categorie.value;
      state.tag = form.tag.value;
      state.origine = form.origine.value;
      state.tri = form.tri.value;
      render();
      var again = document.getElementById("etu-filters");
      if (again && ev.target && ev.target.name) {
        var field = again.elements[ev.target.name];
        if (field && field.focus) field.focus();
      }
    }

    render();
  }

  function blockHtml(block) {
    if (block.type === "p") return "<p>" + inline(block.text) + "</p>";
    if (block.type === "h3") return "<h3>" + esc(block.text) + "</h3>";
    if (block.type === "ul") {
      return "<ul>" + block.items.map(function (item) { return "<li>" + inline(item) + "</li>"; }).join("") + "</ul>";
    }
    if (block.type === "table") {
      var head = "<tr>" + block.headers.map(function (h) { return "<th>" + inline(h) + "</th>"; }).join("") + "</tr>";
      var body = block.rows.map(function (row) {
        return "<tr>" + row.map(function (cell) { return "<td>" + inline(cell) + "</td>"; }).join("") + "</tr>";
      }).join("");
      return '<div class="etu-table-wrap"><table>' + head + body + "</table></div>";
    }
    if (block.type === "figure") {
      return (
        '<figure class="etu-figure">' +
        '<button type="button" class="etu-figure-open" data-full="' + esc(block.src) + '" data-alt="' + esc(block.alt) + '">' +
        '<img src="' + esc(block.src) + '" alt="' + esc(block.alt) + '" width="836" height="470" loading="lazy" />' +
        "</button>" +
        "<figcaption>" + esc(block.caption) + " <span>" + esc(block.credit) + "</span></figcaption>" +
        '<a class="etu-download" href="' + esc(block.src) + '" download>Télécharger le visuel</a>' +
        "</figure>"
      );
    }
    return "";
  }

  function sourceHtml(source) {
    var links = (source.links || []).map(function (link) {
      return '<a href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label) + "</a>";
    }).join(" · ");
    var doi = (source.dois || []).map(function (d) {
      return '<a href="https://doi.org/' + esc(d) + '" target="_blank" rel="noopener noreferrer">DOI ' + esc(d) + "</a>";
    }).join(" · ");
    return (
      "<li><span class=\"etu-source-type\">" + esc(source.type) + "</span> " +
      inline(source.text.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1")) +
      (links ? "<div class=\"etu-source-links\">" + links + (doi ? " · " + doi : "") + "</div>" : "") +
      "</li>"
    );
  }

  function bootDetail() {
    var root = document.getElementById("etude-root");
    if (!root) return;
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("slug") || "";
    var studies = published();
    var study = studies.filter(function (s) { return s.slug === slug; })[0];
    if (!study) {
      root.innerHTML = '<p class="etu-empty" role="status">Cette étude n’est pas publiée. <a href="/etudes/index.html">Retour à la bibliothèque</a></p>';
      return;
    }
    document.title = study.title + " — Les Études Torinvest";

    var html = "";
    html += '<p class="etu-back"><a href="/etudes/index.html">← Les Études Torinvest</a></p>';
    html += '<header class="etu-study-head">';
    html += '<p class="etu-kicker">' + esc(study.categorie) + "</p>";
    html += "<h1>" + esc(study.title) + "</h1>";
    html += '<p class="etu-lead">' + esc(study.sousTitre) + "</p>";
    html += '<p class="etu-meta">' + esc(study.auteurs.join(", ")) + "<br />" + esc(study.organisme) + "</p>";
    html += '<p class="etu-meta">Étude originale : ' + esc(study.dateOriginale.libelle) +
      " · Publication Torinvest : " + esc(formatDate(study.datePublication));
    if (study.dateMiseAJour) html += " · Mise à jour : " + esc(formatDate(study.dateMiseAJour));
    html += "</p>";
    html += '<p class="etu-tags">' + (study.tags || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</p>";
    html += "</header>";

    html += '<section class="etu-panel"><h2>Résumé</h2><p>' + esc(study.resume) + "</p><p>" + esc(study.interet) + "</p>";
    if (study.duree) html += '<p class="etu-meta">Durée indicative : ' + esc(study.duree) + (study.niveau ? " · " + esc(study.niveau) : "") + "</p>";
    html += "</section>";

    if (study.objectifs && study.objectifs.length) {
      html += '<section class="etu-panel"><h2>Objectifs</h2>';
      study.objectifs.forEach(function (o) { html += "<p>" + esc(o) + "</p>"; });
      html += "</section>";
    }

    html += '<nav class="etu-toc" aria-label="Sommaire"><h2>Sommaire</h2><ol>';
    study.sections.forEach(function (section) {
      html += '<li><a href="#' + esc(section.id) + '">' + esc(section.title) + "</a></li>";
    });
    html += '<li><a href="#exercices">Exercices</a></li><li><a href="#quiz">Quiz</a></li><li><a href="#sources">Sources</a></li>';
    html += "</ol></nav>";

    study.sections.forEach(function (section) {
      html += '<section class="etu-section" id="' + esc(section.id) + '"><h2>' + esc(section.title) + "</h2>";
      section.blocks.forEach(function (block) { html += blockHtml(block); });
      html += "</section>";
    });

    html += '<section class="etu-section" id="exercices"><h2>Exercices d’application</h2>';
    (study.exercices || []).forEach(function (ex, idx) {
      var corr = (study.corrections || []).filter(function (c) { return c.n === idx + 1; })[0];
      html += "<article class=\"etu-exercise\"><h3>" + esc(ex.title) + "</h3><p>" + esc(ex.prompt) + "</p>";
      if (corr) {
        html += "<details><summary>Voir le corrigé</summary><p>" + esc(corr.text) + "</p></details>";
      }
      html += "</article>";
    });
    html += "</section>";

    html += '<section class="etu-section" id="quiz"><h2>Quiz de validation</h2>';
    html += '<p class="etu-muted">Huit questions. Le corrigé s’affiche après validation. Aucun score historique n’est enregistré.</p>';
    html += '<form id="etu-quiz">';
    (study.quiz || []).forEach(function (q, idx) {
      html += "<fieldset><legend>" + (idx + 1) + ". " + esc(q.question) + "</legend>";
      q.choices.forEach(function (choice) {
        html += '<label><input type="radio" name="' + esc(q.id) + '" value="' + esc(choice.id) + '" /> ' +
          esc(choice.id) + ". " + esc(choice.text) + "</label>";
      });
      html += '<p class="etu-quiz-feedback" data-feedback="' + esc(q.id) + '" hidden></p></fieldset>';
    });
    html += '<button type="submit" class="btn btn-primary">Valider le quiz</button>';
    html += '<p id="etu-quiz-score" class="etu-quiz-score" role="status"></p></form></section>';

    html += '<section class="etu-section" id="sources"><h2>Sources et références</h2><ol class="etu-sources">';
    (study.sources || []).forEach(function (source) { html += sourceHtml(source); });
    html += "</ol>";
    if (study.editorialNote) html += '<p class="etu-note">' + esc(study.editorialNote) + "</p>";
    html += "</section>";

    if (study.misesAJour && study.misesAJour.length) {
      html += '<section class="etu-section" id="mises-a-jour"><h2>Notes de suivi</h2>';
      study.misesAJour.forEach(function (note) {
        html += "<article><h3>" + esc(note.date) + " — " + esc(note.titre) + "</h3>";
        html += "<p><strong>Faits observés.</strong> " + esc(note.faits) + "</p>";
        html += "<p><strong>Lecture Torinvest.</strong> " + esc(note.lecture) + "</p>";
        html += "<p><strong>Hypothèses.</strong> " + esc(note.hypotheses) + "</p></article>";
      });
      html += "</section>";
    }

    var others = studies.filter(function (s) { return s.slug !== study.slug; });
    if (others.length) {
      html += '<nav class="etu-related" aria-label="Autres études">';
      others.forEach(function (s) {
        html += '<a href="' + studyHref(s) + '">' + esc(s.title) + "</a>";
      });
      html += "</nav>";
    }

    root.innerHTML = html;
    wireLightbox(root);
    wireQuiz(study);
  }

  function wireLightbox(root) {
    var dialog = document.getElementById("etu-lightbox");
    if (!dialog) return;
    var img = dialog.querySelector("img");
    var download = dialog.querySelector("[data-lightbox-download]");
    root.querySelectorAll(".etu-figure-open").forEach(function (btn) {
      btn.addEventListener("click", function () {
        img.src = btn.getAttribute("data-full");
        img.alt = btn.getAttribute("data-alt") || "";
        if (download) {
          download.href = btn.getAttribute("data-full");
          download.setAttribute("download", "");
        }
        if (dialog.showModal) dialog.showModal();
      });
    });
    dialog.addEventListener("click", function (ev) {
      if (ev.target === dialog) dialog.close();
    });
  }

  function wireQuiz(study) {
    var form = document.getElementById("etu-quiz");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var score = 0;
      (study.quiz || []).forEach(function (q) {
        var chosen = form.querySelector('input[name="' + q.id + '"]:checked');
        var feedback = form.querySelector('[data-feedback="' + q.id + '"]');
        var ok = chosen && chosen.value === q.answer;
        if (ok) score += 1;
        var correct = q.choices.filter(function (c) { return c.id === q.answer; })[0];
        feedback.hidden = false;
        feedback.className = "etu-quiz-feedback " + (ok ? "is-ok" : "is-bad");
        feedback.textContent = ok
          ? "Bonne réponse."
          : "Réponse attendue : " + q.answer + (correct ? " — " + correct.text : "") + ".";
      });
      var out = document.getElementById("etu-quiz-score");
      out.textContent = score + " / " + study.quiz.length + " bonnes réponses.";
    });
  }

  window.bootEtudesIndex = bootIndex;
  window.bootEtudesDetail = bootDetail;
})();
