# La Forge du Patrimoine — suivi de projet

Date de suivi : 19 décembre 2026 (Europe/Paris).

## Phase en cours

**Cours des 13 modules.** Le laboratoire, le cabinet virtuel et les examens blancs AMF ne sont pas ouverts.

## Fonctionnalités développées

- Catalogue natif `/forge-patrimoine/` (hub, matrice, mentions).
- Navigation membre (colonne Parcours) et carte dashboard.
- Gate Premium serveur : préfixe `/forge-patrimoine/` + assets `patrimoine-course-data.js` et `patrimoine-matrix.js`.
- Mentions de conformité affichées sur le hub et la page mentions.

## Modules réellement rédigés

Les 13 modules ont un cours développé, des exercices, des ateliers, un quiz et des sources. **240 h publiées**, charge d’étude estimée : lecture guidée, exercices, corrections, ateliers et quiz. Le module 13 ajoute 120 questions d’entraînement commentées. Ce n’est pas une durée de visio. Les seuils non revérifiés (LMNP, micro-foncier, plafonds PER, Dutreil) ne sont pas inventés : le cours dit de les lire dans le texte à jour.

| Module | Cible | Publié | Statut |
|--------|------:|-------:|--------|
| 01 Le métier de CGP | 10 h | 10 h | Publié |
| 02 Fondamentaux du patrimoine | 15 h | 15 h | Publié |
| 03 Droit civil et patrimonial | 20 h | 20 h | Publié |
| 04 Fiscalité française | 20 h | 20 h | Publié |
| 05 Épargne, assurance et retraite | 15 h | 15 h | Publié |
| 06 Marchés et instruments financiers | 25 h | 25 h | Publié |
| 07 Patrimoine immobilier | 25 h | 25 h | Publié |
| 08 Succession et transmission | 15 h | 15 h | Publié |
| 09 Macroéconomie et allocation | 15 h | 15 h | Publié |
| 10 Audit et bilan patrimonial | 15 h | 15 h | Publié |
| 11 Réglementation | 15 h | 15 h | Publié |
| 12 Ingénierie patrimoniale | 10 h | 10 h | Publié |
| 13 Préparation AMF | 40 h | 40 h | Publié |

Cible catalogue : 240 h (200 + 40). Le total écosystème affiché (~300 h) **n’inclut pas** ces 240 h : le compteur historique des autres parcours n’a pas été modifié.

## Questions originales

0 publiée. Objectif ultérieur : ≥ 1 000, sans duplication artificielle.

## Sources vérifiées (19/12/2026)

- RNCP 39101 — fiche France Compétences : active, niveau 6, certificateur JURISCAMPUS, échéance 31/05/2029. https://www.francecompetences.fr/recherche/rncp/39101/
- RNCP 42859 — niveau 7, décision d’enregistrement 30/10/2026, échéance 30/10/2029 (sources de place + relevé France Compétences). Fiche détaillée à recontrôler avant Phase 4.
- AMF DOC-2010-09 — PDF consulté (version modifiée 05/07/2022) : 120 questions, 2 h, 80 % catégorie A et 80 % catégorie C, sans compensation. 12 thèmes.
- AMF DOC-2009-29 — Q/R certification, position modifiée 16/06/2025, entrée en vigueur 01/01/2026 : confirme 120 QCM, 2 h, seuils non fongibles, examen uniquement auprès d’un organisme certifié.
- AMF DOC-2013-07 — compétence professionnelle des CIF (diplôme, formation ≥ 150 h, ou 2 ans d’expérience).
- AMF DOC-2020-04 — associations professionnelles de CIF et actualisation des connaissances.

**Alerte :** une version de DOC-2010-09 datée du 14/09/2026 serait applicable au 01/01/2027. Le module 13 ne doit pas être publié sans recontrôle de cette version.

## Simulateurs opérationnels

0. Le laboratoire n’est pas ouvert.

## Tests exécutés

Voir `scripts/test-forge-patrimoine.js` et `scripts/check-patrimoine-volume.js` (catalogue, 240 h, volume des chapitres, gate, mentions).

## Anomalies restantes

- Aucun cours, exercice, QCM, simulateur, dossier client, examen, dashboard de progression patrimoniale, espace formateur, attestation.
- Matrice : prospection / fidélisation RNCP 39101 signalée insuffisante dans le plan.
- Progression élève : le store actuel `/api/progress` ne doit pas recevoir d’IDs `pat-*` tant que les règles d’unlock trading ne sont pas étendues sans régression. À traiter en Phase 2 avec un espace de progression dédié ou une extension non destructive.

## Travaux à réaliser

Phase 2 : rédiger intégralement les modules 1 et 2 (structure A–Q), exercices corrigés, premiers QCM, fiches, premiers simulateurs testés. Ne publier un chapitre qu’après vérification des sources.
