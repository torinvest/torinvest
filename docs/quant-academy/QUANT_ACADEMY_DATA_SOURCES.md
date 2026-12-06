# Sources de données — Quant Desk

## Règle

Ne jamais présenter des données simulées comme du temps réel.

## État actuel

| Source | Statut |
|--------|--------|
| Échantillon pédagogique embarqué | Actif (desk) |
| Import CSV local navigateur | Actif |
| FRED / Stooq / Yahoo | Non branché (réutiliser adaptateurs Macro Edge plus tard) |
| Worker TORINVEST market | Non branché |

## Adaptateurs prévus

Réutiliser `deploy/vps/formation-server/macro-edge/*Adapter.js` derrière un `QuantDeskProvider` avec cache et label `source` / `asOf` obligatoires.
