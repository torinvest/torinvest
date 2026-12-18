# Audit TORINVEST — 18 décembre 2026 (Europe/Paris)

Audit **live** www + app + radar, croisé avec le code `main` (post-merges KRM/Coaching #298–#308).

## Résumé exécutif

| Sévérité | Count |
|----------|------:|
| P0 Critiques | **2** |
| P1 Haut | **6** |
| P2 Moyen | **6** |
| P3 Bas / OK / info | **8** |

**Bonne nouvelle :** parcours marketing Coaching/KRM déployé (home, `/achat-krm`, `/espace-krm`, `/payment-success?plan=*`, actu promo). Stripe Live OK. App Helmet + `/api/collective-lives` réparés depuis nov. Course trading toujours gate serveur (302).

**Mauvaise nouvelle :** bug **×1000** sur le montant USDC des packs côté API PHP (latent tant que kill-switch OFF, catastrophique si ON). `password_plain` CRM toujours là. Shells formation + curricula JS toujours publics. Rappels Brevo radar toujours en 500.

## Architecture

| Surface | Host | Rôle |
|---------|------|------|
| Public | `www.torinvest-trading.com` (Netlify) | Marketing, soft membres, TorPass, KRM UI |
| Formation | `app.torinvest-trading.com` (VPS Node/PM2) | La Forge Premium |
| Radar | `radar.torinvest-trading.com` (PHP) | CRM, Stripe webhook, KRM coaching API, Brevo |

## Contrôles live — public www

| URL | Code | Note |
|-----|------|------|
| `/` | 200 | Bloc Coaching 1 h + gate membre + lien `/achat-krm` **OK** |
| `/espace-krm`, `/achat-krm`, `/payment-success?plan=coaching\|pack\|coaching_krm` | 200 | Copy wallets / boucle / Accueil **OK** |
| `/actualites` | 200 | Offres 1&2 + boucle promo 5k → 15 USDC **OK** |
| `/membres`, `/espace-membre`, `/formation`, `/torpass`, `/crypto` | 200 | OK |
| `/admin-krm-services`, `/admin-krm-coaching` | 200 | UI admin publique (PIN client) |
| `/dev-access.html`, `/iron-poxy.php`, `/index1.html` | 200 | Legacy exposé |
| `/.git/HEAD`, `/media/*` | 404 | OK |
| Headers | HSTS, XFO, nosniff | **Pas de CSP** |
| Stripe `buy.stripe.com/5kQ8…q03` | 200 | `livemode` (pas Test) **OK** |
| Radar `POST /api/krm-coaching.php` `action=config` | 200 | API montée ; `salesEnabled=false`, `network=devnet` |

## Contrôles live — app formation

| URL / API | Code | Note |
|-----------|------|------|
| `/login.html` | 200 | OK |
| `/dashboard.html`, `/start.html`, `/calendar.html`, shells (books, atlases, quant, chronos, IE, masterclass, journal…) | **200** | Gate **client** (`forge-gate`) seulement |
| `/course/index.html`, `/course/module-01.html` | **302 → login** | Paywall serveur **OK** |
| `/crypto/index.html`, `/crypto/module.html` | **200** | **Pas de paywall serveur** |
| `/js/crypto-course-data.js` | 200 (~114 KB) | Curriculum public |
| `/js/ie-course-data.js` | 200 (~797 KB) | Curriculum IE public |
| `/js/quant-course-data.js` | 200 (~22 KB) | Curriculum Quant public |
| `/api/me`, `/api/progress`, `/api/coaching-lives`, `/api/journal-trades`, `/api/collective-lives` | **401** | Auth OK (collective **réparé**) |
| `/api/chronos/catalog`, `/years`, `/years/2026/graph` | **401** | Chronos API montée + auth OK |
| `/api/books/ping` | 200 | `pdfCount: 153` |
| `/api/internal/formation-verify` | **404** | Endpoint absent / non wire |
| Headers | Helmet CSP + HSTS + XFO | **OK** (réparé vs nov) |

## Contrôles live — radar

| Endpoint | Code | Note |
|----------|------|------|
| `POST /api/krm-coaching.php` | 200 | Config publique OK |
| `GET /api/stripe-webhook.php` | 405 | Méthode refusée = endpoint présent |
| `POST /api/member-auth.php` `me` | 200/400 | Endpoint présent |
| `POST /api/coaching-live-reminder.php` | **500** | Toujours cassé |
| `POST /api/collective-live-reminder.php` | **500** | Idem |
| `POST /api/weekly-digest.php` | **500** | Idem |
| `/.git/HEAD` | 404 | OK |

## Focus ajouts récents (KRM / Coaching)

| Point | Statut |
|-------|--------|
| Home `#access` — bloc Coaching animé | **OK** live |
| Gate membre avant Stripe (`TorinvestMember.me` → `/membres?mode=register&next=/espace-krm`) | **OK** |
| Lien Stripe Live + rewrite anti-`test_` | **OK** (API + front) |
| `/achat-krm` onglets 5/10/15/20k, `usdcFor(krm)=krm/1000` | **OK** affichage |
| Wallets Trésorerie `BibPz3…` / Coaching `HVh9o…` | **OK** pages |
| `payment-success?plan=coaching` sans licence / sans Phantom | **OK** |
| Actu offres 1&2 + boucle promo 5k | **OK** |
| Kill-switch `salesEnabled=false` / `network=devnet` | **Intentionnel** (safe) |
| **API packs `usdc` / `usdcRaw` = montant KRM (×1000)** | **P0 latent** |
| `createPackOrder` → Phantom paierait **20 000 USDC** au lieu de **20** | **P0 latent** |
| Sitemap : `/achat-krm`, `/espace-krm` absents | P2 |

### Preuve P0 packs (live config)

```json
"packs": [
  { "krm": 20000, "usdc": 20000, "usdcRaw": "20000000000" }
]
```

Attendu métier (1 000 KRM = 1 USDC) :

| Pack KRM | USDC | usdcRaw (6 déc.) |
|---------:|-----:|-----------------:|
| 20 000 | **20** | `20000000` |
| 15 000 | **15** | `15000000` |
| 5 000 | **5** | `5000000` |

Code fautif : `api/krm-coaching-lib.php` → `krmCoachPublicConfig()` (`'usdc' => $k`) et `krmCoachCreatePackOrder()` (`krmCoachAmountToRaw($packKrm, …)` sans `/1000`).

## Findings

### P0 — Critiques

| ID | Finding | Preuve | Action |
|----|---------|--------|--------|
| **P0-1** | Packs KRM : montant USDC API **×1000** (20k KRM → 20k USDC raw) | Live `action=config` + `createPackOrder` | Corriger `usdc = krm/1000` + `usdcRaw` ; tests ; **avant** kill-switch ON |
| **P0-2** | CRM stocke encore `password_plain` | `api/admin-licence-lib.php` | Stop écriture + redact list API |

### P1 — Haut

| ID | Finding | Preuve | Action |
|----|---------|--------|--------|
| **P1-1** | Shells Premium HTML sans auth serveur | dashboard/books/atlases/quant/chronos… → 200 | `requireAuth` static avant public |
| **P1-2** | `/crypto/*` hors middleware Premium | 200 sans session | Étendre `middleware-require-subscribed` |
| **P1-3** | Curricula JS publics (crypto, IE ~797 KB, quant) | curl 200 | Accepter ou gate serveur / obfuscation |
| **P1-4** | Rappels Brevo radar en **500** | POST live → 500 vide | Fix PHP (`brevo-lib` / provision) ; cibler 401 sans clé |
| **P1-5** | CSP manquante sur www | `_headers` | Ajouter CSP Netlify |
| **P1-6** | Admin KRM / services UI publique | `/admin-krm-services` 200 | Restreindre ou durcir PIN + rate-limit |

### P2 — Moyen

| ID | Finding | Action |
|----|---------|--------|
| **P2-1** | Sitemap sans `/achat-krm` / `/espace-krm` | Ajouter locs |
| **P2-2** | Legacy : `iron-poxy.php`, `dev-access`, `index1` / `indexOLD` | Retirer / restreindre |
| **P2-3** | Wallets live config vides (devnet) tant que sales OFF | Documenté ; activer seulement après fix P0-1 |
| **P2-4** | `coaching-fiches.html` : `requirePremium: false` | Vérifier intention vs fuite |
| **P2-5** | `/api/internal/formation-verify` 404 | Re-wire ou retirer callers |
| **P2-6** | Dual store MDP (membres vs `users.json`) | Sync change-password (toujours ouvert) |

### P3 — Bas / OK

| ID | Note |
|----|------|
| **P3-1** | Helmet app **réparé** (CSP/HSTS présents) |
| **P3-2** | `/api/collective-lives` **401** (plus 404) |
| **P3-3** | Course trading gate serveur OK |
| **P3-4** | Chronos API montée + auth 401 |
| **P3-5** | Stripe Coaching Live + anti-test rewrite OK |
| **P3-6** | Pages KRM + Accueil site OK |
| **P3-7** | 153 PDF livres prêts |
| **P3-8** | Kill-switch OFF protège temporairement P0-1 |

## vs audit 25 nov 2026

| Item nov-25 | Statut 18 déc |
|-------------|---------------|
| H1 `password_plain` | **Toujours ouvert** |
| M1 shells client-only | **Toujours ouvert** |
| `/crypto/*` ungated | **Toujours ouvert** |
| CSP www | **Toujours ouvert** |
| Rappels Brevo 500 | **Toujours ouvert** |
| Collective lives API 404 | **Réparé** (401) |
| Helmet app absent | **Réparé** |
| Packs USDC ×1000 | **Nouveau P0** (module KRM) |
| Parcours Coaching/KRM UI | **Nouveau — OK front** |

## Priorités d’action (ordre)

1. **P0-1** Corriger ratio USDC packs — **FAIT** (#310)
2. **P0-2** Supprimer `password_plain` — **fix code** (redeploy radar `pull-api.sh`)
3. **P1-4** Réparer radar reminder/digest (500 → auth) — **fix** doublons `brevo-lib.php` (redeploy `HOTFIX-COACHING-REMINDERS.sh radar`)
4. **P1-2** Gate serveur `/crypto/*` — **fix** middleware (redeploy `HOTFIX-CRYPTO-SERVER-GATE.sh`)
5. **P1-5** CSP www — **fix** `_headers` (Netlify auto)
6. **P1-1** Auth serveur shells HTML — **FIX** middleware (redeploy `HOTFIX-FORGE-SHELLS-AUTH.sh`)
7. **P1-3** Curricula JS publics — **FIX** (401 sans session Premium)
8. **P1-6** Admin KRM — **durci** (rate-limit PIN 5/15min + noindex/no-store headers)
8. Ensuite seulement : `krm_commerce_network=mainnet` + `krm_commerce_sales_enabled=true`

## Notes ops (pas de code)

- Webhook Stripe Live déjà partagé avec Robot/Formation → OK pour coaching si metadata `torinvest_plan=coaching_1h`.
- Ne **pas** activer le kill-switch commerce tant que P0-1 n’est pas mergé et retesté.
