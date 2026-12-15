/**
 * Schémas SVG pédagogiques — Intelligence Économique (Lot 1–3).
 * Couleurs écoles : autrichienne or, keynésienne bleu, monétariste vert.
 */
(function (global) {
  "use strict";

  var GOLD = "#ffd700";
  var BLUE = "#5b8def";
  var GREEN = "#3dba7a";
  var MUTED = "#9aa3b2";
  var PANEL = "#12121a";
  var LINE = "#3a3a48";

  function frame(inner, w, h) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      w +
      " " +
      h +
      '" role="img" aria-hidden="true">' +
      '<rect width="' +
      w +
      '" height="' +
      h +
      '" fill="' +
      PANEL +
      '"/>' +
      inner +
      "</svg>"
    );
  }

  var SCHEMAS = {
    "circuit-eco": {
      id: "circuit-eco",
      title: "Circuit économique simplifié",
      caption: "Flux réels (biens/services) et monétaires entre ménages et entreprises.",
      svg: frame(
        '<text x="200" y="28" text-anchor="middle" fill="' +
          GOLD +
          '" font-size="14" font-family="system-ui">Circuit à deux pôles</text>' +
          '<rect x="40" y="70" width="120" height="50" rx="6" fill="none" stroke="' +
          GOLD +
          '"/>' +
          '<text x="100" y="100" text-anchor="middle" fill="#fff" font-size="12">Ménages</text>' +
          '<rect x="240" y="70" width="120" height="50" rx="6" fill="none" stroke="' +
          BLUE +
          '"/>' +
          '<text x="300" y="100" text-anchor="middle" fill="#fff" font-size="12">Entreprises</text>' +
          '<path d="M160 85 H240" stroke="' +
          MUTED +
          '" stroke-width="2" marker-end="url(#ieArr)"/>' +
          '<text x="200" y="78" text-anchor="middle" fill="' +
          MUTED +
          '" font-size="10">Travail</text>' +
          '<path d="M240 105 H160" stroke="' +
          GREEN +
          '" stroke-width="2"/>' +
          '<text x="200" y="122" text-anchor="middle" fill="' +
          GREEN +
          '" font-size="10">Salaires</text>' +
          '<path d="M100 120 V160 H300 V120" stroke="' +
          LINE +
          '" fill="none" stroke-dasharray="4 3"/>' +
          '<text x="200" y="178" text-anchor="middle" fill="' +
          MUTED +
          '" font-size="10">Consommation ↔ production</text>' +
          '<defs><marker id="ieArr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="' +
          MUTED +
          '"/></marker></defs>',
        400,
        200
      ),
    },
    "offre-demande": {
      id: "offre-demande",
      title: "Offre et demande globales (schéma théorique)",
      caption: "Croisement AD/AS — illustration pédagogique, pas un calibrage empirique.",
      svg: frame(
        '<text x="30" y="170" fill="' +
          MUTED +
          '" font-size="11">Y</text>' +
          '<text x="360" y="190" fill="' +
          MUTED +
          '" font-size="11">P</text>' +
          '<line x1="40" y1="180" x2="360" y2="180" stroke="' +
          LINE +
          '"/>' +
          '<line x1="40" y1="180" x2="40" y2="30" stroke="' +
          LINE +
          '"/>' +
          '<path d="M60 150 L320 50" stroke="' +
          BLUE +
          '" stroke-width="2.5" fill="none"/>' +
          '<text x="300" y="48" fill="' +
          BLUE +
          '" font-size="12">AD</text>' +
          '<path d="M60 60 L320 150" stroke="' +
          GOLD +
          '" stroke-width="2.5" fill="none"/>' +
          '<text x="300" y="160" fill="' +
          GOLD +
          '" font-size="12">AS</text>' +
          '<circle cx="190" cy="100" r="4" fill="#fff"/>' +
          '<text x="200" y="96" fill="#fff" font-size="11">Équilibre</text>',
        400,
        210
      ),
    },
    "creation-monetaire": {
      id: "creation-monetaire",
      title: "Création monétaire bancaire (schéma)",
      caption: "Crédit → dépôt → réserves — mécanisme stylisé ; règles prudentielles omises.",
      svg: frame(
        '<rect x="30" y="50" width="100" height="60" rx="6" fill="none" stroke="' +
          GREEN +
          '"/>' +
          '<text x="80" y="85" text-anchor="middle" fill="#fff" font-size="11">Banque</text>' +
          '<rect x="160" y="50" width="100" height="60" rx="6" fill="none" stroke="' +
          GOLD +
          '"/>' +
          '<text x="210" y="85" text-anchor="middle" fill="#fff" font-size="11">Crédit</text>' +
          '<rect x="290" y="50" width="100" height="60" rx="6" fill="none" stroke="' +
          BLUE +
          '"/>' +
          '<text x="340" y="85" text-anchor="middle" fill="#fff" font-size="11">Dépôt</text>' +
          '<path d="M130 80 H160" stroke="' +
          MUTED +
          '" stroke-width="2"/>' +
          '<path d="M260 80 H290" stroke="' +
          MUTED +
          '" stroke-width="2"/>' +
          '<text x="210" y="150" text-anchor="middle" fill="' +
          MUTED +
          '" font-size="11">La monnaie scripturale naît avec le crédit</text>',
        420,
        180
      ),
    },
    "agregats-m": {
      id: "agregats-m",
      title: "Agrégats monétaires (ordre de liquidité)",
      caption: "M0 ⊂ M1 ⊂ M2 ⊂ M3 — définitions exactes varient selon les banques centrales.",
      svg: frame(
        '<rect x="40" y="40" width="320" height="40" fill="rgba(61,186,122,.15)" stroke="' +
          GREEN +
          '"/>' +
          '<text x="200" y="65" text-anchor="middle" fill="#fff" font-size="12">M3 — actifs moins liquides</text>' +
          '<rect x="70" y="90" width="260" height="36" fill="rgba(91,141,239,.18)" stroke="' +
          BLUE +
          '"/>' +
          '<text x="200" y="113" text-anchor="middle" fill="#fff" font-size="12">M2</text>' +
          '<rect x="100" y="136" width="200" height="32" fill="rgba(255,215,0,.12)" stroke="' +
          GOLD +
          '"/>' +
          '<text x="200" y="157" text-anchor="middle" fill="#fff" font-size="12">M1 · M0 au cœur</text>',
        400,
        190
      ),
    },
    "cycle-credit": {
      id: "cycle-credit",
      title: "Phases du cycle (schéma pédagogique)",
      caption: "Expansion → surchauffe → ralentissement → récession → reprise. Pas une prévision.",
      svg: frame(
        '<path d="M40 140 C90 140 110 50 160 50 C210 50 230 150 280 150 C320 150 340 90 370 80" fill="none" stroke="' +
          GOLD +
          '" stroke-width="2.5"/>' +
          '<text x="90" y="170" fill="' +
          MUTED +
          '" font-size="10">Expansion</text>' +
          '<text x="150" y="40" fill="' +
          GOLD +
          '" font-size="10">Surchauffe</text>' +
          '<text x="250" y="175" fill="' +
          MUTED +
          '" font-size="10">Récession</text>' +
          '<text x="340" y="70" fill="' +
          GREEN +
          '" font-size="10">Reprise</text>',
        400,
        200
      ),
    },
    "indicateurs-cycle": {
      id: "indicateurs-cycle",
      title: "Indicateurs avancés / coïncidents / retardés",
      caption: "Classification pédagogique — listes officielles (ex. Conference Board) plus détaillées.",
      svg: frame(
        '<rect x="20" y="50" width="110" height="100" rx="6" fill="none" stroke="' +
          GOLD +
          '"/>' +
          '<text x="75" y="75" text-anchor="middle" fill="' +
          GOLD +
          '" font-size="11">Avancés</text>' +
          '<text x="75" y="100" text-anchor="middle" fill="#fff" font-size="10">Commandes</text>' +
          '<text x="75" y="118" text-anchor="middle" fill="#fff" font-size="10">Courbe taux</text>' +
          '<rect x="145" y="50" width="110" height="100" rx="6" fill="none" stroke="' +
          BLUE +
          '"/>' +
          '<text x="200" y="75" text-anchor="middle" fill="' +
          BLUE +
          '" font-size="11">Coïncidents</text>' +
          '<text x="200" y="100" text-anchor="middle" fill="#fff" font-size="10">PIB · Emploi</text>' +
          '<text x="200" y="118" text-anchor="middle" fill="#fff" font-size="10">Prod. ind.</text>' +
          '<rect x="270" y="50" width="110" height="100" rx="6" fill="none" stroke="' +
          GREEN +
          '"/>' +
          '<text x="325" y="75" text-anchor="middle" fill="' +
          GREEN +
          '" font-size="11">Retardés</text>' +
          '<text x="325" y="100" text-anchor="middle" fill="#fff" font-size="10">Chômage</text>' +
          '<text x="325" y="118" text-anchor="middle" fill="#fff" font-size="10">IPC (souvent)</text>',
        400,
        180
      ),
    },
  };

  var MODULE_SCHEMA = {
    "ie01-science-economique": "offre-demande",
    "ie02-fonctionnement-economie": "circuit-eco",
    "ie03-monnaie-systeme-bancaire": "creation-monetaire",
    "ie04-cycles-economiques": "cycle-credit",
  };

  function getIeSchema(id) {
    return SCHEMAS[id] || null;
  }

  function getIeSchemaForModule(moduleId) {
    var sid = MODULE_SCHEMA[moduleId];
    return sid ? getIeSchema(sid) : null;
  }

  global.IE_SCHEMAS = SCHEMAS;
  global.getIeSchema = getIeSchema;
  global.getIeSchemaForModule = getIeSchemaForModule;
})(typeof window !== "undefined" ? window : global);
