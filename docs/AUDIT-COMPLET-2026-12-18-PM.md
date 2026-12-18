# Audit TORINVEST — 18 décembre 2026 · après-midi (Europe/Paris)

Audit **live** www + app + radar, **après** merges #310–#314 + redeploy VPS (packs USDC, password_plain, Brevo, CSP, shells, curricula, admin PIN).

Référence matin : `docs/AUDIT-COMPLET-2026-12-18.md`.

## Résumé exécutif

| Sévérité | Matin | Après-midi |
|----------|------:|-----------:|
| P0 Critiques | 2 | **0** |
| P1 Haut | 6 | **1** |
| P2 Moyen | 6 | **5** |
| P3 / OK | 8 | **12** |

**Verdict :** les correctifs audit du matin sont **effectifs en live**. Plus de P0. Reste surtout **`/dashboard.html` accessible sans session** (alors que start/calendar/books sont bien en 302), plus du legacy www et le kill-switch commerce volontairement OFF.

## Architecture (inchangée)

| Surface | Host | Rôle |
|---------|------|------|
| Public | `www.torinvest-trading.com` (Netlify) | Marketing, membres, KRM UI |
| Formation | `app.torinvest-trading.com` (VPS Node/PM2) | La Forge Premium |
| Radar | `radar.torinvest-trading.com` (PHP) | CRM, Stripe, KRM API, Brevo |

## Contrôles live — www

| URL / check | Code | Note |
|-------------|------|------|
| `/`, `/espace-krm`, `/achat-krm`, `/actualites`, coaching home | 200 | OK |
| Packs API `20k → usdc:20 / usdcRaw:20000000` | OK | **P0-1 corrigé** |
| Stripe `5kQ8…q03` | livemode | OK |
| CSP www | présent | **P1-5 corrigé** |
| `/admin-krm-services` | 200 + `noindex` + `no-store` | UI publique, durcie |
| `/dev-access.html`, `/iron-poxy.php`, `/index1.html` | 200 | Legacy |
| `/.git/HEAD`, `/media/` | 404 | OK |
| Sitemap `achat-krm` / `espace-krm` | absents | P2 |

## Contrôles live — app formation

| URL / check | Code | Note |
|-------------|------|------|
| `/login.html`, `/forgot-password.html` | 200 | Public OK |
| `/fondamental.html` | 200 | Intentionnel (gate client Premium\|KRM) |
| **`/dashboard.html`** | **200** (~24 KB shell) | **Écart** : devrait être 302 login |
| `/start.html`, `/calendar.html`, `/account-password.html` | 302 → login | Auth-only OK |
| books, journal, chronos, quant, IE, crypto, course, atlases… | 302 → login | **P1-1 / P1-2 OK** |
| `/js/crypto\|ie\|quant-course-data.js` | **401** JSON | **P1-3 OK** |
| `/api/me`, progress, coaching-lives, collective-lives, chronos | 401 | OK |
| `/api/books/ping` | 200 `pdfCount:153` | Fuite ops légère |
| Helmet CSP / HSTS | présents | OK |

## Contrôles live — radar

| Check | Code | Note |
|-------|------|------|
| `POST` coaching/collective/weekly reminder | **401** | **P1-4 corrigé** (plus 500) |
| `brevo-lib.php` GET | 200 vide | Plus de fatal redeclare |
| `krm-coaching` config packs | usdc 20 | OK |
| `admin_dashboard` mauvais PIN | 403 | Rate-limit armé |
| `salesEnabled` | false / devnet | Kill-switch OFF (attendu) |
| `/.git/HEAD` | 404 | OK |

## Findings

### P0 — Critiques

*Aucun.*

### P1 — Haut

| ID | Finding | Preuve | Action |
|----|---------|--------|--------|
| **P1-A** | `/dashboard.html` **sans auth serveur** (seul hub AUTH_ONLY en 200) | Live 200 + titre « Espace membre » ; start/calendar en 302 | Vérifier nginx/`express.static` vs middleware ; forcer gate dashboard |

### P2 — Moyen

| ID | Finding | Action |
|----|---------|--------|
| **P2-1** | Legacy www : `iron-poxy.php`, `dev-access`, `index1` | Retirer / restreindre |
| **P2-2** | Admin KRM / licence HTML toujours joignables (PIN API only) | Accepter ou Basic Auth / path obscur |
| **P2-3** | Sitemap sans `/achat-krm` / `/espace-krm` | Ajouter locs |
| **P2-4** | `/api/books/ping` expose `pdfCount` | Restreindre ou auth |
| **P2-5** | Dual store MDP (membres vs `users.json`) | Sync change-password (toujours ouvert) |

### P3 — Bas / OK

| ID | Note |
|----|------|
| **P3-1** | Packs USDC ×1000 → **corrigé live** |
| **P3-2** | `password_plain` → plus écrit / scrub / redact API |
| **P3-3** | Brevo reminders 401 |
| **P3-4** | CSP www + Helmet app |
| **P3-5** | Crypto + course + shells Premium 302 |
| **P3-6** | Curricula JS 401 |
| **P3-7** | Admin PIN rate-limit + noindex |
| **P3-8** | Stripe Coaching Live |
| **P3-9** | Kill-switch commerce OFF (safe) |
| **P3-10** | Fondamental public volontaire |
| **P3-11** | 153 PDF livres |
| **P3-12** | Collective-lives / Chronos API auth OK |

## vs audit matin 18 déc

| Item matin | Après-midi |
|------------|------------|
| P0-1 packs ×1000 | **Corrigé live** |
| P0-2 password_plain | **Corrigé code + scrub** |
| P1 Brevo 500 | **401** |
| P1 CSP www | **Présente** |
| P1 crypto ungated | **302** |
| P1 shells ungated | **Presque** — dashboard seul en 200 |
| P1 curricula JS | **401** |
| P1 admin KRM | **Durci** (reste HTML public = P2) |
| Kill-switch | Toujours OFF |

## Priorités

1. **P1-A** Gate serveur `/dashboard.html` (aligner sur start/calendar)
2. **P2-1** Nettoyage legacy www
3. **P2-3** Sitemap KRM
4. **P2-4** / **P2-5** ping books + dual MDP
5. Puis seulement : `krm_commerce_network=mainnet` + `sales_enabled=true`

## Commandes redeploy déjà validées

```bash
# Formation (pin SHA)
SHA=<main> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-FORGE-SHELLS-AUTH.sh)
# Radar
bash /var/www/torinvest/deploy/vps/pull-api.sh
```
