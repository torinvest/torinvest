# Module KRM / Coaching / Fidélisation — Audit & plan d’intégration

**Statut :** conception validée pour développement **test-only** (Stripe Test + Solana Devnet).  
**Règle absolue :** aucun mouvement Mainnet, aucune clé privée, kill-switch ventes réelles = OFF.

---

## 1. Audit de l’architecture existante

### 1.1 Surfaces produit

| Couche | Rôle | Technologie |
|--------|------|-------------|
| Site marketing | Netlify / HTML racine, TorPass, offres € | HTML + JS (`assets/`) |
| API PHP | Radar / VPS : auth membres, licences, Stripe webhook, KRM services | PHP 8 + SQLite / JSON |
| Formation La Forge | VPS Express : login Premium, coaching lives 1:1, calendrier | Node Express |
| Wallet on-chain | Phantom + Helius RPC proxy | SPL Token, mint KRM |

Charte : noir / or (`--amber` / `#e8b84a`, fonds `#070b14`–`#0b1220`). **Ne pas reconstruire** le site ; étendre les surfaces membres / admin.

### 1.2 Authentification

- **Membres site** : `api/member-auth-lib.php` → SQLite `site-members.sqlite`, session HMAC cookie, pages `membres.html` / `espace-membre.html`.
- **Licences VIP / accompagnement** : `api/admin-licence-lib.php` → SQLite CRM + provision Worker / formation.
- **La Forge Premium** : JWT sur `app.torinvest-trading.com` (Express `requireAuth`).

Le module coaching / KRM s’appuie sur la **session membre site** (email authentifié) + wallet Phantom déclaré (pubkey publique uniquement).

### 1.3 Stripe (existant)

- `api/stripe-lib.php` : vérification signature webhook (HMAC, tolérance 300 s).
- `api/stripe-webhook.php` + CRM : Payment Links VIP / accompagnement → provision licence.
- Idempotence via table `stripe_webhook_events` (`event_id`).
- **Pas de parcours « coaching 25 € »** aujourd’hui. À créer (Payment Link ou Checkout Session **Test Mode**), metadata `torinvest_plan=coaching_1h` + `order_id`.

### 1.4 KRM / Solana (existant)

| Élément | État actuel | Écart vs cahier des charges |
|---------|-------------|------------------------------|
| Mint KRM | `Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA` (6 décimales) | OK |
| USDC mint | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | OK (Mainnet référence) |
| `KRM_SERVICES_TREASURY` (JS) | `HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs` | = wallet **COACHING** cahier des charges, mal nommé « Treasury » |
| Treasury cahier | `BibPz3JdqhK8APV2zMMVX9H98scLiKmXJGNAgk3AtCwu` | **Absent** du config actuel |
| Réserve stratégique | `52nk3AN5hecfEodtgyRk5NF5bKkmxVubdAvqK1nA54ZK` | Absente ; ne doit jamais recevoir de flux commercial |
| Catalogue | Revue 50 KRM / Débrief 100 KRM (pédagogie TorPass) | ≠ coaching 20 000 KRM / 25 € |
| Stockage | JSON `api/data/krm-services/*.json` | À compléter par SQLite commandes / récompenses |
| RPC | Helius **mainnet** hardcodé | Ajouter mode **devnet** + kill-switch |
| Sorties KRM | Aucune (client paie vers wallet) | Disbursements USDC→KRM = **manuel Phantom** |
| Clés privées | Aucune dans le repo | À conserver strictement |

Vérification on-chain déjà solide (`krmServicesVerifyPayment`) :

- signature, `err` null, `transferChecked`, mint, decimals, authority = payeur, owner post-balance = destinataire, montant raw exact, anti-réutilisation signature.

À généraliser pour **USDC** (mint USDC, destinataire Treasury) et pour **KRM coaching** (destinataire Coaching wallet).

### 1.5 Réservations

- `deploy/vps/formation-server/routes-coaching-lives.js` : créneaux 1 h, admin propose, élève Premium confirme.
- Calendrier perso JSON par email.
- **Aucun gate paiement** (ni Stripe ni KRM) avant confirmation.

Intégration prévue : après paiement validé → crédit `reservation_entitlement` (1 h) lié à `order_id` ; l’API lives (ou un pont PHP) refuse la confirmation sans entitlement actif. Phase 1 : entitlement côté PHP + UI membre ; pont Express en phase 2 (même VPS).

### 1.6 Ce qu’on ne casse pas

- Services TorPass 50 / 100 KRM (`admin-krm-services.html`, `torinvest-krm-pay.js`).
- Webhooks licences VIP / accompagnement.
- TorPass niveaux / Discord / Fondamental.
- Identité visuelle La Forge.

---

## 2. Plan d’intégration

### 2.1 Principes

1. **Module parallèle** `krm-coaching-*` : n’écrase pas le catalogue pédagogique 50/100.
2. **Deux wallets opérationnels** + réserve isolée (lecture seule, jamais destinataire commercial).
3. **Kill-switch global** `krm_commerce_sales_enabled=false` : bloque create order, verify commercial, Stripe coaching fulfillment.
4. **Réseau** `krm_commerce_network=devnet` par défaut ; mints / wallets de **test** en Devnet ; adresses Mainnet documentées mais non actives tant que validation technique + réglementaire non faite.
5. **Sorties KRM** : backend prépare des `pending_disbursements` (unsigned intent) ; Karim signe dans Phantom ; serveur vérifie ensuite la signature on-chain.
6. **Solde affiché** = toujours RPC on-chain (ATA), jamais un solde inventé en DB. La DB stocke commandes / preuves / récompenses.

### 2.2 Parcours métier

#### A — Stripe 25 € (pas de récompense KRM)

1. Membre connecté → crée `order` (`pay_method=stripe`, `service_id=coaching_1h`, `amount_eur_cents=2500`).
2. Checkout / Payment Link Test → webhook vérifie signature, montant, devise EUR, `order_id`, anti-doublon `event_id` + `payment_intent`.
3. Statut `PAID_STRIPE` → `entitlement` +1 h. **Aucune** ligne reward.

#### B — Achat KRM (USDC → Treasury → KRM client)

1. Packs : 5k KRM / 5 USDC, 10k / 10, 15k / 15, 20k / 20 (taux **1 000 KRM = 1 USDC**, pas 1:1 token).
2. Client envoie USDC → wallet **Treasury** (memo / référence `order_id` dans les métadonnées serveur, pas forcément on-chain memo obligatoire si matching signature + montant + payeur).
3. Serveur vérifie USDC on-chain → `USDC_CONFIRMED`.
4. Crée `pending_disbursement` type `SALE_KRM` (montant KRM exact) depuis Treasury → wallet client.
5. Après signature manuelle + verify → `KRM_CREDITED` (preuve tx, pas solde DB).

#### C — Paiement coaching en KRM

1. Client envoie **20 000 KRM** → wallet **Coaching**.
2. Verify → `PAID_KRM` → entitlement +1 h.
3. Si campagne promo active + service `reward_eligible` + budget restant + pas déjà rewardé pour cet `order_id` → `pending_disbursement` type `REWARD` **5 000 KRM**.
4. Après verify manuel → historique récompense.

#### D — Fidélisation récurrente

Chaque coaching KRM éligible (pas seulement le 1er) ouvre droit à 5 000 KRM si campagne ON. Recharges 5/10/15/20k permettent de compléter le solde pour le prochain cycle.

### 2.3 Fichiers à créer / modifier

| Fichier | Action |
|---------|--------|
| `docs/KRM-COACHING-AUDIT-PLAN.md` | Créé (ce document) |
| `api/krm-coaching-lib.php` | **Créé** — modèle, verify, catalog, promo, kill-switch |
| `api/krm-coaching.php` | **Créé** — API JSON actions |
| `api/stripe-webhook.php` / CRM | **Étendu** — branche `coaching_1h` |
| `api/config.example.php` | **Étendu** — wallets, flags, Stripe coaching test |
| `assets/torinvest-krm-config.js` | **Étendu** — Treasury / Coaching / Reserve / packs / kill-switch client |
| `assets/torinvest-krm-coaching.js` | **Créé** — UI Phantom + parcours test |
| `espace-krm.html` | **Créé** — rubrique membre |
| `espace-membre.html` | Lien vers `/espace-krm.html` |
| `admin-krm-coaching.html` | **Créé** — dashboard + promo + disbursements |
| `scripts/test-krm-coaching.js` | **Créé** — tests unitaires sans Mainnet |
| Services TorPass existants | **Inchangés** (50/100) |

### 2.4 Phasage technique

1. **Phase 0 (cette PR)** : audit, schéma, API test-only, UI membre/admin, tests mockés, kill-switch OFF.
2. **Phase 1** : Stripe Test Checkout + webhooks staging.
3. **Phase 2** : Devnet tokens + verify USDC/KRM bout-en-bout.
4. **Phase 3** : pont réservation Express.
5. **Phase 4** : revue réglementaire → bascule Mainnet manuelle (hors scope auto).

---

## 3. Modèle de base de données

SQLite : `api/data/krm-coaching/commerce.sqlite` (hors Git ; migrations `CREATE IF NOT EXISTS`).

### 3.1 `services` (catalogue administrable)

| Colonne | Type | Notes |
|---------|------|-------|
| id | TEXT PK | ex. `coaching_1h` |
| name | TEXT | |
| description | TEXT | |
| amount_krm | INTEGER | 5000 / 10000 / 15000 / 20000 supportés |
| amount_eur_cents | INTEGER NULL | 2500 pour coaching |
| duration_minutes | INTEGER | 60 |
| available | INTEGER | 0/1 |
| reward_eligible | INTEGER | 0/1 |
| active | INTEGER | 0/1 |
| updated_at | TEXT | ISO |

Seed unique non fictif : **Coaching 1 heure** (20 000 KRM / 25 €, reward_eligible=1).

### 3.2 `orders`

| Colonne | Type | Notes |
|---------|------|-------|
| id | TEXT PK | `ord_` + hex |
| member_email | TEXT | session membre |
| service_id | TEXT | FK logique |
| pay_method | TEXT | `stripe` \| `krm` \| `krm_pack` |
| pack_krm | INTEGER NULL | recharge |
| status | TEXT | machine à états |
| amount_krm | INTEGER | |
| amount_eur_cents | INTEGER | |
| amount_usdc_raw | TEXT | unités entières |
| client_wallet | TEXT | pubkey |
| stripe_ref | TEXT UNIQUE NULL | |
| usdc_tx | TEXT UNIQUE NULL | |
| krm_sale_tx | TEXT UNIQUE NULL | disbursement vente |
| coaching_pay_tx | TEXT UNIQUE NULL | |
| reward_tx | TEXT UNIQUE NULL | |
| reservation_unlocked | INTEGER | |
| created_at / updated_at | TEXT | |

Contraintes applicatives : une signature on-chain / stripe_ref ne paie **qu’une** commande.

### 3.3 `ledger` (historique comptable)

`id`, `order_id`, `kind` (`USDC_IN`, `KRM_OUT_SALE`, `KRM_IN_COACHING`, `KRM_OUT_REWARD`, `STRIPE_IN`, `RECYCLE_MANUAL`), `amount_raw`, `mint`, `from_wallet`, `to_wallet`, `tx_sig`, `created_at`, `meta_json`.

### 3.4 `pending_disbursements`

Intentions à signer manuellement (jamais de clé serveur) :

`id`, `order_id`, `kind` (`SALE_KRM` \| `REWARD`), `to_wallet`, `amount_krm`, `amount_raw`, `status` (`PENDING` \| `SIGNED` \| `CANCELLED`), `expected_mint`, `from_wallet` (Treasury), `signed_tx` NULL, `created_at`.

### 3.5 `rewards`

Une seule récompense par `order_id` (UNIQUE).  
`amount_krm`, `campaign_id`, `status`, `tx_sig`, `created_at`.

### 3.6 `promo_campaign`

`id`, `reward_krm` DEFAULT 5000, `starts_at`, `ends_at` NULL, `budget_krm_max`, `budget_krm_spent`, `active`, `honor_engaged_orders` (conditions sur commandes déjà engagées).

### 3.7 `entitlements`

`id`, `member_email`, `order_id` UNIQUE, `service_id`, `hours`, `status` (`AVAILABLE` \| `CONSUMED` \| `EXPIRED`), `created_at`, `consumed_at`.

### 3.8 `used_signatures`

`signature` PK, `order_id`, `kind`, `created_at` — anti-rejeu global.

### 3.9 Ce qui n’est **pas** stocké

- Solde KRM « ledger client » présenté comme solde réel.
- Clés privées / seed Phantom.
- Adresse Réserve comme destinataire commercial.

---

## 4. Mesures de sécurité

1. **Aucune private key** dans code, Git, DB, VPS env, config.local (interdiction explicite + revue).
2. **Kill-switch** + réseau Devnet tant que non validé.
3. **Verify serveur** pour chaque tx Solana : réseau, signature, finalité (`confirmed`/`finalized`), `meta.err` vide, payeur = wallet authentifié lié à la commande, mint exact, destinataire exact (Treasury ou Coaching), montant raw exact, `order_id` unique, signature jamais réutilisée.
4. **Stripe** : signature webhook, montant, devise, metadata `order_id`, anti-doublon `event_id` + `stripe_ref`.
5. **1 tx → 1 commande** ; **1 prestation → 1 reward**.
6. **Réserve stratégique** : liste d’exclusion ; tout destinataire ∈ {Reserve} → rejet.
7. **CORS / rate-limit** : même modèle que `krm-service-payment.php`.
8. **Admin** : PIN CRM existant ; actions disbursement / recycle loguées au ledger.
9. **Client** : Phantom connect only ; jamais demander seed ; Solscan liens en lecture.
10. **Idempotence** : écritures SQLite transactionnelles + contraintes UNIQUE sur tx / stripe_ref / reward.order_id.

---

## 5. Plan de tests

### 5.1 Automatisés (CI / scripts Node)

- Constantes économiques (20k / 25 € / packs / reward 5k).
- Wallets : Treasury ≠ Coaching ≠ Reserve ; Reserve jamais destinataire.
- Kill-switch : toute vente refusée si OFF.
- Machine à états orders (transitions illégales rejetées).
- Anti-doublon signatures / stripe_ref / reward.
- Catalog seed : uniquement `coaching_1h` actif.
- Conversion raw 6 décimales (bigint).
- Promo : hors dates / budget épuisé / service non éligible / Stripe → pas de reward.

### 5.2 Manuels Devnet / Stripe Test

1. Créer order Stripe Test → webhook → entitlement, **0 reward**.
2. Pack 20k : USDC test → verify → pending disbursement → signature Phantom test → verify KRM.
3. Payer 20k KRM → Coaching test wallet → entitlement + reward pending.
4. Recharge 15k → second coaching → seconde reward.
5. Tentatives : mauvais mint, mauvais montant, mauvaise dest, replay signature, double webhook.
6. Affichage solde = RPC uniquement (comparer à un faux champ DB absent de l’UI).

### 5.3 Non-régression

- `scripts/test-krm-payments.js` (50/100) reste vert.
- Licences Stripe VIP / accompagnement inchangées.
- Aucune tx Mainnet dans les tests.

---

## 6. Modèle économique (figé — ne pas modifier)

| Élément | Valeur |
|---------|--------|
| Coaching 1 h Stripe | 25 € — **0** KRM reward |
| Coaching 1 h KRM | 20 000 KRM → wallet Coaching |
| Premier / suivant cycle | Achat packs USDC→KRM Treasury puis paiement 20k |
| Reward promo | 5 000 KRM / coaching KRM éligible (récurrent) |
| Packs | 5 / 10 / 15 / 20 k KRM = même USDC |
| Réserve | hors commerce |

---

## 7. Décisions d’implémentation immédiates

- Mode par défaut : `sales_enabled=false`, `network=devnet`.
- Adresses Mainnet stockées comme **référence documentation** ; wallets Devnet configurables séparément.
- Renommer clairement côté config : `krm_wallet_treasury`, `krm_wallet_coaching`, `krm_wallet_reserve` (Reserve read-only).
- Conserver `krm_services_treasury` pour les services TorPass 50/100 (compat) ; pointer vers le wallet Coaching pour les paiements de prestations existantes.
