/**
 * Matrice de correspondance — compétences des référentiels × modules Torinvest.
 * Phase 1 : couverture pédagogique = non publiée (cours non rédigés).
 * Sources vérifiées le 19 décembre 2026.
 */
(function (global) {
  "use strict";

  var VERIFIED_AT = "2026-12-19";

  var REFS = [
    {
      id: "rncp-39101",
      label: "RNCP 39101 — Conseiller en gestion de patrimoine",
      level: "Niveau 6",
      status: "Active jusqu’au 31/05/2029",
      certifier: "JURISCAMPUS",
      source: "https://www.francecompetences.fr/recherche/rncp/39101/",
      note: "Fiche officielle consultée. Torinvest ne délivre pas ce titre.",
    },
    {
      id: "rncp-42859",
      label: "RNCP 42859 — Expert conseil en gestion de patrimoine",
      level: "Niveau 7",
      status: "Enregistrée (décision 30/10/2026, échéance 30/10/2029)",
      certifier: "CGPC / CGPC Développement",
      source: "https://www.francecompetences.fr/",
      note: "Remplace RNCP 36074 selon sources de place. Fiche France Compétences à recontrôler avant Phase 4. Torinvest ne délivre pas ce titre.",
    },
    {
      id: "amf-doc-2010-09",
      label: "Instruction AMF DOC-2010-09 — examen généraliste",
      level: "120 questions · 2 h · 80 % A et 80 % C, sans compensation",
      status: "Version consultée : modifiée le 05/07/2022. Révision datée 14/09/2026 applicable au 01/01/2027 — recontrôle obligatoire avant publication du module 13.",
      certifier: "AMF — examen uniquement auprès d’un organisme certifié",
      source:
        "https://www.amf-france.org/sites/institutionnel/files/private/2025-05/instruction-doc-2010-09-sur-la-certification-par-lamf-dun-examen-relatif-aux-connaissances-professionnelles_1.pdf",
      note: "Les examens blancs Torinvest seront pédagogiques et non officiels.",
    },
    {
      id: "amf-doc-2013-07",
      label: "Instruction AMF DOC-2013-07 — compétence professionnelle des CIF",
      level: "Diplôme, formation d’au moins 150 h, ou 2 ans d’expérience",
      status: "Page doctrine AMF consultée",
      certifier: "AMF",
      source: "https://www.amf-france.org/fr/reglementation/doctrine/doc-2013-07",
      note: "La Forge du Patrimoine n’est pas présentée comme satisfaisant à elle seule l’exigence de 150 h d’un organisme habilité.",
    },
    {
      id: "amf-doc-2020-04",
      label: "Instruction AMF DOC-2020-04 — associations professionnelles de CIF",
      level: "Actualisation des connaissances des CIF",
      status: "Page doctrine AMF consultée",
      certifier: "AMF",
      source: "https://www.amf-france.org/fr/reglementation/doctrine/doc-2020-04",
      note: "Référence pour le module réglementation. Pas une habilitation Torinvest.",
    },
  ];

  /** Couverture Phase 1 : planifiée, jamais « acquise ». */
  var ROWS = [
    { ref: "rncp-39101", competency: "Collecter et fiabiliser la situation du client, y compris besoins spécifiques", modules: ["pat-m10", "pat-m11"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Déterminer les objectifs et dresser un audit / bilan patrimonial", modules: ["pat-m02", "pat-m10"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Évaluer le profil de risque, la durabilité et le niveau de risque des investissements", modules: ["pat-m06", "pat-m09", "pat-m10"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Recommandations civiles (régime matrimonial, protection familiale)", modules: ["pat-m03", "pat-m12"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Succession, transmission, mode de détention (démembrement, donation)", modules: ["pat-m03", "pat-m08"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Prévoyance, retraite, solutions d’investissement et portefeuille diversifié", modules: ["pat-m05", "pat-m06", "pat-m09"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Suivi, ajustement et veille réglementaire", modules: ["pat-m10", "pat-m11", "pat-m12"], coverage: "planifie" },
    { ref: "rncp-39101", competency: "Développer un portefeuille clients dans le respect de la réglementation", modules: ["pat-m01", "pat-m11"], coverage: "insuffisant", gap: "Prospection, négociation et fidélisation peu présentes dans le plan des 13 modules — à renforcer en Phase 4." },
    { ref: "rncp-42859", competency: "BC01 — Conduire la relation client en conformité", modules: ["pat-m10", "pat-m11"], coverage: "planifie" },
    { ref: "rncp-42859", competency: "BC02 — Réaliser un bilan patrimonial global (civil, fiscal, social, immobilier)", modules: ["pat-m03", "pat-m04", "pat-m07", "pat-m10"], coverage: "planifie" },
    { ref: "rncp-42859", competency: "BC03 — Concevoir une stratégie patrimoniale globale", modules: ["pat-m09", "pat-m12"], coverage: "planifie" },
    { ref: "rncp-42859", competency: "BC04 — Mettre en œuvre, suivre et actualiser la stratégie", modules: ["pat-m10", "pat-m12"], coverage: "planifie" },
    { ref: "amf-doc-2010-09", competency: "Thèmes 1 à 6 — environnement réglementaire et déontologique (dont catégories A)", modules: ["pat-m01", "pat-m11", "pat-m13"], coverage: "planifie" },
    { ref: "amf-doc-2010-09", competency: "Thèmes 7 à 12 — instruments, gestion collective, marchés, post-marché, comptabilité, fiscalité", modules: ["pat-m04", "pat-m06", "pat-m09", "pat-m13"], coverage: "planifie" },
    { ref: "amf-doc-2010-09", competency: "Examen blanc 120 Q / 2 h / 80 % A et C sans compensation", modules: ["pat-m13"], coverage: "insuffisant", gap: "Banque de questions et examens blancs : Phase 5. Aucune question publiée en Phase 1." },
    { ref: "amf-doc-2013-07", competency: "Comprendre les voies d’accès au statut CIF (diplôme, 150 h, expérience)", modules: ["pat-m01", "pat-m11"], coverage: "planifie" },
    { ref: "amf-doc-2020-04", competency: "Actualisation des connaissances et rôle des associations de CIF", modules: ["pat-m11"], coverage: "planifie" },
  ];

  global.PATRIMOINE_REFS = REFS;
  global.PATRIMOINE_MATRIX = ROWS;
  global.PATRIMOINE_MATRIX_VERIFIED_AT = VERIFIED_AT;
})(typeof window !== "undefined" ? window : globalThis);
