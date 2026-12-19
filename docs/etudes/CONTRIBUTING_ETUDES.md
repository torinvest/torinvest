# Contribuer aux Études Torinvest

La bibliothèque est servie par La Forge. Il n’y a pas de CMS séparé : une étude publiée est un objet dans `la-forge/js/etudes-data.js`, généré depuis une source Markdown.

## Accès

Les pages `/etudes/`, le fichier `etudes-data.js` et les visuels `/img/etudes/` suivent la même règle que les autres cours Premium : connexion et abonnement. Un brouillon ne doit pas entrer dans le fichier généré.

## Ajouter une étude

1. Déposer le texte validé dans `docs/etudes/sources/`.
2. Déposer les visuels dans `la-forge/img/etudes/<dossier>/`.
3. Ajouter les métadonnées dans `scripts/build-etudes-data.js` : slug stable, titre, auteurs, dates, catégorie, tags, durée.
4. Lancer `node scripts/build-etudes-data.js`.
5. Vérifier que chaque paragraphe, tableau, visuel, exercice, question et source est présent.
6. Ajouter les nouveaux fichiers aux scripts `deploy/vps/pull-forge-assets.sh` et au hotfix.
7. Prévisualiser `/etudes/index.html` et la fiche avant publication.

Champs obligatoires : slug, titre, résumé, auteurs, organisme, date d’origine, date de publication Torinvest, statut, catégorie, tags, visuel de couverture, sections, sources.

Champs facultatifs : sous-titre, niveau, durée, objectifs, exercices, corrigés, quiz, notes de suivi, études liées.

## Note de suivi

Une mise à jour s’ajoute dans `misesAJour` sans réécrire l’étude initiale. Chaque note porte une date et distingue :

- les faits observés ;
- la lecture Torinvest ;
- les hypothèses encore ouvertes.

Les sources de la note restent cliquables. Aucune veille automatique n’est branchée.

## Ce qui ne doit pas être publié

Le ZIP d’intégration, les prompts et les fichiers de travail restent hors de `public/`.
