# Masterclass Macroéconomie & Marchés Financiers

Formation **optionnelle** TORINVEST — La Forge. Indépendante du parcours ÉLITE 37 modules.

**Durée estimée : ~18 h** (23 chapitres · lecture + quiz + examens — `totalHours` dans `masterclass-seed/index.json`).

## État initial (sécurité)

| Champ | Valeur |
|-------|--------|
| `publication_status` | `draft` |
| `visibility` | `admin_only` |
| `sales_enabled` | `false` |
| Prix / lien paiement | **non renseignés** |

- **Admin** (`FORGE_ADMIN_EMAILS`) : prévisualisation complète
- **Élèves** : refus API + UI (403) tant qu’il n’y a pas de grant ou vente ouverte
- Contenu dans `data/masterclass/chapters/` sur le VPS — **pas** en fichiers statiques publics, **pas** dans le Git public (seed tarball séparé)

## Déploiement (sur le VPS `ubuntu@164.132.46.191`)

Si la page affiche **HTTP 404** alors que le HTML charge : l’API n’est pas montée.
Utiliser le hotfix :

```bash
# Option A — code seulement (corrige le 404 API ; sommaire vide sans seed)
curl -fsSL \
  "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-MASTERCLASS-404.sh" \
  -o /tmp/hotfix-mc.sh && bash /tmp/hotfix-mc.sh

# Option B — avec seed chapitres (depuis ta machine)
scp masterclass-seed.tar.gz ubuntu@164.132.46.191:/tmp/
ssh ubuntu@164.132.46.191 'curl -fsSL \
  "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-MASTERCLASS-404.sh" \
  -o /tmp/hotfix-mc.sh && MASTERCLASS_SEED_TGZ=/tmp/masterclass-seed.tar.gz bash /tmp/hotfix-mc.sh'
```

## Accès

- Hub : `/masterclass.html`
- Chapitre : `/masterclass-chapter.html?n=1`
- Chaque chapitre : **quiz d’entraînement** (3–5 Q, seuil 60 %) + **examen de validation** (5 Q, seuil 80 %)
- Notation serveur : `POST /api/masterclass/chapters/:n/assessment` `{ kind: "quiz"|"exam", answers: { qId: index } }`
- Admin grants : panneau sur le hub + `POST /api/masterclass/admin/grants`

## Seed chapitres (contenu hors Git)

```bash
# Depuis ton PC (PowerShell) — archive 7z d’origine ou seed .tar.gz
scp masterclass-seed.tar.gz ubuntu@164.132.46.191:/tmp/
ssh ubuntu@164.132.46.191 "curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/INSTALL-MASTERCLASS-SEED.sh -o /tmp/ins-mc.sh && MASTERCLASS_SEED_TGZ=/tmp/masterclass-seed.tar.gz bash /tmp/ins-mc.sh"
```

Régénérer quiz localement : `python3 scripts/generate-masterclass-quizzes.py`

## Commercialisation (plus tard)

`PUT /api/masterclass/admin/config` avec `price_amount`, `payment_url`, puis seulement `sales_enabled: true`.  
Publication ≠ ventes. Webhook Stripe → grant (à brancher ultérieurement, hors de ce lot).

## Contenu source

Archive `chapitre1.docx` … `chapitre23.docx` (23 unités pédagogiques).  
Import local : `scripts/import-masterclass-docx.py`
