/** Schémas explicatifs des mécanismes, un par chapitre. */
(function (global) {
  "use strict";
  global.PATRIMOINE_DIAGRAMS = {
  "pat-m01": [
    {
      "kind": "flow",
      "title": "Le conseil part de la situation",
      "explain": "Un produit n’arrive qu’après les faits, les objectifs et les risques.",
      "nodes": [
        "Faits du foyer",
        "Objectifs",
        "Risques",
        "Options",
        "Décision du client"
      ]
    },
    {
      "kind": "flow",
      "title": "La profession se vérifie",
      "explain": "L’histoire du métier ne remplace pas le registre et le contrôle actuels.",
      "nodes": [
        "Métier annoncé",
        "Statut",
        "Association",
        "Registre ORIAS",
        "Contrôle"
      ]
    },
    {
      "kind": "branch",
      "title": "Le rôle s’arrête à la compétence",
      "explain": "Conseiller n’est pas rédiger un acte ni décider à la place du client.",
      "question": "La demande sort-elle du conseil ?",
      "yes": "Renvoyer au notaire, à l’avocat ou au professionnel compétent",
      "no": "Recueillir, expliquer, écrire, laisser décider"
    },
    {
      "kind": "split",
      "title": "Le titre commercial ne crée pas le statut",
      "explain": "Banque, assurance, entreprise d’investissement et CIF n’ont pas les mêmes pouvoirs.",
      "leftTitle": "Ce que le statut décide",
      "left": [
        "Services autorisés",
        "Fonds recevables",
        "Superviseur"
      ],
      "rightTitle": "Ce qui ne suffit pas",
      "right": [
        "Logo",
        "Site internet",
        "Nom « banque privée »"
      ]
    },
    {
      "kind": "branch",
      "title": "Indépendant doit être expliqué",
      "explain": "L’indépendance commerciale n’est pas, à elle seule, un conseil indépendant.",
      "question": "Le client sait-il qui paie et quel est le périmètre ?",
      "yes": "Le conflit possible devient lisible",
      "no": "Le mot indépendant reste un slogan"
    },
    {
      "kind": "stack",
      "title": "Les verrous d’accès CIF",
      "explain": "Aucun verrou n’est optionnel. Ce cours n’en ouvre aucun.",
      "layers": [
        "Compétence, et examen le cas échéant",
        "Assurance de responsabilité",
        "Une seule association agréée",
        "Immatriculation ORIAS"
      ]
    },
    {
      "kind": "flow",
      "title": "Le devoir de conseil",
      "explain": "Sans faits fiables, il n’y a pas de recommandation sérieuse.",
      "nodes": [
        "Collecter",
        "Vérifier",
        "Adapter",
        "Expliquer",
        "Écrire",
        "Suivre"
      ]
    },
    {
      "kind": "branch",
      "title": "La rémunération fait partie du conseil",
      "explain": "Une commission n’est pas illégale. Le risque est de recommander ce qui paie le mieux.",
      "question": "Le mode de paiement est-il écrit ?",
      "yes": "Le client peut comparer le conflit",
      "no": "« Conseil gratuit » cache souvent une commission"
    },
    {
      "kind": "flow",
      "title": "Traiter un conflit d’intérêts",
      "explain": "Cacher le conflit aggrave le manquement.",
      "nodes": [
        "Identifier",
        "Le dire",
        "Organiser la décision",
        "Tracer"
      ]
    },
    {
      "kind": "branch",
      "title": "Apprendre n’est pas être autorisé",
      "explain": "Formation, titre et habilitation sont trois portes distinctes.",
      "question": "Le parcours pédagogique est-il terminé ?",
      "yes": "Il manque encore examen, association, assurance et ORIAS selon le projet",
      "no": "Continuer sans se présenter comme habilité"
    }
  ],
  "pat-m02": [
    {
      "kind": "split",
      "title": "Le patrimoine se lit à une date",
      "explain": "Un revenu est un flux. Il ne devient patrimoine que s’il est conservé.",
      "leftTitle": "Stock",
      "left": [
        "Biens",
        "Droits",
        "Dettes"
      ],
      "rightTitle": "Flux",
      "right": [
        "Revenus",
        "Dépenses",
        "Épargne du mois"
      ]
    },
    {
      "kind": "split",
      "title": "Deux colonnes avant tout total",
      "explain": "La mensualité n’est pas le passif. Le passif est le capital restant dû.",
      "leftTitle": "Actifs",
      "left": [
        "Logement",
        "Épargne",
        "Créances"
      ],
      "rightTitle": "Passifs",
      "right": [
        "Prêts",
        "Découvert",
        "Dettes certaines"
      ]
    },
    {
      "kind": "flow",
      "title": "Du brut au net",
      "explain": "Le brut embellit. Le net retranche les dettes retenues.",
      "nodes": [
        "Actifs bruts",
        "Dettes retenues",
        "Patrimoine net"
      ]
    },
    {
      "kind": "flow",
      "title": "Construire le bilan",
      "explain": "On date, on classe, on relie, puis seulement on totalise.",
      "nodes": [
        "Dater",
        "Classer",
        "Relier crédit et bien",
        "Totaliser",
        "Lister les manques"
      ]
    },
    {
      "kind": "branch",
      "title": "Le mois peut être déficitaire",
      "explain": "Un stock d’épargne fond si les dépenses dépassent les revenus.",
      "question": "Revenus supérieurs aux dépenses ?",
      "yes": "Une capacité d’épargne existe, sous hypothèses",
      "no": "Le stock sert à combler le mois"
    },
    {
      "kind": "flow",
      "title": "Capacité d’épargne",
      "explain": "C’est un reste calculé, pas une promesse.",
      "nodes": [
        "Revenus retenus",
        "Dépenses retenues",
        "Reste",
        "Épargne possible"
      ]
    },
    {
      "kind": "branch",
      "title": "Le taux d’effort ne garantit pas le prêt",
      "explain": "La banque décide. Le reste à vivre peut contredire un ratio bas.",
      "question": "Le reste après charges est-il tenable ?",
      "yes": "Le ratio peut être lu, sans promettre l’accord",
      "no": "Un taux bas ne suffit pas"
    },
    {
      "kind": "split",
      "title": "Simple ou composé",
      "explain": "Sur une seule période, les deux modes coïncident. L’écart vient ensuite.",
      "leftTitle": "Intérêt simple",
      "left": [
        "Base = capital de départ",
        "Même intérêt chaque période"
      ],
      "rightTitle": "Intérêt composé",
      "right": [
        "Les intérêts s’ajoutent",
        "La base grandit"
      ]
    },
    {
      "kind": "split",
      "title": "Aujourd’hui et plus tard",
      "explain": "Une somme future ne vaut pas la même chose aujourd’hui.",
      "leftTitle": "Valeur future",
      "left": [
        "Capital",
        "Taux d’hypothèse",
        "Durée"
      ],
      "rightTitle": "Valeur actuelle",
      "right": [
        "Somme future",
        "Actualisation",
        "Valeur d’aujourd’hui"
      ]
    },
    {
      "kind": "branch",
      "title": "L’inflation change le pouvoir d’achat",
      "explain": "Un taux affiché n’est pas un gain de pouvoir d’achat.",
      "question": "Le taux dépasse-t-il l’inflation ?",
      "yes": "Le pouvoir d’achat peut progresser, avant impôt et frais",
      "no": "Le pouvoir d’achat peut baisser malgré un gain nominal"
    },
    {
      "kind": "flow",
      "title": "Du nominal au réel",
      "explain": "On retire l’effet des prix avant de commenter un rendement.",
      "nodes": [
        "Rendement nominal",
        "Inflation",
        "Rendement réel approximatif"
      ]
    },
    {
      "kind": "split",
      "title": "Solvable n’est pas liquide",
      "explain": "Un logement peut rendre solvable et laisser le foyer sans cash.",
      "leftTitle": "Solvabilité",
      "left": [
        "Actifs face aux dettes"
      ],
      "rightTitle": "Liquidité",
      "right": [
        "Sommes mobilisables vite",
        "Échéances proches"
      ]
    },
    {
      "kind": "branch",
      "title": "Le levier amplifie les deux sens",
      "explain": "La dette reste due si l’actif baisse.",
      "question": "L’actif baisse-t-il ?",
      "yes": "La perte se rapporte à l’apport, la dette demeure",
      "no": "Le gain aussi se rapporte à l’apport, avant frais"
    },
    {
      "kind": "flow",
      "title": "Un objectif patrimonial",
      "explain": "Un objectif sans date ni montant reste un souhait.",
      "nodes": [
        "Besoin",
        "Montant",
        "Date",
        "Contrainte",
        "Suivi"
      ]
    },
    {
      "kind": "flow",
      "title": "Cycle de vie",
      "explain": "Les priorités changent. Le bilan se relit.",
      "nodes": [
        "Début de vie active",
        "Famille",
        "Milieu de carrière",
        "Retraite",
        "Transmission"
      ]
    }
  ],
  "pat-m03": [
    {
      "kind": "flow",
      "title": "Lire une règle",
      "explain": "On ne saute pas des faits à la solution.",
      "nodes": [
        "Question",
        "Texte en vigueur",
        "Pièces",
        "Qualification",
        "Renvoi si l’acte l’exige"
      ]
    },
    {
      "kind": "split",
      "title": "Deux patrimoines",
      "explain": "L’associé détient des titres, pas automatiquement l’immeuble social.",
      "leftTitle": "Personne physique",
      "left": [
        "Biens privés",
        "Dettes privées"
      ],
      "rightTitle": "Personne morale",
      "right": [
        "Biens sociaux",
        "Dettes sociales",
        "Caution éventuelle"
      ]
    },
    {
      "kind": "branch",
      "title": "La capacité commande l’acte",
      "explain": "Un doute sérieux suspend la signature.",
      "question": "La personne peut-elle exercer seule ce droit ?",
      "yes": "Vérifier le consentement et les pièces",
      "no": "Identifier le représentant et le jugement"
    },
    {
      "kind": "stack",
      "title": "Propriété n’est pas occupation",
      "explain": "Posséder les clés ne donne pas le droit de vendre.",
      "layers": [
        "Occupation",
        "Possession",
        "Propriété",
        "Droit de disposer, sous limites"
      ]
    },
    {
      "kind": "branch",
      "title": "L’indivision limite la vente",
      "explain": "Un indivisaire ne vend pas seul le bien entier.",
      "question": "Tous les indivisaires consentent-ils ?",
      "yes": "La vente peut être étudiée",
      "no": "La vente du bien entier est bloquée, sauf règle applicable"
    },
    {
      "kind": "split",
      "title": "Deux droits sur le même bien",
      "explain": "L’usufruitier jouit. Le nu-propriétaire a vocation à la pleine propriété.",
      "leftTitle": "Usufruit",
      "left": [
        "Usage",
        "Fruits",
        "Conservation"
      ],
      "rightTitle": "Nue-propriété",
      "right": [
        "Disposition limitée",
        "Pas la jouissance actuelle"
      ]
    },
    {
      "kind": "flow",
      "title": "Démembrer",
      "explain": "Le démembrement réorganise les droits. Il ne supprime pas les dettes.",
      "nodes": [
        "Pleine propriété",
        "Séparation",
        "Usufruit",
        "Nue-propriété",
        "Réunion à l’extinction"
      ]
    },
    {
      "kind": "branch",
      "title": "Le régime se prouve",
      "explain": "« Comme mariés » ne dit pas le régime.",
      "question": "Mariage, PACS ou concubinage ?",
      "yes": "Lire le régime ou la convention",
      "no": "Ne pas conclure sur la propriété commune"
    },
    {
      "kind": "split",
      "title": "Communauté réduite aux acquêts",
      "explain": "Les biens d’avant le mariage ne suivent pas tous la même règle que les acquêts.",
      "leftTitle": "Propres, en principe",
      "left": [
        "Biens d’avant",
        "Biens reçus par succession ou donation, selon les règles"
      ],
      "rightTitle": "Communs, en principe",
      "right": [
        "Acquêts",
        "Revenus, selon le régime"
      ]
    },
    {
      "kind": "split",
      "title": "Séparation de biens",
      "explain": "Chacun garde ses biens. La preuve de propriété compte.",
      "leftTitle": "Bien de l’un",
      "left": [
        "Titre au nom d’un époux"
      ],
      "rightTitle": "Bien commun volontaire",
      "right": [
        "Achat en indivision, à prouver"
      ]
    },
    {
      "kind": "flow",
      "title": "Participation aux acquêts",
      "explain": "Pendant le mariage, le régime ressemble à une séparation. À la dissolution, une créance peut naître.",
      "nodes": [
        "Fonctionnement séparé",
        "Dissolution",
        "Calcul des acquêts",
        "Créance de participation"
      ]
    },
    {
      "kind": "branch",
      "title": "Communauté universelle",
      "explain": "Tout peut entrer en communauté, sous réserve des clauses et des biens exclus.",
      "question": "Le contrat met-il tout en commun ?",
      "yes": "Lire les exclusions et les dettes",
      "no": "Ne pas appliquer ce régime par défaut"
    },
    {
      "kind": "split",
      "title": "PACS",
      "explain": "Le PACS n’est pas un mariage et ne crée pas les mêmes droits successoraux.",
      "leftTitle": "Ce que le PACS organise",
      "left": [
        "Convention",
        "Régime des biens",
        "Solidarité de certaines dettes"
      ],
      "rightTitle": "Ce qu’il ne donne pas seul",
      "right": [
        "Qualité d’héritier",
        "Régime matrimonial"
      ]
    },
    {
      "kind": "branch",
      "title": "Le concubinage ne crée pas d’héritier",
      "explain": "Sans testament ni libéralité, le concubin n’hérite pas.",
      "question": "Existe-t-il un testament ou une libéralité ?",
      "yes": "Lire l’acte et la réserve",
      "no": "Le concubin n’est pas héritier de plein droit"
    },
    {
      "kind": "flow",
      "title": "Divorce ou séparation",
      "explain": "Le régime et le logement se liquident. Le cours ne tranche pas un dossier.",
      "nodes": [
        "Régime",
        "Patrimoine",
        "Logement",
        "Enfants",
        "Liquidation"
      ]
    },
    {
      "kind": "stack",
      "title": "Protéger le conjoint",
      "explain": "La protection dépend du régime, des libéralités et des droits légaux.",
      "layers": [
        "Régime matrimonial",
        "Droits légaux du conjoint",
        "Donation ou testament",
        "Logement"
      ]
    },
    {
      "kind": "branch",
      "title": "Une mesure de protection se lit",
      "explain": "Curatelle et tutelle ne donnent pas les mêmes pouvoirs.",
      "question": "Le jugement est-il produit ?",
      "yes": "Lire qui assiste ou représente",
      "no": "Ne pas signer"
    },
    {
      "kind": "flow",
      "title": "La société a ses organes",
      "explain": "Le dirigeant n’agit que dans ses pouvoirs.",
      "nodes": [
        "Statuts",
        "Représentant",
        "Pouvoir",
        "Acte",
        "Garantie personnelle"
      ]
    },
    {
      "kind": "split",
      "title": "Patrimoine professionnel",
      "explain": "L’outil de travail et le patrimoine privé peuvent être reliés par une caution.",
      "leftTitle": "Professionnel",
      "left": [
        "Fonds",
        "Titres",
        "Dettes d’exploitation"
      ],
      "rightTitle": "Privé",
      "right": [
        "Résidence",
        "Épargne",
        "Caution"
      ]
    },
    {
      "kind": "flow",
      "title": "Cas juridique",
      "explain": "On suspend la conclusion tant que la pièce manque.",
      "nodes": [
        "Faits",
        "Pièces",
        "Règle",
        "Manques",
        "Renvoi"
      ]
    }
  ],
  "pat-m04": [
    {
      "kind": "flow",
      "title": "Identifier l’impôt avant le taux",
      "explain": "Un même euro ne suit pas toujours la même règle.",
      "nodes": [
        "Nature du revenu",
        "Date",
        "Foyer",
        "Impôt",
        "Source"
      ]
    },
    {
      "kind": "bars",
      "title": "Barème 2026 sur les revenus 2025",
      "explain": "Le barème est progressif, par part. On n’applique pas un seul taux à tout le revenu.",
      "bars": [
        {
          "label": "0 % jusqu’à 11 600 €",
          "pct": 12
        },
        {
          "label": "11 % jusqu’à 29 579 €",
          "pct": 28
        },
        {
          "label": "30 % jusqu’à 84 577 €",
          "pct": 52
        },
        {
          "label": "41 % jusqu’à 181 917 €",
          "pct": 76
        },
        {
          "label": "45 % au-delà",
          "pct": 100
        }
      ]
    },
    {
      "kind": "branch",
      "title": "Marginal n’est pas moyen",
      "explain": "Le taux marginal ne décrit que le dernier euro.",
      "question": "On parle du dernier euro ?",
      "yes": "Utiliser le taux de la tranche atteinte",
      "no": "Le taux moyen décrit la part de l’impôt dans le revenu"
    },
    {
      "kind": "flow",
      "title": "Quotient familial",
      "explain": "Les parts changent le quotient. Le plafonnement se lit sur la fiche de l’année.",
      "nodes": [
        "Revenu du foyer",
        "Nombre de parts",
        "Quotient",
        "Barème",
        "Plafond à relire"
      ]
    },
    {
      "kind": "branch",
      "title": "La catégorie précède le calcul",
      "explain": "Salaire et bénéfice ne se déterminent pas de la même façon.",
      "question": "La catégorie est-elle identifiée ?",
      "yes": "Appliquer les règles de cette catégorie",
      "no": "Ne pas traiter un bénéfice comme un salaire net"
    },
    {
      "kind": "flow",
      "title": "Revenu foncier",
      "explain": "Le loyer encaissé n’est pas toujours le revenu imposable.",
      "nodes": [
        "Loyers",
        "Régime micro ou réel",
        "Charges selon le régime",
        "Revenu foncier"
      ]
    },
    {
      "kind": "branch",
      "title": "Dater avant d’annoncer un taux mobilier",
      "explain": "Le PFU se commente avec la date du revenu.",
      "question": "La date du revenu est-elle connue ?",
      "yes": "Lire le taux applicable à cette date",
      "no": "Ne pas annoncer de taux"
    },
    {
      "kind": "split",
      "title": "PFU ou barème",
      "explain": "L’option pour le barème est globale, pas produit par produit.",
      "leftTitle": "PFU",
      "left": [
        "Taux forfaitaire daté",
        "Pas le barème"
      ],
      "rightTitle": "Option barème",
      "right": [
        "Case 2OP",
        "Option globale"
      ]
    },
    {
      "kind": "split",
      "title": "Impôt et prélèvements sociaux",
      "explain": "On n’additionne pas les deux dans un taux unique sans le dire.",
      "leftTitle": "Impôt sur le revenu",
      "left": [
        "Barème ou taux forfaitaire"
      ],
      "rightTitle": "Prélèvements sociaux",
      "right": [
        "Taux daté",
        "Assiette propre"
      ]
    },
    {
      "kind": "flow",
      "title": "Plus-value mobilière",
      "explain": "L’impôt porte sur le gain, pas sur le prix de vente.",
      "nodes": [
        "Prix d’acquisition",
        "Prix de cession",
        "Gain",
        "Régime daté"
      ]
    },
    {
      "kind": "branch",
      "title": "La résidence principale d’abord",
      "explain": "La plus-value immobilière n’est pas le PFU des actions.",
      "question": "Le bien vendu est-il la résidence principale ?",
      "yes": "Vérifier l’exonération et ses conditions",
      "no": "Lire calcul et abattements de durée dans le texte"
    },
    {
      "kind": "bars",
      "title": "IFI : le seuil n’est pas le début du barème",
      "explain": "L’impôt est dû au-delà de 1 300 000 €. S’il est dû, le calcul commence à 800 000 €.",
      "bars": [
        {
          "label": "0 % jusqu’à 800 000 €",
          "pct": 10
        },
        {
          "label": "0,50 % jusqu’à 1 300 000 €",
          "pct": 35
        },
        {
          "label": "0,70 % jusqu’à 2 570 000 €",
          "pct": 55
        },
        {
          "label": "1 % puis 1,25 % puis 1,50 %",
          "pct": 100
        }
      ]
    },
    {
      "kind": "split",
      "title": "Société et associé",
      "explain": "Le bénéfice social n’est pas le revenu de l’associé.",
      "leftTitle": "Société",
      "left": [
        "Bénéfice",
        "Impôt de la société"
      ],
      "rightTitle": "Associé",
      "right": [
        "Rémunération",
        "Dividende éventuel"
      ]
    },
    {
      "kind": "flow",
      "title": "Dividende",
      "explain": "Distribuer n’est pas constater le bénéfice.",
      "nodes": [
        "Bénéfice",
        "Décision de distribution",
        "Dividende",
        "Régime daté"
      ]
    },
    {
      "kind": "split",
      "title": "Assurance-vie : rachat et décès",
      "explain": "Les deux fiscalités ne se copient pas.",
      "leftTitle": "Pendant le contrat",
      "left": [
        "Rachat",
        "Gains",
        "Règles à relire"
      ],
      "rightTitle": "Au décès",
      "right": [
        "Clause",
        "Âge au versement des primes",
        "Abattements vérifiés"
      ]
    },
    {
      "kind": "flow",
      "title": "PEA",
      "explain": "Le plafond porte sur les versements, pas sur les gains.",
      "nodes": [
        "Versements",
        "Plafond 150 000 €",
        "Gains hors plafond",
        "Retrait : fiche à jour"
      ]
    },
    {
      "kind": "branch",
      "title": "PER : la déduction a une contrepartie",
      "explain": "Un plafond non relu ne s’invente pas.",
      "question": "Le versement est-il déduit ?",
      "yes": "La sortie suit les règles de ce choix",
      "no": "La sortie n’est pas celle d’un versement déduit"
    },
    {
      "kind": "branch",
      "title": "Détenir n’est pas céder",
      "explain": "Une cession de cryptoactif se qualifie avant tout taux.",
      "question": "Y a-t-il cession ?",
      "yes": "Reconstituer les prix et lire la fiche",
      "no": "La simple détention n’est pas une cession"
    },
    {
      "kind": "branch",
      "title": "Optimiser n’est pas éluder",
      "explain": "L’optimisation légale s’arrête où le texte et l’abus commencent.",
      "question": "Le montage a-t-il une substance et un texte ?",
      "yes": "Le documenter et le dater",
      "no": "Ne pas le présenter comme une économie acquise"
    },
    {
      "kind": "flow",
      "title": "Cas fiscal",
      "explain": "La nature, la date et le foyer précèdent le calcul.",
      "nodes": [
        "Nature",
        "Date",
        "Foyer",
        "Chiffre vérifié",
        "Conclusion suspendue si manque"
      ]
    }
  ],
  "pat-m05": [
    {
      "kind": "flow",
      "title": "La précaution avant le placement long",
      "explain": "Une somme bloquée ne joue pas le rôle d’un coussin.",
      "nodes": [
        "Dépenses nécessaires",
        "Échéances",
        "Réserve mobilisable",
        "Seulement ensuite le projet"
      ]
    },
    {
      "kind": "branch",
      "title": "Un livret réglementé se lit à jour",
      "explain": "Taux et plafond changent. Ce cours ne les fige pas.",
      "question": "La fiche officielle du jour est-elle lue ?",
      "yes": "Comparer disponibilité et plafond lu",
      "no": "Ne pas citer un taux de mémoire"
    },
    {
      "kind": "split",
      "title": "Compte à terme",
      "explain": "La durée et la sortie anticipée sont dans le contrat.",
      "leftTitle": "Pendant la durée",
      "left": [
        "Somme placée",
        "Rémunération contractuelle"
      ],
      "rightTitle": "Sortie anticipée",
      "right": [
        "Conditions du contrat",
        "Perte possible d’intérêts"
      ]
    },
    {
      "kind": "flow",
      "title": "Assurance-vie",
      "explain": "Prime, supports, rachat et décès sont quatre moments distincts.",
      "nodes": [
        "Souscription",
        "Primes",
        "Supports",
        "Rachat éventuel",
        "Décès et clause"
      ]
    },
    {
      "kind": "branch",
      "title": "Fonds en euros",
      "explain": "La garantie en capital n’est pas un rendement garanti.",
      "question": "Le contrat garantit-il le capital ?",
      "yes": "Lire frais et limites de la garantie",
      "no": "Ne pas présenter le support comme garanti"
    },
    {
      "kind": "branch",
      "title": "Unité de compte",
      "explain": "La valeur suit le sous-jacent. Le capital n’est pas garanti.",
      "question": "Le souscripteur accepte-t-il une baisse ?",
      "yes": "Lire le risque et les frais",
      "no": "Ne pas présenter l’unité de compte comme un fonds en euros"
    },
    {
      "kind": "split",
      "title": "Capitalisation et assurance-vie",
      "explain": "Le décès ne dénoue pas les deux contrats de la même façon.",
      "leftTitle": "Assurance-vie",
      "left": [
        "Bénéficiaire",
        "Hors succession dans de nombreux cas"
      ],
      "rightTitle": "Capitalisation",
      "right": [
        "Pas de dénouement par décès",
        "Entre dans la succession selon les règles"
      ]
    },
    {
      "kind": "split",
      "title": "Compte-titres ou PEA",
      "explain": "L’enveloppe ne garantit pas le capital.",
      "leftTitle": "Compte-titres",
      "left": [
        "Droit commun",
        "Pas de plafond de versement légal de PEA"
      ],
      "rightTitle": "PEA",
      "right": [
        "Versements plafonnés",
        "Titres éligibles",
        "Un seul PEA classique"
      ]
    },
    {
      "kind": "flow",
      "title": "PER",
      "explain": "Le blocage est la règle. Les cas de sortie se lisent dans le texte.",
      "nodes": [
        "Versement",
        "Blocage",
        "Sortie à la retraite",
        "Fiscalité selon la déduction"
      ]
    },
    {
      "kind": "stack",
      "title": "Retraites obligatoires",
      "explain": "Le montant futur se lit sur les relevés, il ne se devine pas.",
      "layers": [
        "Carrière",
        "Régime de base",
        "Complémentaire éventuelle",
        "Relevé et estimation"
      ]
    },
    {
      "kind": "branch",
      "title": "Indépendant n’est pas salarié",
      "explain": "Les droits suivent le statut et les revenus déclarés.",
      "question": "Le statut est-il identifié ?",
      "yes": "Lire le régime de ce statut",
      "no": "Ne pas appliquer le raisonnement salarié"
    },
    {
      "kind": "flow",
      "title": "Prévoyance",
      "explain": "La prévoyance verse si les conditions sont remplies. Elle n’est pas une épargne.",
      "nodes": [
        "Risque",
        "Délai de franchise",
        "Définition contractuelle",
        "Indemnité ou refus"
      ]
    },
    {
      "kind": "split",
      "title": "Décès et épargne",
      "explain": "Le capital décès n’est pas disponible du vivant de l’assuré.",
      "leftTitle": "Assurance décès",
      "left": [
        "Prime de risque",
        "Capital si décès couvert"
      ],
      "rightTitle": "Assurance-vie d’épargne",
      "right": [
        "Capital constitué",
        "Rachat possible selon le contrat"
      ]
    },
    {
      "kind": "stack",
      "title": "Incapacité et dépendance",
      "explain": "Chaque risque a sa définition. Une garantie ne couvre pas l’autre par défaut.",
      "layers": [
        "Arrêt de travail",
        "Invalidité",
        "Dépendance",
        "Reste à charge"
      ]
    },
    {
      "kind": "flow",
      "title": "Ordre de protection",
      "explain": "On protège avant de placer.",
      "nodes": [
        "Personnes à protéger",
        "Précaution",
        "Couvertures existantes",
        "Trous de garantie",
        "Seulement ensuite l’épargne de projet"
      ]
    }
  ],
  "pat-m06": [
    {
      "kind": "stack",
      "title": "Qui fait quoi",
      "explain": "Financer, placer, assurer et gérer ne sont pas le même métier.",
      "layers": [
        "Agents à besoin de financement",
        "Banques et marchés",
        "Assureurs",
        "Sociétés de gestion"
      ]
    },
    {
      "kind": "split",
      "title": "Primaire et secondaire",
      "explain": "Acheter en bourse ne finance pas toujours l’émetteur.",
      "leftTitle": "Marché primaire",
      "left": [
        "Titres nouveaux",
        "Fonds à l’émetteur"
      ],
      "rightTitle": "Marché secondaire",
      "right": [
        "Titres déjà émis",
        "Liquidité entre investisseurs"
      ]
    },
    {
      "kind": "branch",
      "title": "L’actionnaire n’est pas créancier",
      "explain": "Le dividende n’est pas garanti. Le cours peut baisser.",
      "question": "La société distribue-t-elle ?",
      "yes": "Le dividende éventuel se décide",
      "no": "L’actionnaire supporte la baisse sans coupon promis"
    },
    {
      "kind": "flow",
      "title": "Obligation",
      "explain": "Le remboursement dépend de la solvabilité. Le prix peut bouger avant l’échéance.",
      "nodes": [
        "Émetteur",
        "Coupon",
        "Échéance",
        "Prix de marché",
        "Risque de défaut"
      ]
    },
    {
      "kind": "branch",
      "title": "Le rendement n’est pas le coupon",
      "explain": "Le prix payé change le rendement.",
      "question": "Achat au-dessus du pair ?",
      "yes": "Le rendement à l’échéance est en principe inférieur au coupon",
      "no": "S’il est sous le pair, le rendement est en principe supérieur, avant défaut"
    },
    {
      "kind": "branch",
      "title": "Taux et prix d’une obligation à taux fixe",
      "explain": "Quand les taux montent, le prix baisse en principe.",
      "question": "Les taux de marché montent-ils ?",
      "yes": "Le prix de l’obligation baisse en principe",
      "no": "S’ils baissent, le prix monte en principe"
    },
    {
      "kind": "split",
      "title": "Crédit et taux",
      "explain": "Un coupon élevé peut signaler un risque, pas une bonne affaire.",
      "leftTitle": "Risque de taux",
      "left": [
        "Le prix bouge avec les taux"
      ],
      "rightTitle": "Risque de crédit",
      "right": [
        "L’émetteur peut ne pas payer"
      ]
    },
    {
      "kind": "flow",
      "title": "Indice",
      "explain": "L’indice mesure un panier. On ne l’achète pas sans instrument.",
      "nodes": [
        "Règle de calcul",
        "Panier",
        "Niveau",
        "Produit de réplication éventuel"
      ]
    },
    {
      "kind": "branch",
      "title": "ETF",
      "explain": "Répliquer un indice ne supprime pas la baisse du panier.",
      "question": "Le panier baisse-t-il ?",
      "yes": "L’ETF peut baisser aussi",
      "no": "La réplication ne promet pas de gain"
    },
    {
      "kind": "stack",
      "title": "OPCVM",
      "explain": "Le porteur détient des parts, pas les titres en direct.",
      "layers": [
        "Épargnants",
        "Fonds",
        "Gérant",
        "Dépositaire",
        "Parts"
      ]
    },
    {
      "kind": "split",
      "title": "SICAV et FCP",
      "explain": "La forme juridique change, pas le risque de marché.",
      "leftTitle": "SICAV",
      "left": [
        "Société",
        "Actionnaire"
      ],
      "rightTitle": "FCP",
      "right": [
        "Copropriété",
        "Porteur de parts"
      ]
    },
    {
      "kind": "branch",
      "title": "Fonds monétaire",
      "explain": "Un fonds monétaire n’est pas un livret garanti.",
      "question": "Le fonds peut-il varier ?",
      "yes": "Lire le risque et les frais",
      "no": "Ne pas l’appeler livret"
    },
    {
      "kind": "flow",
      "title": "Fonds obligataire",
      "explain": "Le fonds peut baisser si les taux ou le crédit se dégradent.",
      "nodes": [
        "Obligations en portefeuille",
        "Taux",
        "Crédit",
        "Valeur de la part"
      ]
    },
    {
      "kind": "branch",
      "title": "Private equity",
      "explain": "Le capital est souvent bloqué. La valorisation n’est pas un prix de marché quotidien.",
      "question": "Le souscripteur peut-il sortir quand il veut ?",
      "yes": "Lire les fenêtres de liquidité",
      "no": "Le blocage fait partie du mécanisme"
    },
    {
      "kind": "flow",
      "title": "Dette privée",
      "explain": "Le prêteur porte le risque de non-remboursement.",
      "nodes": [
        "Emprunteur",
        "Prêt",
        "Intérêts",
        "Défaut possible"
      ]
    },
    {
      "kind": "stack",
      "title": "Produit structuré",
      "explain": "La formule se lit. La protection éventuelle a des conditions.",
      "layers": [
        "Sous-jacent",
        "Formule",
        "Protection conditionnelle",
        "Émetteur",
        "Risque de perte"
      ]
    },
    {
      "kind": "split",
      "title": "Future",
      "explain": "L’engagement porte sur un prix futur. La perte peut dépasser la mise selon le contrat.",
      "leftTitle": "Engagement",
      "left": [
        "Acheter ou vendre plus tard",
        "Prix fixé"
      ],
      "rightTitle": "Risque",
      "right": [
        "Appel de marge possible",
        "Perte amplifiée"
      ]
    },
    {
      "kind": "split",
      "title": "Option",
      "explain": "L’acheteur paie une prime. Le vendeur prend l’engagement.",
      "leftTitle": "Acheteur",
      "left": [
        "Prime",
        "Droit, pas obligation"
      ],
      "rightTitle": "Vendeur",
      "right": [
        "Reçoit la prime",
        "Doit exécuter si exercé"
      ]
    },
    {
      "kind": "flow",
      "title": "Dérivé",
      "explain": "Le dérivé tire sa valeur d’un sous-jacent.",
      "nodes": [
        "Sous-jacent",
        "Contrat",
        "Effet de levier",
        "Perte possible"
      ]
    },
    {
      "kind": "branch",
      "title": "Matière première",
      "explain": "Le prix peut venir du physique ou d’un contrat. Les deux ne se détiennent pas pareil.",
      "question": "Détention physique ou contrat ?",
      "yes": "Lire stockage, livraison ou règlement",
      "no": "Ne pas confondre les deux risques"
    },
    {
      "kind": "split",
      "title": "Or",
      "explain": "L’or physique et un produit financier sur l’or n’ont pas le même risque.",
      "leftTitle": "Physique",
      "left": [
        "Détention",
        "Conservation"
      ],
      "rightTitle": "Produit financier",
      "right": [
        "Contrepartie",
        "Frais",
        "Pas le même droit"
      ]
    },
    {
      "kind": "branch",
      "title": "Cryptoactif",
      "explain": "La volatilité et la conservation font partie du mécanisme.",
      "question": "La clé ou la plateforme est-elle maîtrisée ?",
      "yes": "Le risque de perte reste entier",
      "no": "La perte d’accès peut être une perte totale"
    },
    {
      "kind": "stack",
      "title": "Risques",
      "explain": "Un rendement commenté sans risque est incomplet.",
      "layers": [
        "Marché",
        "Crédit",
        "Liquidité",
        "Opérationnel",
        "Contrepartie"
      ]
    },
    {
      "kind": "branch",
      "title": "ESG",
      "explain": "Un critère durable ne garantit pas la performance.",
      "question": "Le label est-il lu avec sa méthode ?",
      "yes": "Le critère peut être décrit",
      "no": "Le label ne promet pas un gain"
    },
    {
      "kind": "flow",
      "title": "Comparer",
      "explain": "On compare risque, liquidité, frais et horizon, pas un slogan.",
      "nodes": [
        "Objectif",
        "Risque",
        "Liquidité",
        "Frais",
        "Horizon"
      ]
    }
  ],
  "pat-m07": [
    {
      "kind": "flow",
      "title": "Lire un marché immobilier",
      "explain": "Le prix demandé n’est pas une valeur de travail.",
      "nodes": [
        "Bien",
        "Comparables vendus",
        "État",
        "Prix",
        "Délai"
      ]
    },
    {
      "kind": "branch",
      "title": "Résidence principale",
      "explain": "L’usage et la fiscalité de revente ne sont pas ceux d’un locatif.",
      "question": "Le logement est-il la résidence principale ?",
      "yes": "Lire les conditions d’exonération",
      "no": "Ne pas appliquer le régime de la résidence principale"
    },
    {
      "kind": "flow",
      "title": "Location nue",
      "explain": "Le loyer n’est pas un revenu disponible.",
      "nodes": [
        "Bail nu",
        "Loyer",
        "Charges",
        "Vacance",
        "Crédit",
        "Reste"
      ]
    },
    {
      "kind": "split",
      "title": "Meublé",
      "explain": "Le mobilier réel qualifie le bail. La catégorie fiscale suit.",
      "leftTitle": "Longue durée",
      "left": [
        "Résidence du locataire",
        "Bail meublé"
      ],
      "rightTitle": "Courte durée",
      "right": [
        "Clientèle de passage",
        "Gestion plus intense"
      ]
    },
    {
      "kind": "branch",
      "title": "LMNP ou LMP",
      "explain": "Les seuils se lisent dans le texte. Ce cours ne les recopie pas.",
      "question": "Les conditions du texte en vigueur sont-elles lues ?",
      "yes": "Qualifier le régime",
      "no": "Ne pas conclure"
    },
    {
      "kind": "flow",
      "title": "Revenus fonciers",
      "explain": "Le revenu foncier n’est pas le cash-flow.",
      "nodes": [
        "Loyers",
        "Régime",
        "Revenu imposable",
        "Barème du foyer"
      ]
    },
    {
      "kind": "split",
      "title": "Micro ou réel",
      "explain": "Le micro applique un forfait. Le réel déduit des charges justifiées.",
      "leftTitle": "Micro",
      "left": [
        "Plafond à lire",
        "Abattement forfaitaire"
      ],
      "rightTitle": "Réel",
      "right": [
        "Charges justifiées",
        "Suivi plus précis"
      ]
    },
    {
      "kind": "branch",
      "title": "Charge déductible",
      "explain": "Toute sortie d’argent n’est pas déductible.",
      "question": "Le régime et la nature de la dépense l’admettent-ils ?",
      "yes": "Justifier et déduire selon le texte",
      "no": "La dépense reste à la charge du propriétaire"
    },
    {
      "kind": "branch",
      "title": "Déficit foncier",
      "explain": "Un déficit n’est pas une économie d’impôt égale à son montant.",
      "question": "Le régime réel fait-il apparaître un déficit ?",
      "yes": "Lire imputation et plafond dans le texte",
      "no": "Au micro, les charges réelles ne créent pas ce déficit"
    },
    {
      "kind": "split",
      "title": "Amortissement",
      "explain": "Amortir n’est pas payer. Le terrain ne s’amortit pas comme la construction.",
      "leftTitle": "Charge calculée",
      "left": [
        "Pas de sortie de cash",
        "Durée d’usage"
      ],
      "rightTitle": "Dépense payée",
      "right": [
        "Cash sorti",
        "Autre traitement possible"
      ]
    },
    {
      "kind": "flow",
      "title": "SCI",
      "explain": "La société a son patrimoine. L’associé a des parts.",
      "nodes": [
        "Associés",
        "Parts",
        "Immeuble social",
        "Dettes sociales",
        "Décisions"
      ]
    },
    {
      "kind": "split",
      "title": "SCI à l’IR ou à l’IS",
      "explain": "Le régime change le moment et le mode d’imposition.",
      "leftTitle": "IR",
      "left": [
        "Résultat chez les associés",
        "Règles de la catégorie"
      ],
      "rightTitle": "IS",
      "right": [
        "Impôt de la société",
        "Distribution ensuite"
      ]
    },
    {
      "kind": "flow",
      "title": "SCPI",
      "explain": "L’associé détient des parts, pas l’immeuble.",
      "nodes": [
        "Souscription",
        "Parts",
        "Loyers mutualisés",
        "Frais",
        "Valeur de part"
      ]
    },
    {
      "kind": "split",
      "title": "OPCI",
      "explain": "La liquidité et la poche financière distinguent souvent l’OPCI de la SCPI.",
      "leftTitle": "Immobilier",
      "left": [
        "Actifs immobiliers"
      ],
      "rightTitle": "Financier",
      "right": [
        "Poche liquide",
        "Risque de marché"
      ]
    },
    {
      "kind": "branch",
      "title": "Immobilier coté",
      "explain": "Une société cotée a un cours. Ce cours n’est pas la valeur d’expertise.",
      "question": "Le titre est-il coté ?",
      "yes": "Le prix bouge en séance",
      "no": "La sortie dépend du marché des parts"
    },
    {
      "kind": "flow",
      "title": "Crédit immobilier",
      "explain": "La mensualité rembourse capital et intérêts selon le tableau.",
      "nodes": [
        "Prix",
        "Apport",
        "Prêt",
        "Mensualité",
        "Coût total"
      ]
    },
    {
      "kind": "stack",
      "title": "Tableau d’amortissement",
      "explain": "Au début, la part d’intérêts est souvent plus forte.",
      "layers": [
        "Capital restant dû",
        "Intérêts de la période",
        "Capital remboursé",
        "Nouveau capital restant dû"
      ]
    },
    {
      "kind": "branch",
      "title": "Assurance emprunteur",
      "explain": "Elle couvre des risques définis. Elle ne rembourse pas toute mensualité par défaut.",
      "question": "Le risque réalisé est-il couvert ?",
      "yes": "Lire franchise, exclusions et quotité",
      "no": "La mensualité reste due par l’emprunteur"
    },
    {
      "kind": "split",
      "title": "Rendement brut et net",
      "explain": "Le brut ignore des charges que le net doit nommer.",
      "leftTitle": "Brut",
      "left": [
        "Loyer",
        "Prix"
      ],
      "rightTitle": "Net",
      "right": [
        "Charges retenues",
        "Vacance",
        "Frais"
      ]
    },
    {
      "kind": "flow",
      "title": "Cash-flow",
      "explain": "Un rendement positif peut coexister avec un cash-flow négatif.",
      "nodes": [
        "Loyers encaissés",
        "Charges",
        "Mensualité",
        "Impôt",
        "Cash-flow"
      ]
    },
    {
      "kind": "branch",
      "title": "Levier immobilier",
      "explain": "Si le bien baisse, la dette reste.",
      "question": "La vente couvre-t-elle la dette et les frais ?",
      "yes": "Le reste revient à l’apporteur",
      "no": "L’apporteur peut encore devoir de l’argent"
    },
    {
      "kind": "flow",
      "title": "Travaux",
      "explain": "Un devis n’est pas une facture. Le chantier peut couper le loyer.",
      "nodes": [
        "Devis",
        "Autorisations",
        "Chantier",
        "Facture",
        "Location possible"
      ]
    },
    {
      "kind": "stack",
      "title": "Risques immobiliers",
      "explain": "Vacance, impayé, travaux et liquidité se lisent ensemble.",
      "layers": [
        "Vacance",
        "Impayé",
        "Travaux",
        "Taux et crédit",
        "Revente"
      ]
    },
    {
      "kind": "branch",
      "title": "Revente",
      "explain": "Le régime dépend d’abord de la qualification du bien.",
      "question": "Résidence principale ?",
      "yes": "Vérifier l’exonération",
      "no": "Lire plus-value et durée dans le texte"
    },
    {
      "kind": "flow",
      "title": "Étude complète",
      "explain": "On ne conclut pas sur le seul rendement brut.",
      "nodes": [
        "Qualifier",
        "Prix",
        "Financement",
        "Loyers et charges",
        "Impôt",
        "Risques",
        "Sortie"
      ]
    }
  ],
  "pat-m08": [
    {
      "kind": "flow",
      "title": "Ouvrir une succession",
      "explain": "Le notaire liquide. Le cours ne partage pas un dossier réel.",
      "nodes": [
        "Décès",
        "Héritiers",
        "Biens et dettes",
        "Libéralités",
        "Liquidation"
      ]
    },
    {
      "kind": "stack",
      "title": "Ordre des héritiers",
      "explain": "Chaque ordre exclut en principe les suivants. Le conjoint a une place propre.",
      "layers": [
        "Enfants et descendants",
        "Parents, frères et sœurs",
        "Ascendants",
        "Collatéraux"
      ]
    },
    {
      "kind": "split",
      "title": "Réserve et liberté",
      "explain": "La réserve limite ce que l’on peut donner ou léguer.",
      "leftTitle": "Réserve",
      "left": [
        "Part protégée",
        "Héritiers réservataires"
      ],
      "rightTitle": "Quotité disponible",
      "right": [
        "Part dont on peut disposer"
      ]
    },
    {
      "kind": "flow",
      "title": "Quotité disponible",
      "explain": "Elle est le complément de la réserve, sur la même masse.",
      "nodes": [
        "Masse de calcul",
        "Réserve",
        "Quotité disponible",
        "Libéralités"
      ]
    },
    {
      "kind": "flow",
      "title": "Droits de succession",
      "explain": "Le calcul se fait personne par personne.",
      "nodes": [
        "Part reçue",
        "Abattement",
        "Base",
        "Barème selon le lien"
      ]
    },
    {
      "kind": "bars",
      "title": "Barème en ligne directe après abattement",
      "explain": "Les tranches s’appliquent par paliers. On ne multiplie pas toute la base par 20 %.",
      "bars": [
        {
          "label": "5 % jusqu’à 8 072 €",
          "pct": 12
        },
        {
          "label": "10 % puis 15 %",
          "pct": 28
        },
        {
          "label": "20 % jusqu’à 552 324 €",
          "pct": 62
        },
        {
          "label": "30 %, 40 %, puis 45 %",
          "pct": 100
        }
      ]
    },
    {
      "kind": "branch",
      "title": "Donation",
      "explain": "Une donation peut utiliser l’abattement et être rappelée.",
      "question": "La donation date-t-elle de moins de 15 ans ?",
      "yes": "Le rappel fiscal peut la reprendre",
      "no": "Une donation de plus de 15 ans, déclarée, est exclue du rappel"
    },
    {
      "kind": "split",
      "title": "Donation simple ou donation-partage",
      "explain": "La donation-partage répartit. Elle n’efface pas la réserve.",
      "leftTitle": "Donation simple",
      "left": [
        "Un bien",
        "Un donataire"
      ],
      "rightTitle": "Donation-partage",
      "right": [
        "Répartition",
        "Héritiers présomptifs",
        "Acte notarié"
      ]
    },
    {
      "kind": "flow",
      "title": "Transmettre en démembrement",
      "explain": "Donner la nue-propriété ne donne pas la jouissance.",
      "nodes": [
        "Pleine propriété",
        "Donation de nue-propriété",
        "Usufruit conservé",
        "Réunion au décès"
      ]
    },
    {
      "kind": "branch",
      "title": "Assurance-vie au décès",
      "explain": "L’âge au versement des primes change l’abattement.",
      "question": "Primes versées jusqu’à 70 ans ?",
      "yes": "Abattement de 152 500 € par bénéficiaire, puis les taux vérifiés",
      "no": "Abattement global de 30 500 €, puis droits de succession"
    },
    {
      "kind": "branch",
      "title": "Clause bénéficiaire",
      "explain": "Une clause imprécise ne désigne pas clairement.",
      "question": "La clause est-elle à jour ?",
      "yes": "L’assureur verse selon la clause",
      "no": "Relire après mariage, divorce, naissance ou décès"
    },
    {
      "kind": "split",
      "title": "Testament",
      "explain": "Le testament ne supprime pas en principe la réserve.",
      "leftTitle": "Ce qu’il peut faire",
      "left": [
        "Léguer la quotité disponible",
        "Organiser des charges"
      ],
      "rightTitle": "Ce qu’il ne peut pas",
      "right": [
        "Supprimer la réserve",
        "Remplacer le notaire"
      ]
    },
    {
      "kind": "flow",
      "title": "Transmettre une entreprise",
      "explain": "Valeur, pouvoir et liquidité ne vont pas ensemble.",
      "nodes": [
        "Titres ou fonds",
        "Valeur",
        "Pouvoir",
        "Droits à payer",
        "Liquidité"
      ]
    },
    {
      "kind": "branch",
      "title": "Pacte Dutreil",
      "explain": "L’exonération est partielle et conditionnelle. Les pourcentages se lisent dans le texte.",
      "question": "Activité, engagements et texte sont-ils vérifiés ?",
      "yes": "Étudier l’éligibilité sans promettre",
      "no": "Ne pas annoncer l’exonération"
    },
    {
      "kind": "flow",
      "title": "Stratégie successorale",
      "explain": "On commence par les personnes, pas par un produit.",
      "nodes": [
        "Famille",
        "Réserve",
        "Donations",
        "Assurance-vie",
        "Liquidité des droits",
        "Notaire"
      ]
    }
  ],
  "pat-m09": [
    {
      "kind": "flow",
      "title": "Cycle",
      "explain": "Le cycle se lit après coup. Il ne date pas le prochain retournement.",
      "nodes": [
        "Indicateurs",
        "Phase observée",
        "Retard de publication",
        "Incertitude"
      ]
    },
    {
      "kind": "branch",
      "title": "Récession",
      "explain": "Un trimestre faible ne suffit pas toujours à coller l’étiquette.",
      "question": "Le recul est-il confirmé par la définition retenue ?",
      "yes": "Décrire la phase avec la source",
      "no": "Ne pas annoncer une récession"
    },
    {
      "kind": "split",
      "title": "Inflation et stagflation",
      "explain": "La stagflation combine prix élevés et activité faible.",
      "leftTitle": "Inflation",
      "left": [
        "Hausse générale et durable des prix"
      ],
      "rightTitle": "Stagflation",
      "right": [
        "Inflation élevée",
        "Activité faible"
      ]
    },
    {
      "kind": "flow",
      "title": "Politique monétaire",
      "explain": "La banque centrale agit sur les conditions de financement, pas sur un prix d’actif précis.",
      "nodes": [
        "Mandat",
        "Taux directeurs",
        "Crédit",
        "Activité",
        "Prix"
      ]
    },
    {
      "kind": "split",
      "title": "Budget et monnaie",
      "explain": "L’impôt et la dépense ne sont pas les taux directeurs.",
      "leftTitle": "Budget",
      "left": [
        "Recettes",
        "Dépenses",
        "Dette"
      ],
      "rightTitle": "Monnaie",
      "right": [
        "Banque centrale",
        "Taux",
        "Liquidité"
      ]
    },
    {
      "kind": "stack",
      "title": "Banques centrales",
      "explain": "La banque centrale n’est pas la banque du particulier.",
      "layers": [
        "Banque centrale",
        "Banques commerciales",
        "Crédit aux ménages",
        "Pas de prêt immobilier direct"
      ]
    },
    {
      "kind": "flow",
      "title": "Taux réel",
      "explain": "Le taux nominal se lit avec l’inflation.",
      "nodes": [
        "Taux nominal",
        "Inflation",
        "Taux réel approximatif"
      ]
    },
    {
      "kind": "branch",
      "title": "Courbe des taux",
      "explain": "La pente décrit des taux à différentes échéances. Elle ne prédit pas seule.",
      "question": "Les taux longs dépassent-ils les taux courts ?",
      "yes": "La courbe est ascendante",
      "no": "Une courbe plate ou inversée se décrit, sans conclusion automatique"
    },
    {
      "kind": "flow",
      "title": "Liquidité",
      "explain": "La liquidité mondiale influence le crédit et les prix d’actifs, sans les fixer.",
      "nodes": [
        "Banques centrales",
        "Crédit",
        "Marchés",
        "Prix d’actifs"
      ]
    },
    {
      "kind": "branch",
      "title": "Corrélation",
      "explain": "Deux actifs qui ont monté ensemble peuvent diverger.",
      "question": "La corrélation passée est-elle stable ?",
      "yes": "Elle décrit une période",
      "no": "Elle ne garantit pas la période suivante"
    },
    {
      "kind": "flow",
      "title": "Diversification",
      "explain": "Diversifier réduit certains risques. Cela ne supprime pas la baisse de marché.",
      "nodes": [
        "Plusieurs actifs",
        "Risques différents",
        "Poids",
        "Risque restant"
      ]
    },
    {
      "kind": "split",
      "title": "Frontière efficiente",
      "explain": "Le schéma pédagogique oppose rendement attendu et risque. Ce n’est pas une promesse.",
      "leftTitle": "Risque",
      "left": [
        "Variation possible"
      ],
      "rightTitle": "Rendement attendu",
      "right": [
        "Hypothèse",
        "Pas un acquis"
      ]
    },
    {
      "kind": "split",
      "title": "Stratégique et tactique",
      "explain": "L’allocation stratégique est la structure. Le tactique est un écart temporaire.",
      "leftTitle": "Stratégique",
      "left": [
        "Horizon long",
        "Poids cibles"
      ],
      "rightTitle": "Tactique",
      "right": [
        "Écart temporaire",
        "Retour aux cibles"
      ]
    },
    {
      "kind": "flow",
      "title": "Rééquilibrer",
      "explain": "Les poids dérivent quand les marchés bougent.",
      "nodes": [
        "Poids cibles",
        "Dérive",
        "Écart",
        "Retour aux cibles"
      ]
    },
    {
      "kind": "stack",
      "title": "Stress test",
      "explain": "On montre la baisse, pas seulement le scénario favorable.",
      "layers": [
        "Allocation",
        "Choc de marché",
        "Besoin de liquidité",
        "Perte possible",
        "Conclusion conditionnelle"
      ]
    }
  ],
  "pat-m10": [
    {
      "kind": "flow",
      "title": "Préparer le rendez-vous",
      "explain": "La préparation fixe la mission avant le produit.",
      "nodes": [
        "Motif",
        "Pièces",
        "Questions",
        "Limites"
      ]
    },
    {
      "kind": "flow",
      "title": "Découverte",
      "explain": "On comprend la demande avant les chiffres.",
      "nodes": [
        "Motif",
        "Objectifs",
        "Craintes",
        "Qui décide",
        "Cadre"
      ]
    },
    {
      "kind": "split",
      "title": "Collecter",
      "explain": "Une déclaration n’est pas une pièce.",
      "leftTitle": "Déclaré",
      "left": [
        "Dit par le client",
        "À vérifier"
      ],
      "rightTitle": "Prouvé",
      "right": [
        "Pièce",
        "Date",
        "Source"
      ]
    },
    {
      "kind": "stack",
      "title": "Situation familiale",
      "explain": "Le régime et les personnes à charge changent le bilan.",
      "layers": [
        "Personnes",
        "Régime",
        "Enfants",
        "Personnes à protéger"
      ]
    },
    {
      "kind": "branch",
      "title": "Statut professionnel",
      "explain": "Le statut change revenus, protection et retraite.",
      "question": "Le statut est-il établi ?",
      "yes": "Lire revenus et protections de ce statut",
      "no": "Ne pas supposer un salaire stable"
    },
    {
      "kind": "flow",
      "title": "Situation fiscale",
      "explain": "L’avis d’impôt date le foyer. On ne reconstitue pas une déclaration de mémoire.",
      "nodes": [
        "Foyer",
        "Revenus",
        "Avis",
        "Points à relire"
      ]
    },
    {
      "kind": "split",
      "title": "Immobilier du bilan",
      "explain": "Usage, dette et valeur ne sont pas la même information.",
      "leftTitle": "Bien",
      "left": [
        "Usage",
        "Valeur de travail",
        "Titre"
      ],
      "rightTitle": "Dette liée",
      "right": [
        "Capital restant dû",
        "Mensualité"
      ]
    },
    {
      "kind": "flow",
      "title": "Situation financière",
      "explain": "On rapproche stocks, flux et dettes.",
      "nodes": [
        "Épargne",
        "Placements",
        "Dettes",
        "Flux du mois"
      ]
    },
    {
      "kind": "branch",
      "title": "Capacité à supporter une perte",
      "explain": "La tolérance déclarée ne suffit pas si une échéance proche existe.",
      "question": "Une perte mettrait-elle une échéance en danger ?",
      "yes": "La capacité est limitée",
      "no": "La capacité se lit avec l’horizon et la réserve"
    },
    {
      "kind": "split",
      "title": "Tolérance et capacité",
      "explain": "Aimer le risque et pouvoir perdre ne sont pas la même chose.",
      "leftTitle": "Tolérance",
      "left": [
        "Ce que la personne dit accepter"
      ],
      "rightTitle": "Capacité",
      "right": [
        "Ce que la situation permet"
      ]
    },
    {
      "kind": "branch",
      "title": "Horizon",
      "explain": "Un besoin proche raccourcit l’horizon d’une somme.",
      "question": "La somme a-t-elle une date proche ?",
      "yes": "La liquidité passe avant le placement long",
      "no": "L’horizon peut être plus long, sous réserve des risques"
    },
    {
      "kind": "branch",
      "title": "Durabilité",
      "explain": "Une préférence se recueille. Elle ne se suppose pas.",
      "question": "La préférence est-elle exprimée ?",
      "yes": "La noter et l’expliquer",
      "no": "Ne pas inventer un profil durable"
    },
    {
      "kind": "flow",
      "title": "Diagnostic",
      "explain": "Le diagnostic dit les manques avant les solutions.",
      "nodes": [
        "Faits",
        "Écarts",
        "Risques",
        "Priorités",
        "Manques"
      ]
    },
    {
      "kind": "stack",
      "title": "Préconisation",
      "explain": "Une recommandation sans faits datés n’est pas un conseil.",
      "layers": [
        "Diagnostic",
        "Options",
        "Limites",
        "Écrit",
        "Décision du client"
      ]
    },
    {
      "kind": "flow",
      "title": "Restitution et suivi",
      "explain": "Le bilan se périme quand la vie change.",
      "nodes": [
        "Restituer",
        "Vérifier la compréhension",
        "Décision",
        "Suivi",
        "Mise à jour"
      ]
    }
  ],
  "pat-m11": [
    {
      "kind": "split",
      "title": "AMF",
      "explain": "L’AMF régule les marchés. Elle n’est pas l’organisme qui fait passer l’examen.",
      "leftTitle": "AMF",
      "left": [
        "Marchés",
        "CIF",
        "Doctrine",
        "Contrôle"
      ],
      "rightTitle": "Organisme certifié",
      "right": [
        "Fait passer l’examen",
        "Distinct de l’AMF"
      ]
    },
    {
      "kind": "split",
      "title": "ACPR",
      "explain": "Banques et assurances ne sont pas le seul champ de l’AMF.",
      "leftTitle": "ACPR",
      "left": [
        "Banques",
        "Assurances",
        "Stabilité"
      ],
      "rightTitle": "AMF",
      "right": [
        "Marchés",
        "Information des investisseurs"
      ]
    },
    {
      "kind": "flow",
      "title": "ORIAS",
      "explain": "Le registre se consulte. Une inscription n’est pas une garantie de conseil.",
      "nodes": [
        "Nom",
        "Catégorie",
        "Immatriculation",
        "Questions de périmètre"
      ]
    },
    {
      "kind": "stack",
      "title": "Statut CIF",
      "explain": "Le CIF conseille. Il ne tient pas le compte.",
      "layers": [
        "Compétence",
        "Assurance",
        "Association",
        "ORIAS",
        "Conseil écrit"
      ]
    },
    {
      "kind": "branch",
      "title": "IAS",
      "explain": "Parler d’assurance-vie peut exiger l’intermédiation en assurance.",
      "question": "L’acte relève-t-il de l’assurance ?",
      "yes": "Vérifier l’habilitation IAS",
      "no": "Le statut CIF ne suffit pas à lui seul"
    },
    {
      "kind": "branch",
      "title": "IOBSP",
      "explain": "Présenter un crédit n’est pas du conseil en investissement.",
      "question": "L’acte est-il une opération de banque ?",
      "yes": "Vérifier l’habilitation IOBSP",
      "no": "Ne pas déduire le crédit du titre patrimonial"
    },
    {
      "kind": "flow",
      "title": "Immobilier réglementé",
      "explain": "La carte professionnelle et le mandat se lisent. Ce cours oriente seulement.",
      "nodes": [
        "Acte immobilier",
        "Habilitation",
        "Mandat",
        "Renvoi"
      ]
    },
    {
      "kind": "stack",
      "title": "MIF II",
      "explain": "La protection dépend de la catégorie du client et du service.",
      "layers": [
        "Catégorie du client",
        "Service",
        "Information",
        "Adéquation ou caractère approprié"
      ]
    },
    {
      "kind": "flow",
      "title": "KYC",
      "explain": "Connaître le client précède le produit.",
      "nodes": [
        "Identité",
        "Situation",
        "Connaissance",
        "Objectif",
        "Mise à jour"
      ]
    },
    {
      "kind": "branch",
      "title": "Soupçon",
      "explain": "Un soupçon se traite. Il ne se raconte pas au client.",
      "question": "L’opération est-elle suspecte ?",
      "yes": "Suivre la procédure de déclaration",
      "no": "Ne pas divulguer l’analyse"
    },
    {
      "kind": "flow",
      "title": "Données",
      "explain": "Une donnée patrimoniale se collecte pour une finalité.",
      "nodes": [
        "Finalité",
        "Collecte",
        "Accès",
        "Durée",
        "Sécurité"
      ]
    },
    {
      "kind": "flow",
      "title": "Conflit",
      "explain": "Le conflit se traite avant la recommandation.",
      "nodes": [
        "Repérer",
        "Dire",
        "Organiser",
        "Tracer"
      ]
    },
    {
      "kind": "stack",
      "title": "Information du client",
      "explain": "Le client doit pouvoir comprendre le coût et le risque.",
      "layers": [
        "Statut",
        "Coûts",
        "Risques",
        "Réclamations"
      ]
    },
    {
      "kind": "flow",
      "title": "Trace du conseil",
      "explain": "Ce qui n’est pas écrit se discute mal ensuite.",
      "nodes": [
        "Faits",
        "Recommandation",
        "Limites",
        "Remise",
        "Conservation"
      ]
    },
    {
      "kind": "stack",
      "title": "Ouvrir un cabinet",
      "explain": "Le projet réglementaire précède l’enseigne.",
      "layers": [
        "Activités",
        "Habilitations",
        "Assurance",
        "Registre",
        "Organisation"
      ]
    }
  ],
  "pat-m12": [
    {
      "kind": "flow",
      "title": "Stratégie globale",
      "explain": "On ordonne avant de choisir un produit.",
      "nodes": [
        "Personnes",
        "Bilan",
        "Risques",
        "Priorités",
        "Solutions",
        "Suivi"
      ]
    },
    {
      "kind": "stack",
      "title": "Jeune actif",
      "explain": "Les priorités sont souvent la précaution, la dette et la protection.",
      "layers": [
        "Flux instables",
        "Précaution",
        "Dettes",
        "Protection",
        "Épargne naissante"
      ]
    },
    {
      "kind": "flow",
      "title": "Famille",
      "explain": "Le régime et les enfants changent le logement et la transmission.",
      "nodes": [
        "Couple",
        "Enfants",
        "Logement",
        "Protection",
        "Transmission"
      ]
    },
    {
      "kind": "split",
      "title": "Profession libérale",
      "explain": "Le statut change retraite et protection.",
      "leftTitle": "Professionnel",
      "left": [
        "Revenus",
        "Charges",
        "Retraite du statut"
      ],
      "rightTitle": "Privé",
      "right": [
        "Famille",
        "Prévoyance",
        "Épargne"
      ]
    },
    {
      "kind": "flow",
      "title": "Chef d’entreprise",
      "explain": "L’entreprise et le patrimoine privé se lisent séparément puis ensemble.",
      "nodes": [
        "Entreprise",
        "Rémunération",
        "Caution",
        "Patrimoine privé",
        "Transmission"
      ]
    },
    {
      "kind": "flow",
      "title": "Préparer la retraite",
      "explain": "Les droits obligatoires se lisent avant l’épargne facultative.",
      "nodes": [
        "Relevé",
        "Âge",
        "Besoin",
        "Droits",
        "Épargne éventuelle"
      ]
    },
    {
      "kind": "stack",
      "title": "Retraité",
      "explain": "Le flux baisse souvent. La liquidité et la transmission montent.",
      "layers": [
        "Pension",
        "Dépenses",
        "Santé",
        "Logement",
        "Transmission"
      ]
    },
    {
      "kind": "flow",
      "title": "Transmission entre générations",
      "explain": "On sépare droit civil et droits fiscaux.",
      "nodes": [
        "Personnes",
        "Biens",
        "Réserve",
        "Libéralités",
        "Droits",
        "Liquidité"
      ]
    },
    {
      "kind": "stack",
      "title": "Dossier complet",
      "explain": "Un dossier sans pièces reste un brouillon.",
      "layers": [
        "Faits",
        "Diagnostic",
        "Options",
        "Limites",
        "Suivi"
      ]
    },
    {
      "kind": "flow",
      "title": "Soutenance",
      "explain": "On défend une méthode, pas un produit.",
      "nodes": [
        "Question",
        "Faits",
        "Règle",
        "Calcul",
        "Limite",
        "Conclusion"
      ]
    }
  ],
  "pat-m13": [
    {
      "kind": "split",
      "title": "Carte des autorités",
      "explain": "Tout ne relève pas de l’AMF.",
      "leftTitle": "AMF",
      "left": [
        "Marchés",
        "CIF",
        "Sociétés de gestion dans son champ"
      ],
      "rightTitle": "ACPR",
      "right": [
        "Banques",
        "Assurances"
      ]
    },
    {
      "kind": "flow",
      "title": "Déontologie",
      "explain": "L’intérêt du client passe avant le produit.",
      "nodes": [
        "Intérêt du client",
        "Information claire",
        "Conflit traité",
        "Comportement loyal"
      ]
    },
    {
      "kind": "branch",
      "title": "Sécurité financière",
      "explain": "Un soupçon suit une procédure. Il ne se divulgue pas.",
      "question": "L’opération est-elle suspecte ?",
      "yes": "Déclarer selon la procédure",
      "no": "Ne pas alerter la personne visée"
    },
    {
      "kind": "flow",
      "title": "Abus de marché",
      "explain": "Une information privilégiée ne se transmet pas.",
      "nodes": [
        "Information précise",
        "Non publique",
        "Abstention",
        "Pas de transmission"
      ]
    },
    {
      "kind": "stack",
      "title": "Commercialiser",
      "explain": "Le marché cible précède la vente.",
      "layers": [
        "Producteur",
        "Marché cible",
        "Distributeur",
        "Document d’information",
        "Client"
      ]
    },
    {
      "kind": "branch",
      "title": "Adéquation",
      "explain": "Le produit seul ne dit pas s’il convient.",
      "question": "La situation, l’expérience et l’objectif sont-ils connus ?",
      "yes": "Juger l’adéquation",
      "no": "Ne pas recommander"
    },
    {
      "kind": "stack",
      "title": "Instruments et risques",
      "explain": "Chaque famille a un risque principal.",
      "layers": [
        "Actions : perte en capital",
        "Obligations : taux et crédit",
        "OPC : risque des actifs",
        "Dérivés : levier",
        "Crypto : volatilité et conservation"
      ]
    },
    {
      "kind": "split",
      "title": "Gestion collective et mandat",
      "explain": "Le porteur de fonds et le client sous mandat n’ont pas la même relation.",
      "leftTitle": "Fonds",
      "left": [
        "Parts",
        "Prospectus",
        "Dépositaire"
      ],
      "rightTitle": "Mandat",
      "right": [
        "Portefeuille du client",
        "Convention de gestion"
      ]
    },
    {
      "kind": "flow",
      "title": "Un ordre de marché",
      "explain": "L’ordre traverse des étapes. L’exécution n’est pas le conseil.",
      "nodes": [
        "Ordre",
        "Prestataire",
        "Lieu d’exécution",
        "Post-marché"
      ]
    },
    {
      "kind": "flow",
      "title": "Post-marché",
      "explain": "Après l’exécution, le règlement-livraison dénoue l’opération.",
      "nodes": [
        "Exécution",
        "Compensation",
        "Règlement",
        "Livraison",
        "Conservation"
      ]
    },
    {
      "kind": "split",
      "title": "Émission et opération sur titre",
      "explain": "Émettre n’est pas revendre en bourse.",
      "leftTitle": "Émission",
      "left": [
        "Titres nouveaux",
        "Information de l’émetteur"
      ],
      "rightTitle": "Opération sur titre",
      "right": [
        "Dividende",
        "Division",
        "Autre événement"
      ]
    },
    {
      "kind": "flow",
      "title": "Lire des comptes",
      "explain": "Le chiffre d’affaires n’est pas le résultat, ni la trésorerie.",
      "nodes": [
        "Produits",
        "Charges",
        "Résultat",
        "Trésorerie",
        "Dettes"
      ]
    }
  ]
};
})(typeof window !== "undefined" ? window : globalThis);
