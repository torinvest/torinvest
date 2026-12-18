# Atlas du Trader Forex — La Forge

Planète 3D des économies : modules pédagogiques, cas d’étude, exercices, corrélations et actualité (APIs gratuites).

## Où l’ouvrir

- URL membre : `https://app.torinvest-trading.com/forex-atlas.html`
- Nav Desk : **Atlas Forex**
- Dashboard : carte **Atlas Forex**

## Accès

- **Login + Premium** via `initForgeGate({ requirePremium: true })`
- Middleware : `/forex-atlas.html` dans `PREMIUM_SHELL_EXACT`

## Contenu v1

| Zone | État |
|------|------|
| Catalogue 21 économies | USA, Canada, Brésil, Argentine, Zone euro, France, Allemagne, UK, Pologne, Russie, Norvège, Suède, Chine, Japon, Inde, Indonésie, Viêt Nam, Thaïlande, Australie, Arabie saoudite, Algérie |
| USA | Modules détaillés + schémas animés + cas/exercices |
| Ready (modules) | USA, Canada, Zone euro, Allemagne, UK, Chine, Japon, Australie |
| Forex desk | **21/21** — paires, sessions, drivers, calendrier, carry, pièges (`forex-atlas-desk.js`) |
| Autres modules | Stub enrichi (grille + schéma + fiche pays) |
| Actu | Frankfurter (taux) + Wikipedia summary + GDELT expérimental |
| Globe | globe.gl self-hosted (`/js/vendor/`) — CSP `script-src 'self'` bloque unpkg |

## Fichiers

| Fichier | Rôle |
|---------|------|
| `deploy/vps/app-shells/forex-atlas.html` | Shell Premium |
| `la-forge/js/forex-atlas-countries.js` | Catalogue |
| `la-forge/js/forex-atlas-content.js` | Contenu pédagogique |
| `la-forge/js/forge-forex-atlas.js` | Globe + panneau |
| `la-forge/css/forge-forex-atlas.css` | Styles |
| `la-forge/img/forex-atlas-icon.svg` | Icône |
| `deploy/vps/DEPLOY-FOREX-ATLAS.sh` | Deploy VPS |

## Deploy VPS

```bash
REF=cursor/forex-atlas-foundation-691a
curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/DEPLOY-FOREX-ATLAS.sh" | REF=$REF bash
pm2 restart la-forge
```

## Suite

- Rédiger pays suivants (Canada, Zone euro, Chine, Japon…)
- Enrichir APIs (World Bank, calendrier macro gratuit)
- Exercices notés / journal bridge
