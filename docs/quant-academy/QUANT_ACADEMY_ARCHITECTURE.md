# Architecture — Quantitative Finance Academy

## Surfaces

| URL | Rôle |
|-----|------|
| `/quant-academy/index.html` | Catalogue 10 blocs / 50 modules + progression |
| `/quant-academy/module.html?id=q1-01-…` | Leçon interactive |
| `/quant-academy/lab.html` | Quant Lab (simulateurs) |
| `/quant-academy/desk.html` | Quant Desk (scores pédagogiques) |

## Client

```
la-forge/js/quant-course-data.js   # blocs + modules
la-forge/js/quant-lessons-q1.js    # contenu Q1
la-forge/js/quant-course-index.js  # liste + unlock lots de 3
la-forge/js/quant-lesson.js        # rendu leçon + quiz
la-forge/js/quant-math.js          # bibliothèque calculs
la-forge/js/quant-lab.js           # simulateurs
la-forge/js/quant-desk.js          # desk
la-forge/css/forge-quant.css
```

## Serveur (VPS patches)

```
formation-server/quant-academy/store.js
formation-server/routes-quant-academy.js
formation-server/middleware-require-quant.js
```

Montage via `wire-formation-server-patches.js` :
- `app.use(requireQuantAcademy)` avant static pour `/quant-academy/`
- `app.use(createQuantAcademyRouter({ dataDir, requireAuth }))`

## Accès (`canAccessQuant`)

1. Session absente → redirect login  
2. `isAdmin` → OK  
3. `user.subscribed === true` → OK (bundle Premium)  
4. Grant dans `data/quant-academy/grants.json` → OK  
5. Sinon → `/dashboard.html?locked=quant`

## Données

```
data/quant-academy/
  grants.json
  progress/{email}.json
  desk-samples/   # CSV pédagogiques (jamais « live »)
```

## Déploiement

1. Merge PR → `pull-forge-all.sh` + wire patches + `pm2 restart`
2. Admin : `POST /api/quant-academy/admin/grants` `{ email }`
