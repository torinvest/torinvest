# L'Intelligence Économique — suivi de projet

**Signature :** La force d'un esprit libre.  
**Branche :** `cursor/intelligence-economique-691a`  
**URL app :** `/intelligence-economique/`

## Lot 1 — Audit & architecture — FAIT

### Architecture retenue
- SPA Premium sur l’app host, **analogue Crypto** (pas d’injection dans le parcours ICT).
- Auth existante (`forge-gate` + Premium) — pas de nouveau login.
- Progression : `progress.js` + `/api/progress` avec allowlist étendue (`ie-module-order.json` + ids crypto).
- Contenu : `scripts/ie-content/*.js` → `scripts/generate-ie-course-data.js` → `la-forge/js/ie-course-data.js`.
- Direction artistique : noir/anthracite/or, DM Sans + Source Serif 4 ; couleurs écoles (or / bleu / vert) en secondaire.

### Ne pas casser
- `course-data.js`, `course-module-order.json`, leçons VPS `/course/`, crypto, quant, masterclass, macro-edge.

### Fichiers créés (Lot 1–3 fondation)
- `INTELLIGENCE_ECONOMIQUE_PROGRESS.md`
- `scripts/ie-content/m01.js` … `m04.js`, `index.js`
- `scripts/generate-ie-course-data.js`
- `la-forge/js/ie-course-data.js` (généré)
- `la-forge/js/ie-course-index.js`, `ie-lesson.js`, `ie-schemas.js`, `ie-lab.js`, `ie-dictionary.js`
- `la-forge/css/forge-ie.css`
- `deploy/vps/app-shells/intelligence-economique/*`
- `deploy/vps/formation-server/ie-module-order.json`
- `deploy/vps/HOTFIX-INTELLIGENCE-ECONOMIQUE.sh`

### Fichiers modifiés
- `la-forge/js/forge-brand.js` (nav)
- `deploy/vps/app-shells/dashboard.html` (rail + carte)
- `deploy/vps/pull-forge-assets.sh`, `pull-forge-all.sh`
- `deploy/vps/formation-server/routes-progress.js`

## Lot 2 — Interface & navigation — FAIT
- Hub index, module, Macro Lab, dictionnaire, archives, économistes
- Dashboard + header membre
- Gate Premium

## Lot 3 — Modules 01–04 — FAIT (contenu réel)
- IE01–IE04 : ~2400–2600 mots chacun, 14 steps, practice, 9 QCM, fiche, glossaire, sources
- Schémas SVG : circuit, AD/AS, création monétaire, agrégats, cycle, indicateurs
- Modules 05–30 : **catalogue + feuille de route** (pas de coquille de cours)

## Lot 8 — Macro Lab — PARTIEL
- Simulateurs livrés : 1 (MV=PY), 2 (multiplicateur), 3 (tension ABCT), 7 (taux réel), 8 (dette)
- Restent : 4 refi, 5 IS-LM, 6 Phillips, 9 courbe des taux, 10 matrice régimes

## Lot 9 — Atlas & économistes — AMORCE
- 3 fiches archives + 5 fiches économistes (enrichissement à poursuivre)

## Lot 10 — Dictionnaire — AMORCE
- 40 concepts définis (cible 150+)

## Lot 4 — Modules 05–11 (école autrichienne) — FAIT
- IE05–IE11 : contenus complets, practice + quiz, glossaires, sources
- `ready:true` dans generate + `ie-module-order.json`

## Lot 5 — Modules 12–18 (école keynésienne) — FAIT
- IE12–IE18 : origines, demande effective, multiplicateur, politiques budgétaires, IS-LM, chômage/inflation/Minsky, application marchés
- ~2000–4000 mots/module, 14 steps, practice + quiz avec `wrongExplain`, limites/critiques, sources réelles
- Keynésianisme présenté comme grille concurrente (jamais vérité absolue)
- `scripts/ie-content/m12.js` … `m18.js` ; index m01–m18 ; générateur à jour

## Lot 6 — Modules 19–24 (école monétariste) — FAIT
- IE19–IE24 : origines, MV=PY, inflation/déflation, Phillips/NAIRU, règles Taylor/QE-QT, application marchés
- ~2000–4000 mots/module, 14 steps, practice + quiz avec `wrongExplain`, limites/critiques, sources réelles
- Monétarisme présenté comme grille concurrente (Fisher, Friedman–Schwartz, anticipations — jamais vérité absolue)
- `scripts/ie-content/m19.js` … `m24.js` ; index m01–m24 ; générateur `ready:true` + contentMap

## Lot 7 — Modules 25–30 (confrontation & application) — FAIT
- IE25–IE30 : comparaison intégrale, dix dossiers historiques (1923→2020), régimes, intermarchés, dashboard triple Torinvest, thèse indépendante
- ~2500–4000+ mots surtout IE25 / IE26 / IE30 ; 14+ steps, practice + quiz (`wrongExplain`), glossaires, sources
- Aucune école couronnée ; pas de signaux/promesses de trading
- `scripts/ie-content/m25.js` … `m30.js` ; index m01–m30 ; générateur `ready:true` + contentMap
- **30/30 leçons ready**

## Lots 11–13 — À FAIRE
- Données FRED / desk (cache serveur)
- 60 exercices globaux, 300 QCM, examen final, certificat interne
- Tests E2E permissions / progression / simus

## Tests effectués
- `node scripts/generate-ie-course-data.js`
- `node --check` sur JS IE
- Charge `require('./scripts/ie-content')`

## Deploy VPS
```bash
export REF=cursor/intelligence-economique-691a
curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-INTELLIGENCE-ECONOMIQUE.sh" -o /tmp/h-ie.sh && bash /tmp/h-ie.sh
```
