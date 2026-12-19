/**
 * Module 02 — Fondamentaux du patrimoine — cours publié.
 * Vérifié le 19 décembre 2026. Pas un conseil personnalisé.
 */
(function (global) {
  "use strict";
  var LESSON = {
  "id": "pat-m02",
  "verifiedAt": "2026-12-19",
  "objectives": [
    "Distinguer stock et flux, brut et net.",
    "Calculer un patrimoine net, une capacité d’épargne et un taux d’effort pédagogiques.",
    "Expliquer intérêts composés, actualisation, inflation et levier.",
    "Formuler un objectif daté avant tout produit."
  ],
  "steps": [
    {
      "title": "1. Définition du patrimoine",
      "body": "A. Le patrimoine n’est pas seulement un compte bancaire. C’est l’ensemble de ce qu’une personne possède et de ce qu’elle doit, à une date donnée.\n\nB. Objectif : Définir le patrimoine comme un stock daté, distinct des revenus.\n\nC. Définitions. Patrimoine : biens et droits. Dette : obligation de payer. Date d’observation : le bilan n’a de sens qu’à une date.\n\nD. Mécanisme. On photographie les avoirs et les dettes le même jour. Un salaire du mois n’est pas un patrimoine ; l’épargne issue de ce salaire peut le devenir.\n\nE. Cadre. Le droit de propriété et les créances relèvent du droit civil. Ce chapitre pose le vocabulaire, pas un régime fiscal.\n\nF. Exemple fictif. Nora a un appartement, 4 000 € sur un livret et doit encore 12 000 € sur un prêt. Son patrimoine se lit avec ces trois éléments, pas avec son seul salaire.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Biens et droits, puis dettes, puis date.\n\nI. Mise en situation. En rendez-vous, demander « qu’avez-vous, que devez-vous, à quelle date ? » avant tout produit.\n\nJ. Erreur fréquente. Confondre revenu mensuel et patrimoine.\n\nK–L. Exercice. Le salaire de mars est-il un patrimoine ?  Correction : Non. C’est un flux. L’épargne non dépensée peut ensuite entrer dans le patrimoine.\n\nM. Question. Peut-on additionner un bien et une dette sans signe ? Non : la dette se retranche.\n\nN. Synthèse. Le patrimoine est un stock daté.\n\nO. Glossaire. Flux : ce qui entre ou sort sur une période. Stock : ce qui est détenu à une date.\n\nP–Q. Sources. Vocabulaire pédagogique. Les régimes juridiques seront précisés aux modules suivants. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "2. Actifs et passifs",
      "body": "A. Un actif est ce qui a une valeur pour le foyer. Un passif est ce que le foyer doit.\n\nB. Objectif : Classer un élément en actif ou passif sans le juger « bon » ou « mauvais ».\n\nC. Définitions. Actif : logement, épargne, créance. Passif : prêt, découvert, dette fiscale certaine.\n\nD. Mécanisme. Un même objet peut avoir un actif et un passif lié : un appartement financé par un prêt apparaît des deux côtés.\n\nE. Cadre. La qualification comptable d’une entreprise n’est pas automatiquement celle du bilan patrimonial d’un particulier. Ici on reste au vocabulaire du foyer.\n\nF. Exemple fictif. Karim possède une voiture estimée 6 000 € et un crédit auto de 3 500 €. La voiture est un actif, le crédit un passif.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Actifs d’un côté, passifs de l’autre.\n\nI. Mise en situation. Faire deux colonnes avec le client avant tout total.\n\nJ. Erreur fréquente. Oublier un passif parce que la mensualité paraît faible.\n\nK–L. Exercice. Un découvert de 800 € est-il un actif ? Correction : Non. C’est un passif.\n\nM. Question. Un prêt finance-t-il souvent un actif ? Oui, et les deux doivent apparaître.\n\nN. Synthèse. On ne calcule rien tant que les deux colonnes ne sont pas posées.\n\nO. Glossaire. Actif : élément de valeur. Passif : dette.\n\nP–Q. Sources. Définitions pédagogiques du bilan de foyer. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "3. Patrimoine brut et patrimoine net",
      "body": "A. Le patrimoine brut additionne les actifs. Le patrimoine net retranche les passifs.\n\nB. Objectif : Calculer un patrimoine net simple et dire ce qu’il ne dit pas.\n\nC. Définitions. Patrimoine brut : somme des actifs retenus. Patrimoine net : brut moins passifs.\n\nD. Mécanisme. Le net peut être négatif si les dettes dépassent les actifs retenus. Cela ne dit pas, à lui seul, si le foyer peut payer ses échéances.\n\nE. Cadre. Aucune règle fiscale n’est appliquée ici. Les valeurs sont des hypothèses de travail, pas une expertise.\n\nF. Exemple fictif. Actifs 180 000 €, dettes 70 000 €. Brut 180 000 €. Net 110 000 €.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Brut, moins dettes, égale net.\n\nI. Mise en situation. Annoncer le net et, juste après, la liquidité : un net élevé peut être entièrement immobilier.\n\nJ. Erreur fréquente. Présenter le brut comme si c’était le net.\n\nK–L. Exercice. Brut 90 000, dettes 25 000. Quel net ? Correction : 65 000 €.\n\nM. Question. Le net suffit-il à dire que le foyer est liquide ? Non.\n\nN. Synthèse. Brut et net répondent à deux questions différentes.\n\nO. Glossaire. Patrimoine net : actifs moins dettes.\n\nP–Q. Sources. Calcul pédagogique, valeurs fictives. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "4. Bilan patrimonial",
      "body": "A. Le bilan patrimonial range actifs et passifs pour voir la structure, pas seulement le total.\n\nB. Objectif : Lire un bilan simple : liquidités, immobilier, financier, dettes.\n\nC. Définitions. Bilan : tableau daté. Structure : part de chaque famille d’actifs.\n\nD. Mécanisme. Deux foyers au même net peuvent avoir des bilans très différents : l’un liquide, l’autre concentré sur un logement.\n\nE. Cadre. Le bilan pédagogique n’est pas un acte notarié ni une déclaration fiscale.\n\nF. Exemple fictif. Léa : livret 5 000, logement 160 000, prêt 90 000. Net = 5 000 + 160 000 − 90 000 = 75 000. La liquidité reste 5 000.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Colonnes, totaux, puis lecture de structure.\n\nI. Mise en situation. Demander ce qui serait disponible en trois mois, pas seulement le net.\n\nJ. Erreur fréquente. S’arrêter au total net.\n\nK–L. Exercice. Dans l’exemple de Léa, le net est-il égal à l’épargne disponible ? Correction : Non. Le net est 75 000 €, l’épargne citée est 5 000 €.\n\nM. Question. Deux bilans au même net sont-ils équivalents ? Pas forcément.\n\nN. Synthèse. Le bilan sert à lire la structure.\n\nO. Glossaire. Liquidité : capacité à disposer rapidement d’une somme sans perte excessive.\n\nP–Q. Sources. Méthode pédagogique de bilan. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "5. Revenus et dépenses",
      "body": "A. Les revenus et les dépenses sont des flux. Ils expliquent si le patrimoine peut se renforcer ou s’éroder.\n\nB. Objectif : Séparer flux et stock, et repérer un reste à vivre.\n\nC. Définitions. Revenu : ressource sur une période. Dépense : sortie sur une période. Reste : revenus moins dépenses, avant épargne volontaire.\n\nD. Mécanisme. Un mois excédentaire ne prouve pas un patrimoine élevé. Un patrimoine élevé ne prouve pas un mois excédentaire.\n\nE. Cadre. Les catégories fiscales de revenus seront vues au module 4. Ici on parle de trésorerie du foyer.\n\nF. Exemple fictif. Revenus 2 400 €, dépenses 2 050 €. Reste 350 € avant de décider d’épargner ou de rembourser.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Revenus, dépenses, reste.\n\nI. Mise en situation. Faire lister les dépenses annuelles oubliées : assurance, taxe, vacances.\n\nJ. Erreur fréquente. Oublier les dépenses non mensuelles.\n\nK–L. Exercice. Revenus 3 000, dépenses 3 200. Le reste est-il positif ? Correction : Non. Il manque 200 € sur la période.\n\nM. Question. Un reste positif est-il automatiquement de l’épargne ? Non, il peut être consommé ensuite.\n\nN. Synthèse. Les flux expliquent la trajectoire du stock.\n\nO. Glossaire. Reste à vivre : ce qui demeure après les dépenses retenues, selon la définition annoncée.\n\nP–Q. Sources. Méthode pédagogique. Aucun barème fiscal. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "6. Capacité d’épargne",
      "body": "A. La capacité d’épargne est la part des ressources qu’un foyer peut mettre de côté sans compromettre ses dépenses nécessaires, selon les hypothèses posées.\n\nB. Objectif : Calculer une capacité d’épargne simple et nommer ses limites.\n\nC. Définitions. Capacité d’épargne : revenus retenus moins dépenses retenues, si le résultat est positif. Ce n’est pas une obligation d’épargner.\n\nD. Mécanisme. Si l’on oublie une dépense, la capacité est surestimée. Si un revenu est exceptionnel, elle n’est pas durable.\n\nE. Cadre. Aucun taux d’épargne réglementaire n’est imposé ici.\n\nF. Exemple fictif. Revenus 2 800, dépenses 2 300. Capacité apparente 500 € par mois, soit 6 000 € sur 12 mois si rien ne change. Hypothèse forte.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Revenus, dépenses, capacité, durée.\n\nI. Mise en situation. Demander si le revenu est stable avant de multiplier par 12.\n\nJ. Erreur fréquente. Multiplier un mois atypique par 12.\n\nK–L. Exercice. Capacité 400 € par mois. Sur 12 mois, si stable ? Correction : 4 800 €, sous l’hypothèse que rien ne change.\n\nM. Question. Une capacité calculée est-elle une promesse ? Non.\n\nN. Synthèse. La capacité d’épargne dépend des hypothèses.\n\nO. Glossaire. Capacité d’épargne : surplus mobilisable après dépenses retenues.\n\nP–Q. Sources. Calcul pédagogique. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "7. Capacité d’endettement",
      "body": "A. La capacité d’endettement décrit ce qu’un foyer peut rembourser, pas ce qu’une banque acceptera forcément.\n\nB. Objectif : Distinguer charge de dette, reste à vivre et décision de crédit.\n\nC. Définitions. Charge de dette : mensualités. Taux d’effort : charge rapportée aux revenus, selon la définition annoncée. Reste à vivre : ce qui demeure après charges et dépenses retenues.\n\nD. Mécanisme. Un taux d’effort bas peut quand même être intenable si les dépenses fixes sont élevées. Le calcul pédagogique ne remplace pas l’analyse du prêteur ni une règle prudentielle.\n\nE. Cadre. Les critères d’octroi des banques et les règles du crédit immobilier seront revus au module 7. Aucun taux d’usure n’est cité ici : il doit être lu à la source le jour du dossier.\n\nF. Exemple fictif. Revenus 3 000 €, mensualités 700 €. Taux d’effort pédagogique = 700 / 3 000 = 23,3 %. Il reste à regarder les autres dépenses.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Revenus, mensualités, taux d’effort, reste.\n\nI. Mise en situation. Ne jamais conclure « vous pouvez emprunter » sur un seul ratio.\n\nJ. Erreur fréquente. Confondre capacité calculée et accord de prêt.\n\nK–L. Exercice. Mensualités 900, revenus 3 000. Taux d’effort ? Correction : 30 %.\n\nM. Question. Un taux d’effort de 30 % garantit-il l’accord ? Non.\n\nN. Synthèse. L’endettement se lit avec le reste à vivre.\n\nO. Glossaire. Taux d’effort : part des revenus absorbée par les mensualités, selon la définition posée.\n\nP–Q. Sources. Calcul pédagogique. Pas une norme d’octroi. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "8. Intérêts simples et composés",
      "body": "A. L’intérêt rémunère un capital. En intérêt simple, seul le capital de départ produit. En intérêt composé, les intérêts s’ajoutent et produisent à leur tour.\n\nB. Objectif : Calculer un exemple simple et composé, avec des taux fictifs annoncés comme hypothèses.\n\nC. Définitions. Intérêt simple : capital × taux × durée. Intérêt composé : le capital grossit à chaque période. Le taux de l’exemple n’est pas un taux de marché.\n\nD. Mécanisme. La composition accélère l’écart avec le temps. Elle joue aussi contre l’emprunteur si les intérêts s’ajoutent à la dette.\n\nE. Cadre. Aucun taux réglementé de livret n’est cité : ces taux changent et doivent être lus à la source officielle.\n\nF. Exemple fictif. Capital 1 000 €, taux fictif 2 % par an, 2 ans. Simple : 1 000 + 20 + 20 = 1 040 €. Composé annuel : 1 000 × 1,02 × 1,02 = 1 040,40 €.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Capital, taux hypothèse, durée, mode.\n\nI. Mise en situation. Toujours écrire si le taux est une hypothèse d’exercice.\n\nJ. Erreur fréquente. Présenter un taux d’exercice comme un rendement promis.\n\nK–L. Exercice. 1 000 € à 10 % simple pendant 2 ans : quel total ? Correction : 1 200 €.\n\nM. Question. La composition donne-t-elle toujours 1 040,40 dans l’exemple ? Oui, avec capitalisation annuelle et taux fictif 2 %.\n\nN. Synthèse. Le mode de calcul change le résultat.\n\nO. Glossaire. Capitalisation : ajout des intérêts au capital.\n\nP–Q. Sources. Formules pédagogiques, taux fictifs. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "9. Valeur actuelle et valeur future",
      "body": "A. Une somme future ne vaut pas la même chose qu’une somme aujourd’hui, dès lors qu’un taux est supposé.\n\nB. Objectif : Actualiser ou capitaliser avec un taux d’exercice annoncé.\n\nC. Définitions. Valeur future : capital placé jusqu’à une date. Valeur actuelle : somme future ramenée à aujourd’hui avec un taux d’actualisation.\n\nD. Mécanisme. Actualiser, c’est diviser par (1 + t)^n. Le taux choisi change fortement le résultat. Ce taux est une hypothèse, pas une vérité.\n\nE. Cadre. Aucun taux d’actualisation officiel unique n’est imposé dans ce chapitre.\n\nF. Exemple fictif. Recevoir 1 100 € dans un an, taux d’exercice 10 %. Valeur actuelle = 1 100 / 1,10 = 1 000 €.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Somme future, taux, durée, valeur actuelle.\n\nI. Mise en situation. Dire au client que le résultat dépend du taux retenu.\n\nJ. Erreur fréquente. Comparer 10 000 € aujourd’hui et 10 000 € dans dix ans comme s’ils étaient identiques.\n\nK–L. Exercice. 1 210 € dans 2 ans, taux 10 %. Valeur actuelle ? Correction : 1 210 / 1,10^2 = 1 000 €.\n\nM. Question. Le taux d’actualisation est-il unique et officiel dans ce cours ? Non, c’est une hypothèse.\n\nN. Synthèse. Le temps a un prix dès qu’un taux est posé.\n\nO. Glossaire. Actualisation : ramener une somme future à aujourd’hui.\n\nP–Q. Sources. Formules pédagogiques. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "10. Inflation et pouvoir d’achat",
      "body": "A. L’inflation est une hausse générale des prix. À revenu inchangé, le pouvoir d’achat baisse.\n\nB. Objectif : Distinguer montant nominal et pouvoir d’achat.\n\nC. Définitions. Inflation : hausse du niveau général des prix. Pouvoir d’achat : quantité de biens qu’une somme permet d’acheter.\n\nD. Mécanisme. Si les prix montent de 2 % et que l’épargne ne rapporte rien, le pouvoir d’achat de cette épargne baisse. Le 2 % est un exemple, pas le chiffre officiel du jour.\n\nE. Cadre. Le chiffre d’inflation à utiliser dans un dossier réel doit être lu à la source statistique officielle à la date du dossier. Il n’est pas figé ici.\n\nF. Exemple fictif. Un panier coûte 100. Après une hausse fictive de 3 %, il coûte 103. Avec 100, on n’achète plus le même panier.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Prix, hausse, pouvoir d’achat.\n\nI. Mise en situation. Ne pas promettre qu’un placement « bat l’inflation » sans chiffre daté.\n\nJ. Erreur fréquente. Raisonner uniquement en euros nominaux.\n\nK–L. Exercice. Prix +3 %, épargne 0 %. Le pouvoir d’achat de l’épargne monte-t-il ? Correction : Non.\n\nM. Question. Peut-on inventer le taux d’inflation du mois ? Non, il se lit à la source.\n\nN. Synthèse. Le nominal ne suffit pas.\n\nO. Glossaire. Pouvoir d’achat : ce qu’une somme permet réellement d’acheter.\n\nP–Q. Sources. Mécanisme pédagogique. Chiffre officiel à consulter, non figé. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "11. Rendement nominal et rendement réel",
      "body": "A. Le rendement nominal est celui affiché avant inflation. Le rendement réel approxime ce qui reste après inflation.\n\nB. Objectif : Calculer un rendement réel approché et dire que c’est une approximation.\n\nC. Définitions. Rendement nominal : gain rapporté au capital, avant inflation. Rendement réel approché : nominal moins inflation, en points, approximation pédagogique.\n\nD. Mécanisme. L’approximation « nominal − inflation » est utile pour comprendre, pas une formule fiscale. Un calcul plus exact divise (1 + nominal) par (1 + inflation) puis retire 1.\n\nE. Cadre. Aucun rendement de produit n’est promis. Les performances passées ne préjugent pas des performances futures.\n\nF. Exemple fictif. Nominal fictif 4 %, inflation fictive 3 %. Approximation : 1 point. Calcul plus exact : 1,04 / 1,03 − 1 ≈ 0,97 %.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Nominal, inflation, approximation, limite.\n\nI. Mise en situation. Annoncer les deux chiffres et le caractère fictif de l’exercice.\n\nJ. Erreur fréquente. Vendre un rendement nominal sans parler d’inflation ni de frais.\n\nK–L. Exercice. Nominal 5 %, inflation 2 %. Approximation du réel ? Correction : Environ 3 points, approximation.\n\nM. Question. L’approximation remplace-t-elle le calcul exact ? Non, elle l’approche.\n\nN. Synthèse. Le réel se lit après inflation, et après frais dans un dossier complet.\n\nO. Glossaire. Rendement réel : pouvoir d’achat du gain, de façon approchée.\n\nP–Q. Sources. Formules pédagogiques, taux fictifs. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "12. Liquidité et solvabilité",
      "body": "A. Être solvable, c’est pouvoir faire face à ses dettes. Être liquide, c’est pouvoir mobiliser rapidement de quoi payer.\n\nB. Objectif : Distinguer solvabilité et liquidité sur un exemple.\n\nC. Définitions. Solvabilité : actifs suffisants face aux dettes, selon la lecture retenue. Liquidité : disponibilité rapide.\n\nD. Mécanisme. Un foyer peut être solvable grâce à un logement et illiquide s’il n’a presque pas d’épargne. L’inverse existe aussi à court terme.\n\nE. Cadre. Ces notions pédagogiques ne remplacent pas une analyse juridique d’insolvabilité.\n\nF. Exemple fictif. Logement 200 000, prêt 120 000, épargne 1 000, mensualité difficile. Net positif, liquidité faible.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Net, liquidités, échéances.\n\nI. Mise en situation. Demander quelle dépense arrive dans les 90 jours.\n\nJ. Erreur fréquente. Rassurer un client uniquement parce que le net est positif.\n\nK–L. Exercice. Net positif et 200 € d’épargne : la liquidité est-elle forcément bonne ? Correction : Non.\n\nM. Question. Solvable veut-il dire liquide ? Pas toujours.\n\nN. Synthèse. Les deux lectures sont nécessaires.\n\nO. Glossaire. Illiquide : difficile à transformer rapidement en monnaie sans perte.\n\nP–Q. Sources. Notions pédagogiques. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "13. Effet de levier",
      "body": "A. L’effet de levier consiste à utiliser une dette pour financer un actif. Il amplifie le gain comme la perte.\n\nB. Objectif : Montrer un levier simple, gains et pertes, sans recommander d’emprunter.\n\nC. Définitions. Levier : part de dette dans le financement. Apport : part financée sans cette dette.\n\nD. Mécanisme. Si l’actif monte, le gain se rapporte à un apport plus petit, donc le rendement de l’apport peut être plus élevé. Si l’actif baisse, la perte aussi. La dette, elle, reste due.\n\nE. Cadre. Le crédit immobilier et ses règles seront traités au module 7. Ici, seulement le mécanisme.\n\nF. Exemple fictif. Achat fictif 100 000, apport 20 000, dette 80 000. Si l’actif vaut 110 000 et que la dette est inchangée, l’écart brut est 10 000 avant frais. Si l’actif vaut 90 000, l’écart brut est −10 000 et la dette reste.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Apport, dette, valeur, écart.\n\nI. Mise en situation. Toujours montrer le scénario de baisse.\n\nJ. Erreur fréquente. Ne présenter que le scénario de hausse.\n\nK–L. Exercice. Dans l’exemple, la dette disparaît-elle si l’actif baisse ? Correction : Non.\n\nM. Question. Le levier réduit-il le risque ? Non, il le transforme et souvent l’amplifie pour l’apport.\n\nN. Synthèse. Le levier n’est pas un rendement gratuit.\n\nO. Glossaire. Apport : capital non emprunté.\n\nP–Q. Sources. Mécanisme pédagogique, chiffres fictifs. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "14. Objectifs patrimoniaux",
      "body": "A. Un objectif patrimonial dit à quoi doit servir le patrimoine : précaution, logement, projet, retraite, transmission.\n\nB. Objectif : Formuler un objectif daté et mesurable, sans produit.\n\nC. Définitions. Objectif : résultat recherché. Horizon : date ou durée. Contrainte : ce qui ne doit pas être sacrifié.\n\nD. Mécanisme. Un objectif flou (« faire fructifier ») ne permet pas de choisir. Un objectif daté (« disposer de 8 000 € dans 18 mois pour des travaux ») permet d’écarter ce qui est trop risqué ou trop long.\n\nE. Cadre. Fixer un objectif n’est pas un conseil en investissement personnalisé. C’est une étape de clarification.\n\nF. Exemple fictif. Sam veut « un bon placement » et doit payer 6 000 € dans un an. L’objectif utile est la disponibilité des 6 000 €, pas le produit.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Besoin, montant, date, contrainte.\n\nI. Mise en situation. Reformuler l’objectif avec le client et le faire confirmer.\n\nJ. Erreur fréquente. Commencer par le produit.\n\nK–L. Exercice. « Faire fructifier » est-il un objectif suffisant ? Correction : Non. Il manque le besoin, le montant ou l’horizon.\n\nM. Question. L’horizon fait-il partie de l’objectif ? Oui.\n\nN. Synthèse. Pas d’objectif clair, pas de choix sérieux.\n\nO. Glossaire. Horizon : temps disponible avant le besoin.\n\nP–Q. Sources. Méthode pédagogique. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    },
    {
      "title": "15. Cycle de vie du patrimoine",
      "body": "A. Le patrimoine change avec l’âge, la famille, le travail et la santé. Les priorités ne sont pas les mêmes à 25 ans et à 70 ans.\n\nB. Objectif : Relier une étape de vie à une priorité, sans stéréotype rigide.\n\nC. Définitions. Cycle de vie : suite d’étapes où revenus, charges et objectifs évoluent. Ce n’est pas une obligation de suivre un modèle unique.\n\nD. Mécanisme. Au début d’activité, la précaution et la formation dominent souvent. Plus tard, logement, famille, retraite et transmission peuvent prendre plus de place. Chaque dossier reste individuel.\n\nE. Cadre. Aucune règle n’impose un produit selon l’âge. Le profil et la réglementation du conseil priment.\n\nF. Exemple fictif. À 28 ans, Inès a peu d’épargne et un projet de logement dans 4 ans. La priorité pédagogique est la précaution et le calendrier du projet, pas un produit illiquide unique.\n\nG. Pas de formule nouvelle dans ce chapitre : on applique seulement les relations déjà posées, sans inventer de seuil.\n\nH. Schéma. Âge, charges, horizon, priorité.\n\nI. Mise en situation. Ne pas dire « à votre âge, il faut » sans regarder le dossier.\n\nJ. Erreur fréquente. Appliquer un profil type sans entretien.\n\nK–L. Exercice. L’âge suffit-il à choisir un produit ? Correction : Non.\n\nM. Question. Le cycle de vie est-il une grille obligatoire ? Non, un repère.\n\nN. Synthèse. Les priorités bougent ; le dossier décide.\n\nO. Glossaire. Précaution : épargne destinée aux imprévus, selon l’objectif fixé.\n\nP–Q. Sources. Repères pédagogiques, pas une norme. Vérifié le 19/12/2026. Ce cours n’est pas un conseil personnalisé."
    }
  ],
  "schemas": [
    [
      "Stock",
      "Flux",
      "Date",
      "Dettes"
    ],
    [
      "Actifs",
      "Passifs",
      "Lien crédit",
      "Contrôle"
    ],
    "Net = actifs − dettes.",
    [
      "Lister",
      "Dater",
      "Sommer",
      "Lire la structure"
    ],
    [
      "Revenus",
      "Dépenses",
      "Reste",
      "Décision"
    ],
    "Capacité = revenus − dépenses, si positif.",
    "Taux d’effort = mensualités / revenus.",
    "Simple : C × (1 + t × n). Composé annuel : C × (1 + t)^n.",
    "VA = VF / (1 + t)^n.",
    [
      "Prix",
      "Hausse",
      "Somme",
      "Pouvoir d’achat"
    ],
    "Réel exact = (1 + n) / (1 + i) − 1.",
    [
      "Actifs",
      "Dettes",
      "Liquidités",
      "Échéances"
    ],
    [
      "Apport",
      "Dette",
      "Hausse",
      "Baisse"
    ],
    [
      "Besoin",
      "Montant",
      "Date",
      "Contrainte"
    ],
    [
      "Étape de vie",
      "Charges",
      "Horizon",
      "Priorité"
    ]
  ],
  "practice": [
    {
      "q": "Patrimoine brut 120 000 €, dettes 45 000 €. Patrimoine net ?",
      "options": [
        "75 000 €",
        "165 000 €",
        "45 000 €"
      ],
      "correct": 0,
      "explain": "120 000 − 45 000 = 75 000."
    },
    {
      "q": "Un net positif garantit-il la liquidité ?",
      "options": [
        "Oui",
        "Non",
        "Seulement après 60 ans"
      ],
      "correct": 1,
      "explain": "Le net peut être immobilier et peu disponible."
    },
    {
      "q": "Le levier :",
      "options": [
        "Supprime le risque",
        "Amplifie gain et perte, la dette restant due",
        "Est un revenu garanti"
      ],
      "correct": 1,
      "explain": "La dette ne disparaît pas si l’actif baisse."
    }
  ],
  "quiz": [
    {
      "q": "Le patrimoine net est :",
      "a": [
        "Actifs moins dettes",
        "Seulement l’épargne",
        "Le revenu annuel"
      ],
      "correct": 0,
      "explain": "Définition du net."
    },
    {
      "q": "Un salaire est :",
      "a": [
        "Un flux",
        "Toujours un patrimoine net",
        "Une dette"
      ],
      "correct": 0,
      "explain": "Le salaire est un flux de période."
    },
    {
      "q": "1 000 € à 10 % d’intérêt simple pendant 2 ans donnent :",
      "a": [
        "1 200 €",
        "1 210 €",
        "1 000 €"
      ],
      "correct": 0,
      "explain": "Intérêt simple : 100 € par an."
    },
    {
      "q": "L’inflation, à somme inchangée :",
      "a": [
        "Augmente toujours le pouvoir d’achat",
        "Peut réduire le pouvoir d’achat",
        "N’a aucun effet"
      ],
      "correct": 1,
      "explain": "Des prix plus hauts réduisent ce que la somme achète."
    },
    {
      "q": "Un objectif patrimonial utile est :",
      "a": [
        "Un produit à la mode",
        "Un besoin daté et mesurable",
        "Le rendement le plus élevé possible"
      ],
      "correct": 1,
      "explain": "On clarifie le besoin avant le produit."
    },
    {
      "q": "Solvable veut toujours dire liquide ?",
      "a": [
        "Oui",
        "Non",
        "Oui si le logement est payé"
      ],
      "correct": 1,
      "explain": "On peut être solvable et manquer de liquidités."
    }
  ],
  "review": "Le patrimoine est un stock daté. Le net retranche les dettes. Les flux expliquent l’épargne et l’endettement. Intérêts, inflation et levier se calculent avec des hypothèses explicites. Aucun chiffre d’exercice n’est un taux officiel.",
  "glossary": [
    {
      "term": "Patrimoine net",
      "def": "Actifs retenus moins dettes."
    },
    {
      "term": "Liquidité",
      "def": "Possibilité de mobiliser rapidement une somme."
    },
    {
      "term": "Effet de levier",
      "def": "Financement par dette, qui amplifie gain et perte."
    }
  ],
  "sources": [
    {
      "label": "Service-Public.fr",
      "url": "https://www.service-public.fr/"
    },
    {
      "label": "Banque de France",
      "url": "https://www.banque-france.fr/"
    },
    {
      "label": "Légifrance",
      "url": "https://www.legifrance.gouv.fr/"
    }
  ]
};
  global.PATRIMOINE_LESSONS = global.PATRIMOINE_LESSONS || {};
  global.PATRIMOINE_LESSONS["pat-m02"] = LESSON;
})(typeof window !== "undefined" ? window : globalThis);
