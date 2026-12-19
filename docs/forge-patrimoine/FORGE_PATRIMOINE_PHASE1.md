# Rapport d’avancement — Phase 1

Date : 19 décembre 2026.

## Audit

La Forge est une app Express/PM2 (`app.torinvest-trading.com`) avec shells HTML, JS statiques, gate client `initForgeGate({ requirePremium: true })` et middleware serveur `middleware-require-subscribed.js`.

Filières existantes réutilisées comme modèle d’intégration, sans les modifier fonctionnellement :

- Formation ÉLITE `/course/`
- Crypto `/crypto/`
- Quant Academy `/quant-academy/` (accès Premium ou grant)
- Intelligence Économique `/intelligence-economique/`
- Fondamental, Masterclass

Progression : `progress.js` + `/api/progress`, IDs autorisés = modules trading. Les nouvelles filières IE/Quant ont leur propre index de déblocage. La filière patrimoine ne doit pas écrire dans le store trading en Phase 1 (aucun cours).

Logo officiel réutilisé : `/img/torinvest-logo-full.png`. Direction : noir, anthracite, or, blanc, gris métallisé. CSS dédié `forge-patrimoine.css`, sans Google Fonts (CSP).

## Intégration réalisée

- Structure des 13 modules et de leurs chapitres, statut non publié.
- Catalogue, matrice, mentions.
- Navigation et dashboard.
- Permissions Premium serveur.
- Total horaire écosystème inchangé (~300 h) : les 240 h cibles ne sont pas comptées comme livrées.

## Hors Phase 1

Rédaction des cours, simulateurs, cabinet virtuel, centre d’examens, dashboard pédagogique détaillé, admin formateur, attestation.

## Conformité

Les mentions imposées sont affichées. Aucune reconnaissance officielle n’est revendiquée.
