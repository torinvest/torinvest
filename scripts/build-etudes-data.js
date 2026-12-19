#!/usr/bin/env node
/**
 * Génère la-forge/js/etudes-data.js à partir des sources éditoriales.
 * Source de vérité : docs/etudes/sources/*.md
 * Ne pas éditer le fichier généré à la main.
 */
"use strict";

var fs = require("fs");
var path = require("path");

var root = path.join(__dirname, "..");
var mdPath = path.join(root, "docs/etudes/sources/Cours_Rapport_Meadows.md");
var outPath = path.join(root, "la-forge/js/etudes-data.js");

function slugify(text) {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

function parseTable(lines, start) {
  var rows = [];
  var i = start;
  while (i < lines.length && /^\|/.test(lines[i])) {
    var cells = lines[i]
      .split("|")
      .slice(1, -1)
      .map(function (c) { return c.trim(); });
    if (!cells.every(function (c) { return /^:?-+:?$/.test(c); })) rows.push(cells);
    i += 1;
  }
  return { block: { type: "table", headers: rows[0] || [], rows: rows.slice(1) }, next: i };
}

function headingKey(line) {
  return String(line || "").replace(/\u2019/g, "'");
}

function parseMarkdownBody(md) {
  var lines = md.split("\n");
  var sections = [];
  var current = null;
  var started = false;
  var i = 0;

  function ensure() {
    if (!current) {
      current = { id: "ouverture", title: "Ouverture", blocks: [] };
      sections.push(current);
    }
  }

  while (i < lines.length) {
    var line = lines[i];
    var key = headingKey(line);
    if (/^## Sources et références/.test(key) || /^## Quiz de validation/.test(key) || /^## Exercices d'application/.test(key) || /^## Corrigé de référence/.test(key)) {
      break;
    }
    if (/^# /.test(line) || /^## Objectifs pédagogiques/.test(key)) {
      i += 1;
      continue;
    }
    if (/^## /.test(line)) {
      var title = line.replace(/^##\s+/, "").trim();
      started = true;
      current = { id: slugify(title), title: title, blocks: [] };
      sections.push(current);
      i += 1;
      continue;
    }
    if (!started) {
      i += 1;
      continue;
    }
    if (/^### /.test(line)) {
      ensure();
      current.blocks.push({ type: "h3", text: line.replace(/^###\s+/, "").trim() });
      i += 1;
      continue;
    }
    var img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
    if (img) {
      ensure();
      var file = img[2].split("/").pop();
      current.blocks.push({
        type: "figure",
        src: "/img/etudes/meadows/" + file,
        alt: img[1],
        caption: img[1],
        credit: "Création pédagogique Torinvest. Schéma, pas une série originale du rapport."
      });
      i += 1;
      continue;
    }
    if (/^\|/.test(line)) {
      ensure();
      var table = parseTable(lines, i);
      current.blocks.push(table.block);
      i = table.next;
      continue;
    }
    if (/^[-*] /.test(line)) {
      ensure();
      var items = [];
      while (i < lines.length && /^[-*] /.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, "").trim());
        i += 1;
      }
      current.blocks.push({ type: "ul", items: items });
      continue;
    }
    if (!line.trim() || /^---+$/.test(line.trim()) || /^\*\*Torinvest/.test(line) || /^- /.test(line) === false && /^-\s/.test(line)) {
      i += 1;
      continue;
    }
    if (/^- /.test(line)) {
      i += 1;
      continue;
    }
    // Skip the metadata bullet list under the title.
    if (/^-\s/.test(line) || /^-\s*\*\*/.test(line) || /^-\s/.test(line)) {
      i += 1;
      continue;
    }
    if (line.indexOf("- Étude originale") === 0 || line.indexOf("- Commanditaire") === 0 || line.indexOf("- Équipe") === 0 || line.indexOf("- Auteurs") === 0 || line.indexOf("- Catégorie") === 0 || line.indexOf("- Niveau") === 0 || line.indexOf("- Durée") === 0 || line.indexOf("- Date de rédaction") === 0 || line.indexOf("- Repère de veille") === 0) {
      i += 1;
      continue;
    }
    ensure();
    var para = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !/^#{1,3} /.test(lines[i]) && !/^!\[/.test(lines[i]) && !/^\|/.test(lines[i]) && !/^[-*] /.test(lines[i])) {
      para.push(lines[i].trim());
      i += 1;
    }
    current.blocks.push({ type: "p", text: para.join(" ") });
  }

  var objectives = [];
  var obj = md.split(/## Objectifs pédagogiques/)[1];
  if (obj) {
    var paraObj = obj.split(/\n## /)[0].trim();
    if (paraObj) objectives.push(paraObj);
  }

  var exercises = [];
  var ex = md.split(/## Exercices d['\u2019]application/)[1];
  if (ex) {
    ex.split(/\n## /)[0].split(/### /).slice(1).forEach(function (chunk, idx) {
      var parts = chunk.trim().split("\n");
      exercises.push({
        id: "ex-" + (idx + 1),
        title: parts[0].trim(),
        prompt: parts.slice(1).join(" ").trim()
      });
    });
  }

  var corrections = [];
  var cor = md.split("## Corrigé de référence")[1];
  if (cor) {
    cor.split(/\n## /)[0].split("\n").forEach(function (line) {
      var m = line.match(/^(\d+)\.\s+(.*)$/);
      if (m) corrections.push({ n: Number(m[1]), text: m[2].trim() });
    });
  }

  var quiz = [];
  var quizRaw = md.split("## Quiz de validation")[1];
  var answers = {};
  if (quizRaw) {
    var quizBody = quizRaw.split(/\n## /)[0];
    var ans = quizBody.match(/Réponses\s*:\s*(.+)/);
    if (ans) {
      ans[1].split(",").forEach(function (pair) {
        var bits = pair.trim().split("-");
        answers[bits[0]] = String(bits[1] || "").replace(/[^A-C]/g, "");
      });
    }
    quizBody.split("\n").forEach(function (line) {
      var m = line.match(/^(\d+)\.\s+(.*)$/);
      if (!m) return;
      var rest = m[2];
      var choices = [];
      rest.replace(/\s([A-C])\.\s/g, "\n$1. ").split("\n").forEach(function (part, idx) {
        if (idx === 0) return;
        var cm = part.match(/^([A-C])\.\s+(.*)$/);
        if (cm) choices.push({ id: cm[1], text: cm[2].trim() });
      });
      var qText = rest.split(/\sA\.\s/)[0].trim();
      quiz.push({
        id: "q" + m[1],
        question: qText,
        choices: choices,
        answer: answers[m[1]]
      });
    });
  }

  var sources = [];
  var src = md.split("## Sources et références")[1] || "";
  var note = "";
  src.split("\n").forEach(function (line) {
    var m = line.match(/^(\d+)\.\s+(.*)$/);
    if (m) {
      var text = m[2];
      var links = [];
      text.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, function (_, label, url) {
        links.push({ label: label, url: url });
        return "";
      });
      var dois = [];
      links.forEach(function (l) {
        var d = l.url.match(/doi\.org\/(10\.\S+)/);
        if (d) dois.push(d[1].replace(/[).,]+$/, ""));
      });
      var doi = dois[0] || null;
      var type = "primaire";
      if (/Herrington|Nebel|corrigendum|still prescient|30-Year/i.test(text)) type = "suivi empirique";
      if (/Critique/i.test(text)) type = "critique";
      sources.push({
        n: Number(m[1]),
        text: text.replace(/\*\*/g, ""),
        links: links,
        doi: doi,
        dois: dois,
        type: type
      });
    }
    if (/^\*\*Note éditoriale/.test(line)) note = line.replace(/\*\*/g, "").trim();
  });

  return {
    objectives: objectives,
    sections: sections.filter(function (s) { return s.blocks.length; }),
    exercises: exercises,
    corrections: corrections,
    quiz: quiz,
    sources: sources,
    editorialNote: note
  };
}

var rawMd = fs.readFileSync(mdPath, "utf8").replace(/\r\n/g, "\n");
var parsed = parseMarkdownBody(rawMd);

var study = {
  id: "etude-meadows-1972",
  slug: "les-limites-a-la-croissance-rapport-meadows",
  title: "Les limites à la croissance — Le rapport Meadows",
  sousTitre: "Comprendre la dynamique des systèmes, les ressources et la croissance mondiale",
  resume: "Lecture pédagogique du rapport Meadows (1972) : croissance exponentielle, modèle World3, boucles de rétroaction, scénarios et critiques. Ce n’est ni une prévision datée, ni un signal de trading.",
  interet: "L’étude aide à distinguer une trajectoire simulée d’une prévision, et à relier ressources, pollution et croissance sans isoler chaque contrainte.",
  auteurs: [
    "Donella H. Meadows",
    "Dennis L. Meadows",
    "Jørgen Randers",
    "William W. Behrens III"
  ],
  organisme: "Club de Rome · équipe du Massachusetts Institute of Technology (MIT)",
  dateOriginale: { precision: "annee", valeur: "1972", libelle: "1972, travaux lancés en 1970" },
  datePublication: "2026-12-19",
  dateMiseAJour: null,
  statut: "publie",
  categorie: "Macroéconomie",
  tags: [
    "Club de Rome",
    "MIT",
    "World3",
    "croissance exponentielle",
    "ressources",
    "énergie",
    "pollution",
    "dynamique des systèmes"
  ],
  niveau: "Accessible, avec prolongements intermédiaires",
  duree: "40 à 50 minutes",
  visuelCouverture: {
    src: "/img/etudes/meadows/01-les-limites-a-la-croissance.png",
    alt: "Les limites à la croissance : aperçu du modèle World3 et de deux trajectoires possibles",
    credit: "Création pédagogique Torinvest"
  },
  objectifs: parsed.objectives,
  sections: parsed.sections,
  exercices: parsed.exercises,
  corrections: parsed.corrections,
  quiz: parsed.quiz,
  sources: parsed.sources,
  editorialNote: parsed.editorialNote,
  misesAJour: [],
  etudesLiees: []
};

var catalog = {
  titre: "Les Études Torinvest",
  sousTitre: "Comprendre les grandes études pour mieux lire l’économie, la finance et les marchés.",
  categories: ["Macroéconomie"],
  etudes: [study]
};

var banner = "/* Généré par scripts/build-etudes-data.js — ne pas éditer à la main. */\n";
var body = "window.TORINVEST_ETUDES = " + JSON.stringify(catalog, null, 2) + ";\n";
fs.writeFileSync(outPath, banner + body);

var words = JSON.stringify(parsed).split(/\s+/).length;
console.log("sections", study.sections.length);
console.log("exercises", study.exercices.length, "corrections", study.corrections.length, "quiz", study.quiz.length, "sources", study.sources.length);
console.log("figures", study.sections.reduce(function (n, s) {
  return n + s.blocks.filter(function (b) { return b.type === "figure"; }).length;
}, 0));
console.log("approx tokens", words);
if (study.quiz.length !== 8) throw new Error("quiz incomplet");
if (study.sources.length !== 8) throw new Error("sources incomplètes");
if (study.exercices.length !== 5) throw new Error("exercices incomplets");
if (study.quiz.some(function (q) { return !q.answer || q.choices.length < 2; })) throw new Error("quiz mal formé");
