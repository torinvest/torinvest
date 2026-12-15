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

## Lots 4–7, 11–13 — À FAIRE
- Modules 05–30 contenus complets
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
