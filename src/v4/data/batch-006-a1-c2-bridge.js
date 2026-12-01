/**
 * TCF ALGÉRIE PRO V4 — Lot 006 : Pont pédagogique A1–C2.
 * Complète la couverture A1, A2, C1 et C2 sur les 5 compétences sans supprimer aucun exercice existant.
 */

export const BATCH_006 = {
  code: 'pack_v4_lot_006',
  name: 'Lot 006 — Pont progressif A1–C2',
  description: 'Activités éditoriales complémentaires pour assurer la progression A1 → C2 sur toutes les compétences.',
  qcm: [
    {
      id: 'v4-l006-gram-a1-01',
      module: 'GRAM',
      level: 'A1',
      chapter: 'Grammaire — Articles définis et indéfinis',
      difficulty: 1,
      prompt: 'Complétez : J’habite dans ___ appartement lumineux à Oran.',
      options: ['un', 'une', 'des', 'la'],
      answer: 'un',
      explanation: '« Appartement » est un nom masculin singulier : on emploie l’article indéfini « un ».'
    },
    {
      id: 'v4-l006-gram-a1-02',
      module: 'GRAM',
      level: 'A1',
      chapter: 'Grammaire — Verbe être au présent',
      difficulty: 1,
      prompt: 'Choisissez la forme correcte : Nous ___ prêts pour le cours de français.',
      options: ['sommes', 'êtes', 'sont', 'est'],
      answer: 'sommes',
      explanation: 'Avec le pronom « nous », le verbe « être » au présent se conjugue « sommes ».'
    },
    {
      id: 'v4-l006-gram-a1-03',
      module: 'GRAM',
      level: 'A1',
      chapter: 'Grammaire — Verbe avoir au présent',
      difficulty: 1,
      prompt: 'Complétez : Vous ___ un rendez-vous à dix heures.',
      options: ['avez', 'avons', 'ont', 'as'],
      answer: 'avez',
      explanation: 'Avec « vous », le verbe « avoir » au présent est « avez ».'
    },
    {
      id: 'v4-l006-gram-a1-04',
      module: 'GRAM',
      level: 'A1',
      chapter: 'Vocabulaire — Les jours et le temps',
      difficulty: 1,
      prompt: 'Quel jour vient juste après jeudi ?',
      options: ['vendredi', 'mardi', 'mercredi', 'samedi'],
      answer: 'vendredi',
      explanation: 'Dans l’ordre de la semaine : lundi, mardi, mercredi, jeudi, vendredi.'
    },
    {
      id: 'v4-l006-gram-a1-05',
      module: 'GRAM',
      level: 'A1',
      chapter: 'Grammaire — La négation simple',
      difficulty: 1,
      prompt: 'Complétez : Non merci, je ___ veux pas de sucre.',
      options: ['ne', 'pas', 'n’ai', 'plus de'],
      answer: 'ne',
      explanation: 'La négation encadre le verbe avec « ne ... pas ».'
    },
    {
      id: 'v4-l006-gram-a1-06',
      module: 'GRAM',
      level: 'A1',
      chapter: 'Vocabulaire — La vie quotidienne',
      difficulty: 1,
      prompt: 'Où achète-t-on le pain et les croissants ?',
      options: ['à la boulangerie', 'à la pharmacie', 'à la poste', 'à la gare'],
      answer: 'à la boulangerie',
      explanation: 'On achète le pain et les viennoiseries à la boulangerie.'
    },
    {
      id: 'v4-l006-ce-a1-01',
      module: 'CE',
      level: 'A1',
      chapter: 'Comprendre une affiche simple',
      difficulty: 1,
      supportTitle: 'Horaires du magasin',
      supportText: 'BOULANGERIE DU CENTRE\nOuvert du mardi au dimanche de 7 h 00 à 19 h 30.\nFermé le lundi toute la journée.',
      prompt: 'Quel jour la boulangerie est-elle fermée ?',
      options: ['Le lundi', 'Le mardi', 'Le samedi', 'Le dimanche'],
      answer: 'Le lundi',
      explanation: 'L’affiche précise : « Fermé le lundi toute la journée ».'
    },
    {
      id: 'v4-l006-ce-a1-02',
      module: 'CE',
      level: 'A1',
      chapter: 'Lire un message court',
      difficulty: 1,
      supportTitle: 'SMS d’Amine',
      supportText: 'Salut Sara ! Je suis devant le cinéma. Le film commence à 18 h 15. Prends un manteau, il fait frais ce soir. À tout à l’heure !',
      prompt: 'À quelle heure commence le film ?',
      options: ['À 18 h 15', 'À 18 h 50', 'À 19 h 15', 'À 17 h 15'],
      answer: 'À 18 h 15',
      explanation: 'Amine écrit clairement que le film commence à 18 h 15.'
    },
    {
      id: 'v4-l006-ce-a1-03',
      module: 'CE',
      level: 'A1',
      chapter: 'Comprendre une carte de visite',
      difficulty: 1,
      supportTitle: 'Cabinet médical',
      supportText: 'Dr Nadia Mansouri — Médecin généraliste\n12, rue Didouche Mourad\nConsultations sur rendez-vous : 021 55 12 30.',
      prompt: 'Comment faut-il venir consulter le docteur Mansouri ?',
      options: ['Sur rendez-vous', 'Sans appeler', 'Uniquement le soir', 'Par courrier postal'],
      answer: 'Sur rendez-vous',
      explanation: 'La carte indique « Consultations sur rendez-vous ».'
    },
    {
      id: 'v4-l006-co-a1-01',
      module: 'CO',
      level: 'A1',
      chapter: 'Comprendre une annonce simple',
      difficulty: 1,
      audioTitle: 'Annonce dans le tramway',
      transcript: 'Mesdames et messieurs, le prochain arrêt est Place des Martyrs. Merci de descendre par les portes arrière.',
      prompt: 'Quel est le prochain arrêt ?',
      options: ['Place des Martyrs', 'Gare centrale', 'Porte Est', 'Université'],
      answer: 'Place des Martyrs',
      explanation: 'L’annonce indique que le prochain arrêt est Place des Martyrs.'
    },
    {
      id: 'v4-l006-co-a1-02',
      module: 'CO',
      level: 'A1',
      chapter: 'Saisir un numéro et une heure',
      difficulty: 1,
      audioTitle: 'Au téléphone',
      transcript: 'Bonjour, ici la réception de l’hôtel Atlas. Votre chambre est prête. Vous pouvez arriver à partir de quatorze heures.',
      prompt: 'À partir de quelle heure la chambre est-elle prête ?',
      options: ['À 14 heures', 'À 12 heures', 'À 16 heures', 'À 4 heures'],
      answer: 'À 14 heures',
      explanation: 'La réception annonce que la chambre est disponible à partir de quatorze heures.'
    },
    {
      id: 'v4-l006-co-a1-03',
      module: 'CO',
      level: 'A1',
      chapter: 'Comprendre une commande',
      difficulty: 1,
      audioTitle: 'Au café',
      transcript: 'Bonjour monsieur, je voudrais un café noir et un verre d’eau minérale, s’il vous plaît. — Très bien, cela fait deux cents dinars.',
      prompt: 'Que commande le client ?',
      options: ['Un café noir et un verre d’eau', 'Un thé et un jus', 'Deux cafés au lait', 'Un croissant et un thé'],
      answer: 'Un café noir et un verre d’eau',
      explanation: 'Le client demande un café noir et un verre d’eau minérale.'
    },
    {
      id: 'v4-l006-gram-a2-01',
      module: 'GRAM',
      level: 'A2',
      chapter: 'Grammaire — Passé composé avec être',
      difficulty: 2,
      prompt: 'Complétez : Hier soir, Meriem ___ rentrée tôt chez elle.',
      options: ['est', 'a', 'avait', 'sera'],
      answer: 'est',
      explanation: 'Le verbe « rentrer » se conjugue avec l’auxiliaire « être » au passé composé.'
    },
    {
      id: 'v4-l006-gram-a2-02',
      module: 'GRAM',
      level: 'A2',
      chapter: 'Grammaire — Les pronoms COD',
      difficulty: 2,
      prompt: 'Complétez : Tu as lu ce livre ? — Oui, je ___ ai lu la semaine dernière.',
      options: ['l’', 'lui', 'en', 'y'],
      answer: 'l’',
      explanation: '« Lire quelque chose » est transitif direct : on remplace « ce livre » par « l’ » devant voyelle.'
    },
    {
      id: 'v4-l006-gram-a2-03',
      module: 'GRAM',
      level: 'A2',
      chapter: 'Vocabulaire — Les déplacements',
      difficulty: 2,
      prompt: 'Quel mot désigne le document nécessaire pour voyager à l’étranger ?',
      options: ['un passeport', 'une ordonnance', 'un bulletin', 'une facture'],
      answer: 'un passeport',
      explanation: 'Le passeport est la pièce officielle exigée pour franchir les frontières.'
    },
    {
      id: 'v4-l006-ce-a2-01',
      module: 'CE',
      level: 'A2',
      chapter: 'Comprendre une invitation',
      difficulty: 2,
      supportTitle: 'Invitation d’anniversaire',
      supportText: 'Chers amis, je fête mes 25 ans samedi prochain à 19 h au restaurant Le Jardin. Merci de me confirmer votre présence avant mercredi soir.',
      prompt: 'Que doivent faire les invités avant mercredi soir ?',
      options: ['Confirmer leur présence', 'Apporter un gâteau', 'Payer le restaurant', 'Changer l’heure'],
      answer: 'Confirmer leur présence',
      explanation: 'Le message demande de confirmer la présence avant mercredi soir.'
    },
    {
      id: 'v4-l006-co-a2-01',
      module: 'CO',
      level: 'A2',
      chapter: 'Comprendre un message vocal',
      difficulty: 2,
      audioTitle: 'Message de Karim',
      transcript: 'Salut Lina, c’est Karim. Je ne peux pas passer te chercher en voiture, elle est au garage. On se retrouve directement à la station de métro à neuf heures.',
      prompt: 'Pourquoi Karim ne prend-il pas sa voiture ?',
      options: ['Elle est au garage.', 'Il n’a pas le permis.', 'Il préfère marcher.', 'Le métro est fermé.'],
      answer: 'Elle est au garage.',
      explanation: 'Karim explique que sa voiture est au garage.'
    },
    {
      id: 'v4-l006-gram-c1-01',
      module: 'GRAM',
      level: 'C1',
      chapter: 'Grammaire — Concordance et subjonctif passé',
      difficulty: 5,
      prompt: 'Complétez : Bien qu’il ___ tous les rapports, le comité a demandé un complément d’enquête.',
      options: ['ait analysé', 'a analysé', 'analyserait', 'analysait'],
      answer: 'ait analysé',
      explanation: 'Après « bien que » exprimant une action antérieure à la principale, on emploie le subjonctif passé.'
    },
    {
      id: 'v4-l006-gram-c1-02',
      module: 'GRAM',
      level: 'C1',
      chapter: 'Vocabulaire — Nuances argumentatives',
      difficulty: 5,
      prompt: 'Quel adjectif qualifie un argument solide qu’on ne peut pas contester ?',
      options: ['irréfutable', 'éphémère', 'aléatoire', 'ambigu'],
      answer: 'irréfutable',
      explanation: '« Irréfutable » signifie qui ne peut être nié ni contredit.'
    },
    {
      id: 'v4-l006-ce-c1-01',
      module: 'CE',
      level: 'C1',
      chapter: 'Analyser une thèse implicite',
      difficulty: 5,
      supportTitle: 'Tribune sur l’urbanisme',
      supportText: 'Multiplier les voies rapides en périphérie donne l’illusion de fluidifier le trafic. En réalité, l’offre routière supplémentaire engendre mécaniquement de nouveaux trajets automobiles et diffère simplement la saturation de quelques mois.',
      prompt: 'Quelle critique l’auteur formule-t-il contre l’élargissement des routes ?',
      options: [
        'Il crée un effet rebond qui ramène la congestion.',
        'Il coûte moins cher que le rail.',
        'Il réduit immédiatement le nombre de voitures.',
        'Il favorise exclusivement les cyclistes.'
      ],
      answer: 'Il crée un effet rebond qui ramène la congestion.',
      explanation: 'L’auteur explique que l’offre supplémentaire génère de nouveaux trajets et ne fait que repousser la saturation.'
    },
    {
      id: 'v4-l006-co-c1-01',
      module: 'CO',
      level: 'C1',
      chapter: 'Saisir une position nuancée',
      difficulty: 5,
      audioTitle: 'Chronique économique',
      transcript: 'Si l’automatisation accroît la productivité industrielle, ses gains ne se traduisent pas spontanément par une hausse des salaires. Sans politiques de requalification professionnelle, la transition accentue les écarts entre métiers qualifiés et tâches routinières.',
      prompt: 'Selon la chronique, de quoi dépend le partage équitable des gains de productivité ?',
      options: [
        'De politiques d’accompagnement et de requalification.',
        'De l’arrêt total de l’automatisation.',
        'De la suppression des métiers qualifiés.',
        'D’une baisse générale des compétences.'
      ],
      answer: 'De politiques d’accompagnement et de requalification.',
      explanation: 'L’intervenant souligne que sans requalification professionnelle, les écarts se creusent.'
    },
    {
      id: 'v4-l006-gram-c2-01',
      module: 'GRAM',
      level: 'C2',
      chapter: 'Grammaire — Style soutenu et inversion',
      difficulty: 5,
      prompt: 'Complétez : À peine ___ ses conclusions que la salle se mit à débattre vivement.',
      options: ['eut-il formulé', 'a-t-il formulé', 'formulait-il', 'avait formulé'],
      answer: 'eut-il formulé',
      explanation: 'Avec « à peine ... que » dans un récit au passé simple, l’inversion au passé antérieur (« eut-il formulé ») est de rigueur.'
    },
    {
      id: 'v4-l006-ce-c2-01',
      module: 'CE',
      level: 'C2',
      chapter: 'Interpréter l’ironie et la rhétorique',
      difficulty: 5,
      supportTitle: 'Essai sur la surinformation',
      supportText: 'Nous confondons volontiers la vélocité de l’information avec sa véracité : plus un commentaire circule vite, moins l’on songe à en vérifier l’origine, comme si l’urgence tenait lieu de preuve.',
      prompt: 'Que dénonce l’auteur dans ce passage ?',
      options: [
        'La confusion entre rapidité de diffusion et fiabilité.',
        'La lenteur excessive des journaux imprimés.',
        'L’absence totale d’informations disponibles.',
        'Le manque d’intérêt du public pour l’actualité.'
      ],
      answer: 'La confusion entre rapidité de diffusion et fiabilité.',
      explanation: 'L’auteur oppose « vélocité » (vitesse) et « véracité » (vérité) pour critiquer l’absence de vérification.'
    },
    {
      id: 'v4-l006-co-c2-01',
      module: 'CO',
      level: 'C2',
      chapter: 'Distinguer l’implicite académique',
      difficulty: 5,
      audioTitle: 'Conférence sur l’éthique',
      transcript: 'Tout progrès technique demeure ambivalent : il élargit le champ des possibles tout en déplaçant nos responsabilités. L’enjeu contemporain n’est donc pas de freiner l’invention, mais de doter nos institutions d’une lucidité proportionnelle à notre puissance d’agir.',
      prompt: 'Quel est le message central du conférencier ?',
      options: [
        'Adapter notre réflexion éthique et institutionnelle à nos capacités techniques.',
        'Interdire toute innovation scientifique risquée.',
        'Laisser les algorithmes décider sans contrôle humain.',
        'Revenir aux méthodes artisanales du passé.'
      ],
      answer: 'Adapter notre réflexion éthique et institutionnelle à nos capacités techniques.',
      explanation: 'Il appelle à développer une lucidité institutionnelle à la mesure de notre puissance d’action.'
    }
  ],
  ee: [
    {
      id: 'EE-BRIDGE-A1-01',
      level: 'A1',
      title: 'Carte postale de vacances',
      task: 'Vous êtes en voyage dans une autre ville. Écrivez une courte carte postale à un ami (40 à 60 mots) pour dire où vous êtes, quel temps il fait et ce que vous faites.',
      timeMinutes: 15,
      minWords: 40,
      maxWords: 60,
      criteria: [
        { criterion: 'Respect de la consigne', description: 'Lieu, météo et activité mentionnés.', points: 4 },
        { criterion: 'Formules de politesse', description: 'Salutation et prise de congé simples.', points: 4 },
        { criterion: 'Lexique élémentaire', description: 'Mots simples de la vie courante.', points: 4 },
        { criterion: 'Correction grammaticale', description: 'Phrases courtes au présent.', points: 4 },
        { criterion: 'Lisibilité', description: 'Message clair et compréhensible.', points: 4 }
      ]
    },
    {
      id: 'EE-BRIDGE-C2-01',
      level: 'C2',
      title: 'Synthèse critique — Ville durable',
      task: 'Rédigez une tribune argumentée (220 à 280 mots) analysant les tensions entre croissance urbaine rapide, préservation du patrimoine et justice sociale.',
      timeMinutes: 30,
      minWords: 220,
      maxWords: 280,
      criteria: [
        { criterion: 'Problématisation', description: 'Pose une tension claire et nuancée.', points: 4 },
        { criterion: 'Cohérence rhétorique', description: 'Articulation logique sophistiquée.', points: 4 },
        { criterion: 'Richesse lexicale', description: 'Précision terminologique et style soutenu.', points: 4 },
        { criterion: 'Maîtrise syntaxique', description: 'Structures complexes sans fautes.', points: 4 },
        { criterion: 'Force de conviction', description: 'Arguments illustrés et conclusion aboutie.', points: 4 }
      ]
    }
  ],
  eo: [
    {
      id: 'EO-BRIDGE-A1-01',
      level: 'A1',
      title: 'Commander dans un café',
      task: 'Vous êtes dans un café. Saluez le serveur, commandez une boisson et un plat, demandez le prix et remerciez poliment (1 à 2 minutes).',
      durationMinutes: 2,
      criteria: [
        { criterion: 'Interaction simple', description: 'Saluer, commander et remercier.', points: 4 },
        { criterion: 'Lexique de base', description: 'Boissons, aliments et nombres.', points: 4 },
        { criterion: 'Politesse', description: 'Emploi de « bonjour », « s’il vous plaît », « merci ».', points: 4 },
        { criterion: 'Clarté', description: 'Énoncés courts et compréhensibles.', points: 4 },
        { criterion: 'Réactivité', description: 'Réponses adaptées à la situation.', points: 4 }
      ]
    },
    {
      id: 'EO-BRIDGE-C2-01',
      level: 'C2',
      title: 'Débat philosophique — Progrès et sobriété',
      task: 'Développez pendant 5 minutes un exposé structuré et nuancé sur la question : « L’innovation technologique peut-elle suffire à résoudre la crise écologique sans remise en cause de nos modes de consommation ? »',
      durationMinutes: 5,
      criteria: [
        { criterion: 'Profondeur analytique', description: 'Nuances, contre-arguments et synthèse.', points: 4 },
        { criterion: 'Aisance oratoire', description: 'Discours fluide, naturel et expressif.', points: 4 },
        { criterion: 'Précision lexicale', description: 'Vocabulaire abstrait et idiomatique.', points: 4 },
        { criterion: 'Maîtrise grammaticale', description: 'Emploi naturel des modes et temps complexes.', points: 4 },
        { criterion: 'Structuration', description: 'Introduction problématisée et conclusion forte.', points: 4 }
      ]
    }
  ]
};
