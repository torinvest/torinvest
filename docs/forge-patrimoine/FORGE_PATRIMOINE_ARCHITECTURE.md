# Architecture — La Forge du Patrimoine

## Principe

Filière native de La Forge, même modèle que l’Intelligence Économique : shells sous `/forge-patrimoine/`, données JS Premium, gate client + middleware serveur.

## URLs Phase 1

| URL | Rôle |
|-----|------|
| `/forge-patrimoine/index.html` | Catalogue des 13 modules |
| `/forge-patrimoine/matrice.html` | Matrice référentiels × modules |
| `/forge-patrimoine/mentions.html` | Mentions légales du parcours |

## Données

- `la-forge/js/patrimoine-course-data.js` — modules, chapitres, heures cibles / publiées
- `la-forge/js/patrimoine-matrix.js` — référentiels et correspondances
- `la-forge/js/forge-patrimoine.js` — rendu

Statuts de contenu prévus : brouillon, en cours de rédaction, en attente de vérification, validé, publié, à actualiser, archivé.

## Permissions

- Login + abonnement Premium (même règle que IE).
- Assets catalogue et matrice en `PREMIUM_ASSET_EXACT` (401 si non autorisé).

## Phases suivantes (non livrées)

Progression dédiée, leçons, laboratoire (paramètres fiscaux versionnés hors composants), cabinet virtuel, centre d’examens, admin, attestation interne.
