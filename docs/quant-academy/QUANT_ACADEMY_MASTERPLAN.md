# TORINVEST — Quantitative Finance Academy · Masterplan

**Sous-titre :** De la compréhension du marché à sa modélisation mathématique.  
**Slogan :** La force d'un esprit libre.  
**Branche :** `cursor/quant-academy-691a`  
**Date démarrage :** 6 décembre 2026 (Europe/Paris)

## Objectif

Académie de finance quantitative intégrée à La Forge (`app.torinvest-trading.com`), progressive (débutant → desk quant), interactive (Quant Lab + Quant Desk), gated côté serveur.

## Décision d’intégration (Phase 1)

| Choix | Décision |
|-------|----------|
| Pattern UI | Clone **Crypto** : `/quant-academy/*` + leçons data-driven |
| Accès | **Hybride** : Premium (`subscribed`) **OU** grant `quantAcademy` **OU** admin |
| Progress | Store dédié `data/quant-academy/progress/` (pas `/api/progress` ICT) |
| Unlock | Lots de 3 modules (comme Crypto / Course) |
| Contenu | JS curriculum (pas HTML privés GitHub) |
| Admin grants | API `/api/quant-academy/admin/grants` (pattern Masterclass) |

## Phases

| Phase | Contenu | Statut |
|-------|---------|--------|
| 1 Audit | Architecture Forge / auth / permissions | **Fait** |
| 2 Architecture | Routes, store, middleware, shells | En cours |
| 3 Interface | Index, module, Lab, Desk, nav, dashboard | En cours |
| 4 Contenus | 50 modules (Q1 rédigé en v1 ; Q2–Q10 structure) | En cours |
| 5 Quant Lab | 25 simulateurs (v1 : cœur math + risque) | En cours |
| 6 Quant Desk | Desk pédagogique + CSV / adapters | Scaffold |
| 7 Évaluation | Quiz / exercices / examen final | Partiel (Q1) |
| 8 Vérification | Tests formules + gate | En cours |

## Mantra

**Observer. Mesurer. Modéliser. Tester. Comprendre.**
