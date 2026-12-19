/**
 * Module 01 — Le métier de CGP. Cours publié (Phase 2, premier module).
 * Vérifié le 19 décembre 2026. Pas un conseil personnalisé.
 */
(function (global) {
  "use strict";

  var SOURCES = [
    { label: "AMF — Exercer une activité de CIF", url: "https://www.amf-france.org/fr/espace-professionnels/autres-profils/conseillers-en-investissements-financiers-cif" },
    { label: "AMF — Définition CIF", url: "https://www.amf-france.org/fr/cif-conseiller-en-investissements-financiers" },
    { label: "AMF — DOC-2013-07 compétence CIF", url: "https://www.amf-france.org/fr/reglementation/doctrine/doc-2013-07" },
    { label: "AMF — DOC-2010-09 examen", url: "https://www.amf-france.org/fr/reglementation/doctrine/doc-2010-09" },
    { label: "ORIAS — registre", url: "https://www.orias.fr/" },
    { label: "France Compétences — RNCP 39101", url: "https://www.francecompetences.fr/recherche/rncp/39101/" },
    { label: "ACPR", url: "https://acpr.banque-france.fr/" },
  ];

  function step(title, body) {
    return { title: title, body: body };
  }

  var LESSON = {
    id: "pat-m01",
    verifiedAt: "2026-12-19",
    objectives: [
      "Distinguer gestion de patrimoine, conseil en investissement et simple distribution de produits.",
      "Nommer les statuts qui encadrent le conseil : CIF, IAS, IOBSP, et le rôle de l’ORIAS.",
      "Expliquer le devoir de conseil et les limites de compétence.",
      "Identifier les principaux modèles de rémunération et les conflits d’intérêts associés.",
    ],
    steps: [
      step(
        "1. Introduction à la gestion de patrimoine",
        "A. La gestion de patrimoine consiste à regarder la situation d’une personne ou d’une famille dans son ensemble : famille, revenus, dettes, logement, épargne, protection, fiscalité et transmission. Ce n’est pas seulement « placer de l’argent ».\n\nB. Objectif : comprendre qu’un conseil patrimonial part du client, pas d’un produit.\n\nC. Définitions. Patrimoine : ensemble des biens et des droits, diminué des dettes. Conseil : recommandation adaptée à une situation donnée. Produit : instrument ou contrat (assurance-vie, crédit, parts de fonds).\n\nD. Mécanisme. Le conseiller collecte les faits, clarifie les objectifs, repère les risques, puis propose des options argumentées. La décision reste au client.\n\nE. Cadre. Dès qu’il y a conseil en investissement à titre habituel, le statut CIF (articles L. 541-1 et suivants du code monétaire et financier) peut s’appliquer. D’autres actes relèvent de l’assurance ou du crédit.\n\nF. Exemple fictif. Léa, 29 ans, a 8 000 € d’épargne et un crédit auto. Lui vendre un produit long sans réserve de précaution serait un conseil mal ordonné, même si le produit est régulier.\n\nG. Pas de formule ici : le premier calcul utile est le patrimoine net, traité au module 2, encore non publié.\n\nH. Schéma mental : faits → objectifs → risques → options → décision du client → suivi.\n\nI. Mise en situation. En rendez-vous, la première phrase utile n’est pas « j’ai un produit », c’est « qu’est-ce qui doit être protégé, et pour qui ? ».\n\nJ. Erreur fréquente. Confondre culture financière et habilitation à conseiller.\n\nK–L. Exercice. Liste trois sujets patrimoniaux de Léa hors placement. Correction : précaution, dette, protection (prévoyance), plus tard logement ou transmission.\n\nM. Question. Le patrimoine se limite-t-il aux comptes-titres ? Non.\n\nN. Synthèse. Le métier commence par la situation globale.\n\nO. Glossaire. CGP : conseiller en gestion de patrimoine, appellation d’usage, pas à elle seule un statut réglementé.\n\nP–Q. Sources AMF. Vérifié le 19/12/2026."
      ),
      step(
        "2. Histoire et évolution de la profession",
        "A. Le conseil patrimonial s’est professionnalisé avec la complexité fiscale, l’assurance-vie, l’immobilier locatif et la réglementation européenne des services d’investissement.\n\nB. Objectif : situer le métier sans mythe d’« indépendance totale ».\n\nC. Repères. Le statut de CIF encadre le conseil en investissement. L’ORIAS tient le registre unique des intermédiaires en assurance, banque et finance. L’AMF agrée les associations professionnelles de CIF et peut contrôler et sanctionner.\n\nD. Mécanisme. Plus les produits et les statuts se cumulent, plus le client a besoin de savoir qui le conseille, sur quel périmètre, et comment le professionnel est rémunéré.\n\nE. Cadre. La réussite à l’examen d’un organisme certifié par l’AMF est exigée, depuis le 1er janvier 2020, pour les personnes physiques CIF et pour certaines personnes qui exercent le conseil au sein d’une personne morale CIF (page AMF « Exercer une activité de CIF », consultée via la doctrine publique).\n\nF. Exemple. Un cabinet peut être immatriculé CIF et IAS. Le client doit pouvoir lire ces deux qualités sur le registre ORIAS.\n\nJ. Erreur. Croire que l’histoire du métier dispense des règles actuelles.\n\nK–L. Exercice. Pourquoi un registre public existe-t-il ? Correction : permettre au public de vérifier les habilitations déclarées.\n\nN. Synthèse. La profession est un métier de confiance sous contrôle.\n\nP–Q. AMF, ORIAS. Vérifié le 19/12/2026."
      ),
      step(
        "3. Le rôle d’un conseiller patrimonial",
        "A. Le conseiller aide à comprendre, hiérarchiser et suivre. Il ne se substitue pas au notaire, à l’avocat, à l’expert-comptable ou au médecin.\n\nB. Objectif : délimiter le rôle.\n\nC. Le CIF, selon l’AMF, peut recommander des instruments financiers et aussi des biens divers. Son conseil doit être fourni par écrit et tenir compte de la situation financière, de l’expérience et de l’objectif de placement de l’épargnant.\n\nD. Mécanisme. Recueillir, reformuler, alerter sur les manques, proposer, documenter, suivre.\n\nE. Cadre. Le conseil écrit et l’adéquation ne sont pas des formalités : ils protègent le client et tracent la recommandation.\n\nF. Exemple fictif. Un client demande « le meilleur placement ». Le conseiller doit d’abord demander l’horizon, la liquidité nécessaire et la perte supportable.\n\nI. En rendez-vous, annoncer ce que l’on peut faire et ce que l’on renvoie à un autre professionnel.\n\nJ. Erreur. Donner un avis successoral définitif sans compétence ni pièces.\n\nK–L. Exercice. Citer deux limites de compétence. Correction : droit sur mesure relevant d’un avocat ou d’un notaire ; diagnostic médical ; déclaration fiscale complexe selon les cas.\n\nN. Synthèse. Conseiller, ce n’est pas tout savoir : c’est savoir jusqu’où aller.\n\nP–Q. AMF. Vérifié le 19/12/2026."
      ),
      step(
        "4. Les métiers de la banque et de la finance",
        "A. Banque, assurance, société de gestion, entreprise d’investissement et CIF ne font pas le même métier, même s’ils parlent tous d’épargne.\n\nB. Objectif : ne pas mélanger les statuts.\n\nC. Une entreprise d’investissement est agréée et supervisée par l’ACPR et l’AMF. Le CIF n’est pas une entreprise d’investissement : son statut est plus restrictif. Selon le guide ACPR-AMF, le CIF peut fournir le conseil en investissement et, dans une limite précise, la réception-transmission d’ordres sur des parts ou actions d’OPC conseillées.\n\nD. Mécanisme. Le statut détermine les services autorisés, les fonds que l’on peut recevoir, et le superviseur.\n\nE. Cadre. Fournir un service d’investissement sans l’agrément ou le statut requis est passible de sanctions. Un cours ne remplace pas l’analyse juridique d’un projet d’exercice.\n\nF. Exemple. Détenir les titres du client ou recevoir ses fonds hors rémunération du conseil n’est pas le régime du CIF : l’AMF indique que le CIF ne doit pas recevoir de fonds sans rapport avec sa rémunération, ni d’instruments financiers de ses clients.\n\nJ. Erreur. Se présenter comme « banque privée » sans l’être.\n\nK–L. Exercice. Pourquoi vérifier l’ORIAS ? Correction : le registre indique les immatriculations et aide à contrôler qu’un interlocuteur est bien enregistré pour l’activité annoncée.\n\nN. Synthèse. Le titre commercial ne crée pas le statut.\n\nP–Q. AMF, ACPR. Vérifié le 19/12/2026."
      ),
      step(
        "5. Le conseiller indépendant",
        "A. « Indépendant » décrit souvent un mode d’exercice hors réseau salarié. Ce mot ne dit pas, à lui seul, si le conseil en investissement est indépendant au sens réglementaire.\n\nB. Objectif : séparer indépendance commerciale et qualification du conseil.\n\nC. L’AMF rappelle, dans le programme de l’examen, l’information du client sur la nature du conseil : conseil indépendant ou non indépendant, et les obligations liées.\n\nD. Mécanisme. Un cabinet peut choisir ses partenaires. S’il perçoit une rémunération d’un producteur, le client doit comprendre ce lien. Les règles détaillées de rémunération et d’avantages relèvent du module 11, non encore publié ; ici on retient le principe de transparence.\n\nE. Cadre. L’examen AMF range parmi les connaissances indispensables l’information sur la nature du conseil.\n\nF. Exemple fictif. Un conseiller dit « je suis indépendant » et ne présente qu’une seule compagnie. Le client est fondé à demander le périmètre réel et le mode de rémunération.\n\nJ. Erreur. Utiliser « indépendant » comme argument marketing sans l’expliquer.\n\nK–L. Exercice. Quelle question le client peut-il poser ? Correction : « Êtes-vous rémunéré par honoraires, par commissions, ou les deux, et sur quels produits ? »\n\nN. Synthèse. L’indépendance se vérifie, elle ne se proclame pas.\n\nP–Q. AMF DOC-2010-09, thème relations clients. Vérifié le 19/12/2026."
      ),
      step(
        "6. Les statuts et habilitations professionnelles",
        "A. Pour exercer, un CIF doit remplir des conditions d’âge, d’honorabilité et de compétence, souscrire une assurance de responsabilité civile professionnelle, adhérer à une seule association professionnelle agréée par l’AMF, et être immatriculé à l’ORIAS.\n\nB. Objectif : connaître la chaîne d’accès, sans la présenter comme acquise par ce cours.\n\nC. Compétence : diplôme, formation ou expérience dans les conditions de l’article 325-1 du règlement général de l’AMF et de l’instruction DOC-2013-07. L’examen certifié vérifie un niveau minimal de connaissances.\n\nD. Mécanisme. L’association vérifie notamment le programme d’activité avant l’immatriculation. L’ORIAS vérifie les conditions d’accès. L’immatriculation est renouvelée chaque année selon le guide AMF destiné au public.\n\nE. Cadre. L’assurance couvre les conséquences pécuniaires de la responsabilité civile professionnelle. Les niveaux minimaux sont fixés par l’article D. 541-9 du code monétaire et financier — le montant exact doit être lu dans le texte en vigueur, il n’est pas recopié ici.\n\nF. Exemple. Avant un rendez-vous, un client peut chercher le professionnel sur orias.fr et demander l’association dont il est membre.\n\nJ. Erreur. Croire que La Forge du Patrimoine remplace l’examen, l’association ou l’ORIAS.\n\nK–L. Exercice. Citer les quatre verrous d’accès cités par l’AMF. Correction : compétence, assurance, association unique agréée, immatriculation ORIAS. S’y ajoutent honorabilité et contribution annuelle de contrôle, dont le montant doit être vérifié à la source.\n\nN. Synthèse. Pas d’exercice légal du conseil CIF sans le parcours réglementaire.\n\nP–Q. AMF, ORIAS, DOC-2013-07. Vérifié le 19/12/2026."
      ),
      step(
        "7. Le devoir de conseil",
        "A. Le devoir de conseil oblige à s’informer, à adapter la recommandation et à expliquer.\n\nB. Objectif : transformer le devoir en gestes concrets.\n\nC. Adéquation : le service ou le produit doit correspondre à la situation, aux objectifs et, selon le service, aux connaissances et à l’expérience. Ce vocabulaire sera approfondi au module 11.\n\nD. Mécanisme. Si une information manque, on ne comble pas le vide par une hypothèse présentée comme un fait. On écrit ce qui manque.\n\nE. Cadre. Pour le CIF, l’AMF indique que le conseil tient compte de la situation financière, de l’expérience et de l’objectif, et qu’il est fourni par écrit.\n\nF. Exemple fictif chiffré. Un client a 20 000 € et devra payer 12 000 € de travaux dans six mois. Recommander d’immobiliser 20 000 € sur un support risqué ignore le besoin de liquidité. Ce n’est pas un conseil adapté, même si le support est connu.\n\nG. Ratio pédagogique, pas une règle légale : part disponible = épargne − besoin proche − précaution. Ici 20 000 − 12 000 = 8 000 € avant même de fixer la précaution.\n\nJ. Erreur. Faire signer un document que le client n’a pas compris.\n\nK–L. Exercice. Que faire si le client refuse de donner ses revenus ? Correction : expliquer pourquoi l’information est nécessaire ; ne pas inventer le profil ; limiter ou refuser le conseil si l’on ne peut pas l’adapter.\n\nN. Synthèse. Pas d’information fiable, pas de recommandation sérieuse.\n\nP–Q. AMF. Vérifié le 19/12/2026."
      ),
      step(
        "8. Les modèles de rémunération",
        "A. Un conseil peut être payé par le client, par une commission liée à un produit, ou par une combinaison. Le modèle change les incitations.\n\nB. Objectif : lire une rémunération comme une information de conseil, pas comme un détail commercial.\n\nC. Honoraires : payés par le client. Commission : liée à la souscription ou à l’encours, selon le contrat. Rétrocession : quote-part reversée, à expliquer lorsqu’elle existe.\n\nD. Mécanisme. Une commission n’est pas illégale par nature. Le risque est le conflit : recommander ce qui rémunère le mieux plutôt que ce qui correspond au client.\n\nE. Cadre. L’information sur les coûts et la rémunération du distributeur fait partie des connaissances de l’examen AMF (relations clients). Le détail des règles applicables sera traité quand le module 11 sera rédigé et vérifié.\n\nF. Exemple fictif. Deux contrats ont un risque comparable. L’un rémunère davantage le cabinet. Le dossier doit montrer pourquoi le contrat retenu sert le client, pas seulement le cabinet.\n\nJ. Erreur. Dire « le conseil est gratuit » lorsqu’une commission est prélevée dans le produit.\n\nK–L. Exercice. Pourquoi écrire le mode de rémunération ? Correction : le client peut apprécier le conflit d’intérêts et comparer.\n\nN. Synthèse. La rémunération fait partie du conseil.\n\nP–Q. AMF, programme examen, thème 6. Vérifié le 19/12/2026."
      ),
      step(
        "9. L’éthique professionnelle",
        "A. L’éthique commence avant la sanction : intérêt du client, honnêteté, compétence, confidentialité, refus des conflits non maîtrisés.\n\nB. Objectif : relier déontologie et gestes quotidiens.\n\nC. L’examen AMF classe en catégorie A, connaissances indispensables, les fondements de la déontologie : primauté de l’intérêt du client, informations claires, connaissance du client, comportement honnête, loyal et professionnel.\n\nD. Mécanisme. Un conflit se gère en l’identifiant, en le disant, et en organisant la décision pour que le client ne soit pas lésé. Le cacher aggrave le manquement.\n\nE. Cadre. Les associations contrôlent leurs membres ; l’AMF peut contrôler et sanctionner. Ce cours n’est pas le code de bonne conduite d’une association.\n\nF. Exemple. Recevoir un cadeau significatif d’un fournisseur avant de recommander son produit crée un conflit à traiter, pas à ignorer.\n\nJ. Erreur. Penser que l’éthique est subjective donc facultative.\n\nK–L. Exercice. Que faire d’une information confidentielle d’un client ? Correction : ne pas la réutiliser pour un autre dossier ni la divulguer hors cadre légal.\n\nN. Synthèse. La déontologie est une compétence d’examen et une pratique.\n\nP–Q. AMF DOC-2010-09, thème 2. Vérifié le 19/12/2026."
      ),
      step(
        "10. Les parcours de qualification professionnelle",
        "A. Il existe plusieurs portes : diplôme, formation professionnelle, expérience, puis exigences propres à chaque statut. Un titre RNCP peut attester des compétences ; il ne remplace pas, à lui seul, toutes les conditions d’exercice.\n\nB. Objectif : distinguer formation, certification et autorisation d’exercer.\n\nC. RNCP 39101, « Conseiller en gestion de patrimoine », niveau 6, certificateur JURISCAMPUS, fiche active jusqu’au 31/05/2029 sur France Compétences. RNCP 42859, niveau 7, est un autre titre, enregistré en 2026 selon les sources consultées le 19/12/2026. Torinvest ne délivre aucun de ces titres.\n\nD. Mécanisme. DOC-2013-07 prévoit, pour la compétence CIF, soit un diplôme adapté, soit une formation professionnelle d’au moins 150 heures abordant les thèmes prévus, soit une expérience de deux ans dans les conditions du texte. L’examen certifié est une exigence distincte pour les personnes concernées.\n\nE. Cadre. L’examen AMF se passe auprès d’un organisme certifié par l’AMF. Un examen blanc Torinvest, quand il existera, sera pédagogique et non officiel. Les modalités vérifiées sur DOC-2010-09 : 120 questions, 2 heures, 80 % en catégorie A et 80 % en catégorie C, sans compensation.\n\nF. Exemple. Suivre ce module ne permet pas d’écrire « certifié AMF » sur une carte de visite.\n\nJ. Erreur. Confondre attestation de formation et habilitation.\n\nK–L. Exercice. Que manque-t-il encore après un parcours pédagogique ? Correction : selon le projet, diplôme ou formation ou expérience exigés, examen auprès d’un organisme habilité, association, assurance, ORIAS.\n\nN. Synthèse. Apprendre n’est pas être autorisé.\n\nP–Q. France Compétences, AMF DOC-2013-07 et DOC-2010-09. Vérifié le 19/12/2026."
      ),
    ],
    practice: [
      {
        q: "Un professionnel dit être CIF. Où le public peut-il vérifier une immatriculation d’intermédiaire ?",
        options: ["Sur le registre ORIAS", "Uniquement sur un réseau social", "Nulle part, le statut est secret"],
        correct: 0,
        explain: "L’AMF renvoie au registre ORIAS pour vérifier l’immatriculation.",
      },
      {
        q: "Le conseil CIF, selon l’AMF, doit notamment :",
        options: ["Être fourni par écrit et tenir compte de la situation, de l’expérience et de l’objectif", "Être uniquement oral pour aller plus vite", "Ignorer l’objectif si le produit est connu"],
        correct: 0,
        explain: "Définition AMF du CIF : conseil écrit, adapté à la situation, l’expérience et l’objectif.",
      },
      {
        q: "La Forge du Patrimoine permet-elle d’exercer comme CIF ?",
        options: ["Oui, dès l’ouverture du module 1", "Non : c’est un parcours pédagogique, pas une habilitation", "Oui, si le quiz est réussi"],
        correct: 1,
        explain: "Formation, certification et autorisation d’exercer sont distinctes.",
      },
    ],
    quiz: [
      {
        q: "Depuis le 1er janvier 2020, l’AMF indique que les CIF personnes physiques doivent notamment :",
        a: ["Réussir l’examen d’un organisme certifié par l’AMF", "Obtenir seulement une carte de visite", "S’inscrire uniquement à un réseau social professionnel"],
        correct: 0,
        explain: "Page AMF sur l’exercice de l’activité de CIF.",
      },
      {
        q: "Combien d’associations professionnelles agréées un CIF doit-il rejoindre ?",
        a: ["Une seule", "Au moins trois", "Aucune si il a un site internet"],
        correct: 0,
        explain: "L’AMF : adhérer à une, et une seule, association agréée.",
      },
      {
        q: "Le CIF peut-il recevoir de ses clients des instruments financiers ?",
        a: ["Non, selon la page AMF sur l’exercice de l’activité", "Oui, sans limite", "Oui, s’il est aussi agent immobilier"],
        correct: 0,
        explain: "L’AMF : pas de réception d’instruments financiers des clients, et pas de fonds hors rémunération de l’activité.",
      },
      {
        q: "« Conseiller indépendant » signifie toujours « conseil en investissement indépendant » au sens réglementaire ?",
        a: ["Non : il faut expliquer le périmètre et la rémunération", "Oui, toujours", "Oui, si le cabinet a moins de trois salariés"],
        correct: 0,
        explain: "L’indépendance commerciale et la nature du conseil doivent être distinguées et expliquées.",
      },
      {
        q: "RNCP 39101 est :",
        a: ["Un titre de niveau 6 dont Torinvest n’est pas le certificateur", "Un diplôme délivré par Torinvest", "L’examen AMF lui-même"],
        correct: 0,
        explain: "Fiche France Compétences : certificateur JURISCAMPUS. Torinvest ne délivre pas ce titre.",
      },
      {
        q: "Que faire si une information indispensable manque ?",
        a: ["La signaler et ne pas inventer le profil", "Supposer le cas le plus favorable", "Passer directement au produit"],
        correct: 0,
        explain: "Le devoir de conseil suppose des faits. Une hypothèse ne doit pas être présentée comme un fait.",
      },
    ],
    review: "Le CGP regarde la situation globale. Le conseil en investissement est encadré : compétence, examen le cas échéant, assurance, association, ORIAS. Le devoir de conseil exige des faits, un écrit lorsque le statut l’impose, et une rémunération expliquée. Ce parcours ne délivre aucune habilitation.",
    glossary: [
      { term: "CIF", def: "Conseiller en investissements financiers, statut encadré par le code monétaire et financier et le règlement général de l’AMF." },
      { term: "ORIAS", def: "Organisme qui tient le registre unique des intermédiaires en assurance, banque et finance." },
      { term: "IAS / IA", def: "Intermédiation en assurance — statut distinct, cumulable avec le CIF." },
      { term: "IOBSP", def: "Intermédiaire en opérations de banque et en services de paiement." },
      { term: "Devoir de conseil", def: "Obligation de s’informer, d’adapter et d’expliquer la recommandation." },
    ],
    sources: SOURCES,
  };

  global.PATRIMOINE_LESSONS = global.PATRIMOINE_LESSONS || {};
  global.PATRIMOINE_LESSONS["pat-m01"] = LESSON;
})(typeof window !== "undefined" ? window : globalThis);
