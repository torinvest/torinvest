# CHRONOS — suivi contenu 2026

**Cut-off rétrospective :** 2026-12-11 (Europe/Paris)  
**Batch :** `kb-2026-v1`  
**Statut global :** brouillons sourcés — **pas publié** (`publication_status: draft`)

## Mois traités

| Mois | Thème | Majeur | Secondaires (lot) | Vérif. dominante |
|------|-------|--------|-------------------|------------------|
| 01 | Métaux / Warsh annonce | Krach or-argent 30 jan. | 6 | sources_collected |
| 02 | Guerre Iran / Ormuz | Frappes 28 fév. | 5 | sources_collected |
| 03 | Choc énergie | Ormuz restreint | 5 | sources_collected |
| 04 | Ceasefire relief | 7–8 avr. | 4 | sources_collected |
| 05 | Transition Fed | Serment Warsh 22 mai | 4 | sources_collected |
| 06 | Régime monétaire | 1er FOMC Warsh 17 juin | 4 | sources_collected |
| 07 | Obligataire / hold | FOMC 29 juil. hold | 3+ | sources_collected |
| 08 | Jackson Hole | Discours 28 août | 2+ | sources_collected |
| 09 | Hike | FOMC +25 pb 16 sept. | 2+ | sources_collected |
| 10 | Crypto / ETF | BTC <80k + liquidations | 4+ | sources_collected |
| 11 | Midterms | Vague démocrate 4 nov. | 3+ | sources_collected |
| 12 | Hike + perspectives | FOMC +25 pb 9 déc. | 3+ | sources_collected |

## Compteurs (import local de référence)

- **Événements :** 57 (12 majeurs)
- **Sources enregistrées :** 68
- **Relations :** 17
- **Chaînes :** A énergie, B monétaire, E liquidité, F or/taux réels
- **Synthèses mensuelles :** 12 (draft)
- **Synthèse annuelle :** draft dans `years/2026.json`
- **Vérification :** 43 `sources_collected` · 14 `research_pending`

## Données historiques disponibles

- Communiqués FOMC Fed (jan, mar, avr, juin, juil, sept, oct, déc)
- Discours Jackson Hole Warsh (texte Fed)
- Serment Warsh (Fed + Reuters/AP)
- Ormuz / pétrole (Reuters, S&P Global, USNI)
- Midterms (AP, Morningstar, Reuters)
- Crypto oct. (presse Markets.com / Bitcoin.com — à croiser Farside)

## Informations manquantes / research_pending

- Séries FRED exactes (DFII10, DGS10, T5YIE, NFCI) jour par jour
- Fenêtres de réaction 1h / 5j / 20j tick-by-tick
- BCE / BoJ / BoE / RBA / BoC détaillées mois par mois
- IPO SpaceX : non confirmée
- Hack Binance : **non confirmé** — fiche placeholder uniquement
- Tarifs / décisions de justice US févr. : incomplete
- Flux ETF officiels Farside / émetteurs
- Archives analyses Torinvest (volontairement vides)

## Erreurs rencontrées

- Aucune sur l’import idempotent local
- Ancien seed thématique remplacé via `--replace-seed` (ne touche pas aux fiches `evt_2026_*` / `kb-2026-v1`)

## Tâches restantes

1. Enrichir BCE/BoJ/BoE et données FRED quantitatives
2. Valider éditorialement → `editorial_review` → `published` mois par mois
3. Illustrations / schémas transmission (phase visuelle)
4. Veille continue post-11 déc. (2027) sans antédater
5. Extension historique (1929…2025) — méthodologie prête, contenu non commencé
6. Sur VPS : `SEED-CHRONOS-CONTENT.sh` après merge (+ API Chronos déjà wired)

## Commandes

```bash
node deploy/vps/formation-server/chronos/content/import-content.js --replace-seed ./data
# VPS :
bash /tmp/ch-seed.sh   # voir SEED-CHRONOS-CONTENT.sh
```
