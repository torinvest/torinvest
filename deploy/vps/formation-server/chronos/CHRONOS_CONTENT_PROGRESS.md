# CHRONOS — suivi contenu 2026

**Cut-off rétrospective :** 2026-12-11 (Europe/Paris)  
**Batches :** `kb-2026-v1` + `kb-2026-research-v1`  
**Statut global :** brouillons sourcés — **pas publié** (`publication_status: draft`)

## Compteurs (import local enrichi)

- **Événements :** 112 (12 majeurs)
- **dont recherche fusionnée :** +55 (`evt_r2026_*`), 12 doublons skippés
- **Sources :** ~185
- **Relations :** ~72
- **Vérification :** ~100 `sources_collected` · ~12 `research_pending`
- Placeholders **Binance** et **SpaceX** passés en `sources_collected` via merge

## Apports recherche ([Research Chronos 2026 events](bc-761cf7c7-2ebd-56e5-9af1-9080e7a4a2bd))

Fichier : `content/research/2026-market-events.json`  
Merge : `content/merge-research.js`

Nouveaux thèmes documentés (extraits) :
- Fév : IEEPA/tarifs, élection Japon, selloff logiciels IA, crédit privé
- Mar–sep : BCE / BoJ / RBA détaillés
- Juin : IPO SpaceX (CNBC/Reuters/WSJ)
- Juil : crash SOX / 30Y yields
- Sept : SEC Innovation Exemption crypto
- Oct : exploit Binance ~$6.3B (Binance + Chainalysis)
- Nov : BoE hike, gates crédit privé
- Déc : NFP novembre −6k

## Mois 01–12

Structure majeure kb-2026-v1 inchangée (12 engrenages). Secondaires enrichis par le lot recherche.

## Données encore manquantes

- Séries FRED tick (DFII10, NFCI, etc.)
- Fenêtres 1h / 5j / 20j systématiques
- Validation éditoriale humaine → `published`
- Illustrations / schémas

## VPS

```bash
curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/SEED-CHRONOS-CONTENT.sh" -o /tmp/ch-seed.sh
bash /tmp/ch-seed.sh
```
