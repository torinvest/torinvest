# Payment Links Stripe — URLs de succès TORINVEST

## Liens d'achat (site)

| Produit | Payment Link |
|---------|----------------|
| **Robot Access 79€/mois** | `https://buy.stripe.com/eVq14nclt5XV3ka0zFd7q02` |
| **Accompagnement 499€/an en janvier 2027 (base 699€)** | `https://buy.stripe.com/aFa28r4T10DB8Eu2HNd7q04` |
| **Coaching 1 h 25€** | `https://buy.stripe.com/5kQ8wP0CL0DB7Aqcind7q03` |

Configure ces URLs dans **Stripe → Payment Links → Modifier** (redirection après paiement).

| Produit | URL après paiement |
|---------|-------------------|
| **Robot Access 79€** | `https://www.torinvest-trading.com/payment-success.html?plan=vip` |
| **Accompagnement formation** | `https://www.torinvest-trading.com/payment-success.html?plan=accompagnement` |
| **Coaching 1 h 25€ (Stripe fiat)** | `https://www.torinvest-trading.com/payment-success.html?plan=coaching` |
| **Guide pack USDC → Trésorerie → KRM** | `https://www.torinvest-trading.com/payment-success.html?plan=pack` |
| **Guide envoi KRM → Coaching** | `https://www.torinvest-trading.com/payment-success.html?plan=coaching_krm` |
| **Page achat KRM (onglets + copie wallets)** | `https://www.torinvest-trading.com/achat-krm.html` |

Boucle KRM :
1. Client → **20 USDC** → wallet **TRÉSORERIE** `BibPz3…`
2. Trésorerie → **20 000 KRM** → client
3. Client → **20 000 KRM** → wallet **COACHING** `HVh9o…`
4. Coaching → **20 000 KRM** → Trésorerie

`?plan=coaching` (Stripe) = fiat uniquement, **pas** d’envoi KRM.

## Metadata recommandée

| Clé | VIP | Accompagnement | Coaching |
|-----|-----|----------------|----------|
| `torinvest_plan` | `vip` | `accompagnement` | `coaching_1h` |

## Webhooks radar

Événements à activer sur `torinvest-radar` :

- `checkout.session.completed`
- `invoice.paid`
- `invoice.payment_failed`

## Parcours

```
Stripe → payment-success.html → email clé → formulaire profil → espace client
```
