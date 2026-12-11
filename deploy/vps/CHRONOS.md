# TORINVEST CHRONOS

**Sous-titre :** La mécanique de l'histoire financière  
**Slogan :** Chaque événement a une origine. Chaque décision a une conséquence. Tout est lié.

## Version livrée (Phase 1–2)

- Rubrique `/chronos.html` (Premium) + carte Dashboard + nav membre
- API JSON sous `data/chronos/` (années, événements, relations, révisions)
- Seed éditorial **2026** : 12 majeurs + 48 secondaires (**brouillons**) + relations hypothétiques
- Machine SVG : 12 engrenages mensuels, satellites, connexions, pan/zoom, plein écran
- Filtres 8 dimensions, fiche latérale, Impact Score, admin création d’événements
- Mode **Machine temporelle** (lecture / pause / vitesse)

## Phases suivantes (non livrées — boutons marqués)

| Phase | Contenu |
|-------|---------|
| 3 | Sismographe, données intermarket, régimes, dashboard annuel enrichi |
| 4 | Académie (quiz, badges, progression) |
| 5 | Comparateur historique, multi-années, graphe de connaissances |

## Déploiement VPS

```bash
curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/DEPLOY-CHRONOS.sh" -o /tmp/d-chronos.sh
bash /tmp/d-chronos.sh
```

Puis Ctrl+Shift+R sur `https://app.torinvest-trading.com/chronos.html`.

## Si 502 Bad Gateway après deploy

```bash
curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-CHRONOS-502.sh" -o /tmp/hotfix-ch-502.sh
bash /tmp/hotfix-ch-502.sh
```

Le hotfix démonte Chronos pour remonter le site, puis remonte le module en mode défensif.

## Règle éditoriale

Les événements seed sont des **thèmes provisoires**, pas des faits validés.  
Cut-off rétrospective initiale : **2026-12-11**. Vérifier dates, chiffres et sources avant `status: published`.
