import { Project, KPI, Risk, UserRole, Intervention } from '../types';

export const initialProjects: Project[] = [
  // POLE IT
  {
    id: 'it-1',
    num: 1,
    name: 'Installation caméras solaires - Santa Barbara',
    description: 'Déploiement de caméras de surveillance solaires autonomes sur le site de Santa Barbara pour renforcer la sécurité.',
    steps: [
      'Audit du site et identification des points de fixation',
      'Sélection fournisseur et obtention de 3 devis',
      'Validation Direction',
      'Commande et réception',
      'Installation et test réseau',
      'Mise en service et formation locale'
    ],
    deliverables: 'Caméras opérationnelles, accès réseau à la direction configuré',
    responsible: 'Cabrel + Modibo',
    period: 'Juin 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 35,
    pole: 'IT',
    budgetMin: 540000,
    budgetMax: 600000,
    comment: '≥ 20W panneau, LiFePO4, IP66, 4G'
  },
  {
    id: 'it-2',
    num: 2,
    name: 'Évaluation projecteurs solaires/électriques - SB',
    description: 'Étude comparative entre projecteurs solaires et électriques pour les magasins B et C ; choix du meilleur compromis qualité/prix/autonomie.',
    steps: [
      'Audit besoins en éclairage (surface, durée)',
      'Demande de devis (3 fournisseurs solaire + électrique)',
      'Tableau comparatif, arbitrage rentabilité',
      'Présentation Direction et approbation',
      'Validation de la commande commande',
      'Installation et réception'
    ],
    deliverables: 'Rapport comparatif, devis validé, projecteurs installés',
    responsible: 'Cabrel + Claigie',
    period: 'Juin - Juillet 2026',
    priority: 'Haute',
    status: 'À démarrer',
    progress: 10,
    pole: 'IT',
    budgetMin: 360000,
    budgetMax: 400000,
    comment: 'Selon la technologie retenue'
  },
  {
    id: 'it-3',
    num: 3,
    name: 'Paramétrage pointeuses en agences - Communication DG',
    description: "Configuration des pointeuses biométriques dans toutes les agences pour qu'elles communiquent en temps réel avec la Direction Générale (centralisation de la présence).",
    steps: [
      'Inventaire pointeuses existantes (modèle, firmware, IP)',
      'Vérification connectivité réseau / 4G de chaque agence',
      'Configuration serveur central (protocole, port, base de données)',
      'Paramétrage individuel par agence et tests de transfert',
      'Tests de synchronisation en temps réel',
      'Documentation de gestion'
    ],
    deliverables: 'Pointeuses synchronisées, rapports RH centralisés',
    responsible: 'Modibo + Cabrel',
    period: 'Juin - Juillet 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 25,
    pole: 'IT',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Hacker le système existant (sans frais additionnels)'
  },
  {
    id: 'it-4',
    num: 4,
    name: 'Déploiement logiciel de gestion de stock',
    description: 'Mise en production du logiciel de gestion de stock de la logistique dans tous les magasins concernés.',
    steps: [
      'Choix final de la solution et validation',
      'Préparation données (articles, stocks initiaux, fournisseurs)',
      'Installation serveur de test + postes clients',
      'Formation utilisateurs (magasiniers, comptables)',
      'Phase pilote (2 semaines d’essais intensifs)',
      'Go-Live + support d’assistance au démarrage'
    ],
    deliverables: 'Logiciel en production, utilisateurs formés, rapports automatisés',
    responsible: 'Cabrel + Modibo',
    period: 'Août - Septembre 2026',
    priority: 'Haute',
    status: 'À démarrer',
    progress: 0,
    pole: 'IT',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Développé en entreprise par Mr Ngamaleu'
  },
  {
    id: 'it-5',
    num: 5,
    name: 'Site internet MAMAHOLDING + SEO',
    description: 'Création du site institutionnel de MAMAHOLDING avec optimisation du référencement naturel (SEO) pour booster la visibilité de l’entreprise.',
    steps: [
      'Cahier des charges + validation de l’arborescence',
      'Choix du nom de domaine et de l’hébergement',
      'Charte graphique, maquettes UX/UI',
      'Développement technique (responsive, sécurité HTTPS)',
      'Rédaction de contenus optimisés (mots-clés ciblés)',
      'Optimisation SEO technique (balises, sitemap)',
      'Lancement et raccordement Search Console + Analytics'
    ],
    deliverables: 'Site internet en production, tableau SEO, analytics valide',
    responsible: 'Cabrel (PM) + Prestataire',
    period: 'Juin - Juillet 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 45,
    pole: 'IT',
    budgetMin: 0,
    budgetMax: 200000,
    comment: 'Hébergement 1 an + SEO 6 mois compris'
  },
  {
    id: 'it-6',
    num: 6,
    name: 'Visuels caméras agences pour la Direction',
    description: 'Mettre à disposition de la Direction un accès consolidé aux flux vidéo de toutes les agences.',
    steps: [
      'Inventaire des caméras et IP par agence',
      'Vérification accès DVR ou hébergement cloud',
      'Configuration utilisateurs DG (droits restreints en lecture)',
      'Mise en place sur application mobile (CCTV/Hik-Connect/Dahua)',
      'Tests de streaming multi-flux sur le terminal de la DG'
    ],
    deliverables: 'Accès vidéo centralisé fonctionnel pour la DG',
    responsible: 'Modibo',
    period: 'Juin 2026',
    priority: 'Moyenne',
    status: 'En cours',
    progress: 50,
    pole: 'IT',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Surtout temps interne'
  },
  {
    id: 'it-7',
    num: 7,
    name: 'Installation caméras à Zamengoué',
    description: 'Déploiement du système de vidéosurveillance sur le site technique de Zamengoué.',
    steps: [
      'Étude de site (zones à couvrir, alimentation, réseau)',
      'Obtention devis matériel (caméras IP + NVR + câblage)',
      'Validation projet et commande matériels',
      'Câblage et pose physique de l’infrastructure',
      'Configuration DVR + tests accès distant VPN/4G'
    ],
    deliverables: 'Système CCTV opérationnel, accès distant validé',
    responsible: 'Cabrel + Claigie',
    period: 'Juillet 2026',
    priority: 'Haute',
    status: 'À démarrer',
    progress: 5,
    pole: 'IT',
    budgetMin: 150000,
    budgetMax: 500000,
    comment: '6 caméras IP + NVR + câblage requis'
  },
  {
    id: 'it-8',
    num: 8,
    name: 'Serveur + postes clients Zamengoué - Sage',
    description: 'Mise en place de l’infrastructure serveur à Zamengoué, installation de Sage Production et création du lien sécurisé avec Sage Gescom à la DG de Etoudi.',
    steps: [
      'Spécification serveur (CPU/RAM/disques RAID, OS Windows Server)',
      'Achat, assemblage et configuration physique',
      'Installation Sage Production + base de données SQL',
      'Configuration tunnel VPN site-à-site Zamengoué <-> Etoudi',
      'Sage Network Connect: configuration des droits restreints',
      'Tests de synchro (création article, mouvements de stock)'
    ],
    deliverables: 'Serveur opérationnel, intégration Sage validée, procédures rédigées',
    responsible: 'Cabrel + Modibo',
    period: 'Juin - Août 2026',
    priority: 'Critique',
    status: 'En cours',
    progress: 15,
    pole: 'IT',
    budgetMin: 100000,
    budgetMax: 150000,
    comment: 'Hardware + licences + intégration'
  },
  {
    id: 'it-9',
    num: 9,
    name: 'Réinstallation Sage Paie + Power BI Fokou',
    description: 'Réinstallation propre de Sage Paie et paramétrage de la collecte de données vers Power BI pour Mr Fokou.',
    steps: [
      'Sauvegarde complète des bases de données de paye existantes',
      'Désinstallation propre des anciennes instances instables',
      'Réinstallation Sage Paie (version certifiée)',
      'Restauration de la base et tests de calcul',
      'Création du connecteur ODBC et flux de données Power BI',
      'Validation finale des rapports avec Mr Fokou'
    ],
    deliverables: 'Sage Paie stable, modèle Power BI connecté, rapports d’exploitation validés',
    responsible: 'Cabrel',
    period: 'Juin 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 40,
    pole: 'IT',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Réalisé en interne, éventuellement consulting léger'
  },
  {
    id: 'it-10',
    num: 10,
    name: 'Tournée des agences IT (récurrent)',
    description: 'Visites planifiées des agences pour auditer le parc informatique, vérifier le câblage et recenser les besoins critiques.',
    steps: [
      'Définition du planning trimestriel de visites',
      'Passage en revue (PC, imprimante, réseau local, pointeuses, caméras, onduleurs)',
      'Production d’un rapport technique détaillé par agence',
      'Établissement du plan d’actions correctives immédiates'
    ],
    deliverables: 'Rapports d’audit visuel, plan d’actions consolidé',
    responsible: 'Modibo',
    period: 'Juin - Décembre 2026',
    priority: 'Moyenne',
    status: 'Récurrent',
    progress: 50,
    pole: 'IT',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Mensuelle'
  },

  // POLE TECH
  {
    id: 'tech-1',
    num: 1,
    name: 'Réhabilitation groupe 35 KVA + redéploiement DG',
    description: 'Réparation mécanique et électrique complète du groupe électrogène de 35 KVA, puis installation physique à la DG d’Etoudi pour sécuriser le secours en énergie.',
    steps: [
      'Diagnostic approfondi (moteur, alternateur, carte AVR, tableau de commande)',
      'Négociation des devis et commande des pièces détachées critiques',
      'Réparation physique et électrique',
      'Essais sous banc de charge réelle (tests à blanc)',
      'Logistique, installation sur socle à la DG',
      'Mise en service officielle et formation des gardiens',
      'Mise en place d’un contrat de maintenance préventive'
    ],
    deliverables: 'Groupe 35 KVA opérationnel et raccordé à la DG, carnet d’entretien',
    responsible: 'Claigie + Cabrel',
    period: 'Juin - Juillet 2026',
    priority: 'Critique',
    status: 'En cours',
    progress: 20,
    pole: 'TECH',
    budgetMin: 200000,
    budgetMax: 400000,
    comment: 'Selon état moteur et alternateur'
  },
  {
    id: 'tech-2',
    num: 2,
    name: 'Bilan de puissance Direction Générale (DG)',
    description: 'Audit et mesures physiques de la consommation de la DG afin de redimensionner adéquatement la source électrique de secours et l’onduleur central.',
    steps: [
      'Inventaire exhaustif des puissances nominales de tous les équipements',
      'Mesures réelles à la pince ampèremétrique en continu sur 7 jours',
      'Calcul des coefficients de simultanéité, charges de crête',
      'Intégration d’une réserve de croissance (+20%)',
      'Édaction du rapport technique et préconisations de puissance'
    ],
    deliverables: 'Rapport de bilan de puissance, préconisations de calibrage',
    responsible: 'Claigie + Mezang',
    period: 'Juin 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 30,
    pole: 'TECH',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Bureau d’études électricien ('
  },
  {
    id: 'tech-3',
    num: 3,
    name: 'Maintenance préventive groupes 5 KVA (récurrent)',
    description: 'Implémentation d’un protocole de maintenance trimestriel ou mensuel de tous les petits groupes de secours de 5 KVA du réseau.',
    steps: [
      'Recensement exhaustif de l’état et des heures de service par installation',
      'Mise en place de la checklist mensuelle de contrôle (niveaux, filtres, batterie)',
      'Exécution systématique de tests de charge de 30 min hebdomadaire',
      'Remplissage rigoureux du carnet de suivi en ligne'
    ],
    deliverables: 'Livre de suivi à jour, stock filtre/huile validé',
    responsible: 'Claigie',
    period: 'Juin - Décembre 2026',
    priority: 'Haute',
    status: 'Récurrent',
    progress: 60,
    pole: 'TECH',
    budgetMin: 50000,
    budgetMax: 200000,
    comment: 'Pièces + main d’œuvre annuel'
  },
  {
    id: 'tech-4',
    num: 4,
    name: 'Audit câblage électrique agences + conformité',
    description: 'Inspection méthodique des installations électriques des agences et correction des anomalies de câblage et d’absence de mise à la terre.',
    steps: [
      'Visites physiques agence par agence selon checklist normalisée',
      'Mesure d’impédance de terre, équilibrage phasant, isolement',
      'Rédaction de la cartographie des non-conformités critiques',
      'Passage des commandes pour la remise aux normes électriques'
    ],
    deliverables: 'Rapport de conformité, plans unifilaires certifiés',
    responsible: 'Claigie + Mezang',
    period: 'Juillet - Octobre 2026',
    priority: 'Haute',
    status: 'À démarrer',
    progress: 0,
    pole: 'TECH',
    budgetMin: 50000,
    budgetMax: 300000,
    comment: 'Dépend du nombre d’agences'
  },
  {
    id: 'tech-5',
    num: 5,
    name: 'Résolution problème de charge des onduleurs sur groupe',
    description: 'Analyse et résolution des rejets de charge des onduleurs d’agences lors des basculements sur groupes de secours.',
    steps: [
      'Mesure fréquentielle et harmonique de la tension des générateurs installés',
      'Test d’activation du mode « Générateur » sur les onduleurs compatibles',
      'Expérimentation de stabilisateurs amont de tension sur une agence pilote',
      'Évaluation de la viabilité des modèles onduleurs double conversion (Online)'
    ],
    deliverables: 'Onduleurs opérationnels stables, recommandations d’achat',
    responsible: 'Claigie + Cabrel',
    period: 'Juin - Septembre 2026',
    priority: 'Critique',
    status: 'En cours',
    progress: 25,
    pole: 'TECH',
    budgetMin: 40000,
    budgetMax: 200000,
    comment: 'Selon la solution technologique retenue'
  },
  {
    id: 'tech-6',
    num: 6,
    name: 'Revue alimentation électrique Santa Barbara',
    description: 'Vérification complète et rééquilibrage de la distribution électrique du site de Santa Barbara.',
    steps: [
      'Inventaire des modules thermiques et d’alimentation',
      'Mesure ampèremétrique des phases en pics d’activité',
      'Optimisation de l’affectation des phases actives pour équilibrer, installation d’un commutateur sécurisé'
    ],
    deliverables: 'Tableau électrique rééquilibré, plans de câblage à jour',
    responsible: 'Claigie + Électricien',
    period: 'Juillet - Août 2026',
    priority: 'Haute',
    status: 'À démarrer',
    progress: 0,
    pole: 'TECH',
    budgetMin: 50000,
    budgetMax: 400000,
    comment: 'Armoire électrique + disjoncteurs'
  },
  {
    id: 'tech-7',
    num: 7,
    name: 'Projecteurs solaires sites de Douala',
    description: 'Installation de projecteurs solaires performants pour illuminer les extérieurs des dépôts/agences de Douala en garantissant l’indépendance réseau.',
    steps: [
      'Calcul des besoins de lumens et des zones d’ombre',
      'Achat de projecteurs solaires performants (panneau déporté, batterie Lithium)',
      'Fixation mécanique en hauteur et raccordement hermétique',
      'Tests de déclenchement crépusculaire'
    ],
    deliverables: 'Éclairage autonome opérationnel, diminution facture réseau',
    responsible: 'Claigie',
    period: 'Août - Septembre 2026',
    priority: 'Moyenne',
    status: 'À démarrer',
    progress: 0,
    pole: 'TECH',
    budgetMin: 360000,
    budgetMax: 400000,
    comment: 'Projecteurs ≥50W, LiFePO4'
  },
  {
    id: 'tech-8',
    num: 8,
    name: 'Recharge gaz climatiseurs (remise à niveau)',
    description: 'Vérification de la puissance frigorifique et recharge en fluide frigorigène des installations de climatisation.',
    steps: [
      'Diagnostic d’efficacité thermique et recherche de micro-fuites',
      'Colmatage préventif des connexions des tuyaux',
      'Recharge en fluide frigorigène approuvé',
      'Nettoyage en profondeur des filtres et serpentins'
    ],
    deliverables: 'Système frigorifique opérationnel efficace, rapport de pression',
    responsible: 'Claigie + Frigoriste',
    period: 'Juin - Juillet 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 20,
    pole: 'TECH',
    budgetMin: 150000,
    budgetMax: 300000,
    comment: 'Selon état et nombre de fuites décelées'
  },
  {
    id: 'tech-9',
    num: 9,
    name: 'Checking téléphones professionnels (récurrent)',
    description: 'Contrôle technique régulier de la flotte de smartphones professionnels attribués aux chauffeurs et personnels opérationnels.',
    steps: [
      'Audit de l’intégrité physique de la coque, de l’écran et de la batterie',
      'Vérification des applications professionnelles installées (TimeStamp)',
      'Pilotage des réparations (écran cassé, changement de batterie)',
      'Collecte des engagements écrits d’usage conforme'
    ],
    deliverables: 'Registre de flotte à jour, dispositifs sécurisés fonctionnels',
    responsible: 'Modibo',
    period: 'Juin - Décembre 2026',
    priority: 'Moyenne',
    status: 'Récurrent',
    progress: 40,
    pole: 'TECH',
    budgetMin: 200000,
    budgetMax: 250000,
    comment: 'Variable (réparation écran, etc.)'
  },
  {
    id: 'tech-10',
    num: 10,
    name: 'Formation commandos/chauffeurs - TimeStamp',
    description: 'Formation collective et individuelle de l’ensemble des équipes de transport à l’usage de l’outil de géolocalisation pour les missions.',
    steps: [
      'Création des matériels pédagogiques (guide rapide format de poche)',
      'Animation des réunions d’explications techniques',
      'Vérification en situation réelle sur smartphone personnel/flotte',
      'Suivi de la courbe d’adoption (taux d’envoi)'
    ],
    deliverables: '100% des équipes opérationnelles formées à l’application',
    responsible: 'Modibo + Cabrel',
    period: 'Juin - Août 2026',
    priority: 'Haute',
    status: 'En cours',
    progress: 30,
    pole: 'TECH',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Frais d’impression ou collation'
  },
  {
    id: 'tech-11',
    num: 11,
    name: 'Tournées techniques agences (récurrent)',
    description: 'Inspections physiques périodiques pour anticiper les défauts majeurs d’alimentation, d’infrastructure ou de protection.',
    steps: [
      'Programmation mensuelle des agences à visiter',
      'Exécution des vérifications de sécurité sur les armoires et groupes',
      'Consolidation des observations dans la base et alertes immédiates'
    ],
    deliverables: 'Rapports d’état, alertes de maintenance émises',
    responsible: 'Claigie',
    period: 'Juin - Décembre 2026',
    priority: 'Moyenne',
    status: 'Récurrent',
    progress: 50,
    pole: 'TECH',
    budgetMin: 0,
    budgetMax: 0,
    comment: 'Mensuelle'
  }
];

export const initialKPIs: KPI[] = [
  // Pole IT
  {
    id: 'kpi-it-1',
    category: 'Service IT',
    indicator: 'Taux de disponibilité serveurs',
    definition: '(Heures d’uptime / Heures totales d’exploitation) × 100',
    target: '≥ 99%',
    frequency: 'Mensuel',
    responsible: 'Cabrel',
    currentValue: 98.4,
    targetValue: 99,
    unit: '%',
    pole: 'IT',
    status: 'orange'
  },
  {
    id: 'kpi-it-2',
    category: 'Service IT',
    indicator: 'MTTR (Temps moyen de résolution des incidents)',
    definition: '∑ Temps de résolution / Nombre de tickets résolus',
    target: '≤ 4h',
    frequency: 'Mensuel',
    responsible: 'Modibo',
    currentValue: 3.5,
    targetValue: 4,
    unit: 'h',
    pole: 'IT',
    status: 'green'
  },
  {
    id: 'kpi-it-3',
    category: 'Service IT',
    indicator: 'Tickets résolus vs ouverts (ratio hebdo)',
    definition: 'Nombre de tickets clos / Nombre de tickets enregistrés',
    target: '≥ 90%',
    frequency: 'Hebdo',
    responsible: 'Modibo',
    currentValue: 91.2,
    targetValue: 90,
    unit: '%',
    pole: 'IT',
    status: 'green'
  },
  {
    id: 'kpi-it-4',
    category: 'Service IT',
    indicator: 'Taux de sauvegarde réussie',
    definition: 'Nombre de sauvegardes réussies / Sauvegardes requises',
    target: '100%',
    frequency: 'Quotidien',
    responsible: 'Cabrel',
    currentValue: 100,
    targetValue: 100,
    unit: '%',
    pole: 'IT',
    status: 'green'
  },
  {
    id: 'kpi-it-5',
    category: 'Service IT',
    indicator: 'Taux d’adoption de l’app TimeStamp',
    definition: 'Utilisateurs actifs réguliers / Personnel requis',
    target: '≥ 90%',
    frequency: 'Mensuel',
    responsible: 'Modibo',
    currentValue: 72.5,
    targetValue: 90,
    unit: '%',
    pole: 'IT',
    status: 'red'
  },
  {
    id: 'kpi-it-6',
    category: 'Service IT',
    indicator: 'Site internet : état d’avancement',
    definition: 'Tâches finalisées d’intégration / Total',
    target: '100% fin Juillet',
    frequency: 'Hebdo',
    responsible: 'Cabrel',
    currentValue: 45,
    targetValue: 100,
    unit: '%',
    pole: 'IT',
    status: 'orange'
  },
  {
    id: 'kpi-it-7',
    category: 'Service IT',
    indicator: 'Mots-clés en page 1 Google (SEO)',
    definition: 'Décompte de mots-clés d’intérêt dans le top 10 Search',
    target: '≥ 5 mots',
    frequency: 'Mensuel',
    responsible: 'Cabrel',
    currentValue: 2,
    targetValue: 5,
    unit: 'mots',
    pole: 'IT',
    status: 'red'
  },
  {
    id: 'kpi-it-8',
    category: 'Service IT',
    indicator: 'Sage Prod <-> Gescom : taux de sync',
    definition: 'Bases synchronisées à l’heure / Programmation attendue',
    target: '≥ 99%',
    frequency: 'Quotidien',
    responsible: 'Cabrel',
    currentValue: 95.5,
    targetValue: 99,
    unit: '%',
    pole: 'IT',
    status: 'orange'
  },
  {
    id: 'kpi-it-9',
    category: 'Service IT',
    indicator: 'Pointeuses synchronisées',
    definition: 'Pointeuses synchronisant parfaitement / Total parc actif',
    target: '100%',
    frequency: 'Quotidien',
    responsible: 'Modibo',
    currentValue: 100,
    targetValue: 100,
    unit: '%',
    pole: 'IT',
    status: 'green'
  },
  {
    id: 'kpi-it-10',
    category: 'Service IT',
    indicator: 'Caméras opérationnelles',
    definition: 'Caméras renvoyant un flux valide / Total caméras configurées',
    target: '≥ 98%',
    frequency: 'Hebdo',
    responsible: 'Modibo',
    currentValue: 92.1,
    targetValue: 98,
    unit: '%',
    pole: 'IT',
    status: 'orange'
  },

  // Pole TECH
  {
    id: 'kpi-tech-1',
    category: 'Tech - Énergie',
    indicator: 'Disponibilité du groupe 35 KVA DG (Etoudi)',
    definition: 'Heures d’exploitation nominales / Heures de coupure totales',
    target: '≥ 99%',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 20, // en pièces détachées
    targetValue: 99,
    unit: '%',
    pole: 'TECH',
    status: 'red'
  },
  {
    id: 'kpi-tech-2',
    category: 'Tech - Énergie',
    indicator: 'Démarrage efficace au premier essai (Groupes agences)',
    definition: 'Démarrages automatiques réussis du premier coup / Tentatives',
    target: '≥ 98%',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 92.4,
    targetValue: 98,
    unit: '%',
    pole: 'TECH',
    status: 'orange'
  },
  {
    id: 'kpi-tech-3',
    category: 'Tech - Énergie',
    indicator: 'Respect du planning de maintenance préventive',
    definition: 'Inspections physiques réalisées / Inspections programmées',
    target: '≥ 95%',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 95.8,
    targetValue: 95,
    unit: '%',
    pole: 'TECH',
    status: 'green'
  },
  {
    id: 'kpi-tech-4',
    category: 'Tech - Énergie',
    indicator: 'Heures de coupure non couvertes / site',
    definition: 'Heures cumulées hors d’alimentation par site',
    target: '≤ 2h / mois',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 4.2,
    targetValue: 2,
    unit: 'h',
    pole: 'TECH',
    status: 'red'
  },
  {
    id: 'kpi-tech-5',
    category: 'Tech - Énergie',
    indicator: 'Onduleurs fonctionnels sur groupe',
    definition: 'Nombre d’onduleurs se chargeant correctement sur le groupe',
    target: '100% fin Sept',
    frequency: 'Mensuel',
    responsible: 'Claigie + Cabrel',
    currentValue: 60,
    targetValue: 100,
    unit: '%',
    pole: 'TECH',
    status: 'orange'
  },
  {
    id: 'kpi-tech-6',
    category: 'Tech - Élec',
    indicator: 'Conformité câblage agences',
    definition: 'Agences auditées et mises aux normes / Total agences',
    target: '100% fin Oct',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 15,
    targetValue: 100,
    unit: '%',
    pole: 'TECH',
    status: 'red'
  },
  {
    id: 'kpi-tech-7',
    category: 'Tech - Élec',
    indicator: 'Livraison du bilan de puissance de la DG',
    definition: 'Rapport complet d’études réelles finalisé',
    target: 'Livrable fin Juin',
    frequency: 'Ponctuel',
    responsible: 'Claigie',
    currentValue: 30, // en cours à 30%
    targetValue: 100,
    unit: '%',
    pole: 'TECH',
    status: 'orange'
  },
  {
    id: 'kpi-tech-8',
    category: 'Tech - Climatisation',
    indicator: 'Climatiseurs opérationnels (parc)',
    definition: 'Climatiseurs en parfait état / Climatiseurs totaux',
    target: '≥ 95%',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 88,
    targetValue: 95,
    unit: '%',
    pole: 'TECH',
    status: 'orange'
  },
  {
    id: 'kpi-tech-9',
    category: 'Tech - Téléphonie',
    indicator: 'Inventaire et état de fonctionnement mobiles pro',
    definition: 'Mobiles inspectés et jugés intègres / Total attribués',
    target: '≥ 95%',
    frequency: 'Trimestriel',
    responsible: 'Modibo',
    currentValue: 95.2,
    targetValue: 95,
    unit: '%',
    pole: 'TECH',
    status: 'green'
  },
  {
    id: 'kpi-tech-10',
    category: 'Tech - Solaire',
    indicator: 'Autonomie effective des caméras solaires',
    definition: 'Durée moyenne d’alimentation mesurée après charge complète',
    target: '≥ 72h',
    frequency: 'Trimestriel',
    responsible: 'Claigie',
    currentValue: 68.5,
    targetValue: 72,
    unit: 'h',
    pole: 'TECH',
    status: 'orange'
  },
  {
    id: 'kpi-tech-11',
    category: 'Tech - Solaire',
    indicator: 'Projecteurs solaires installés à Douala',
    definition: 'Projecteurs posés et fonctionnels / Cible fixée',
    target: '100% fin Sept',
    frequency: 'Mensuel',
    responsible: 'Claigie',
    currentValue: 0,
    targetValue: 100,
    unit: '%',
    pole: 'TECH',
    status: 'red'
  },

  // Pilotage
  {
    id: 'kpi-pil-1',
    category: 'Pilotage',
    indicator: 'Taux d’avancement plan d’action global',
    definition: 'Moyenne d’avancement pondérée pour l’ensemble des tâches',
    target: '≥ 90% fin déc',
    frequency: 'Mensuel',
    responsible: 'Cabrel',
    currentValue: 28.5,
    targetValue: 90,
    unit: '%',
    pole: 'PILOTAGE',
    status: 'orange'
  },
  {
    id: 'kpi-pil-2',
    category: 'Pilotage',
    indicator: 'Respect du budget estimé projets',
    definition: '(Dépenses engagées de investissements / Budget maximal)',
    target: '≤ 100%',
    frequency: 'Mensuel',
    responsible: 'Cabrel',
    currentValue: 34.5,
    targetValue: 100,
    unit: '%',
    pole: 'PILOTAGE',
    status: 'green'
  },
  {
    id: 'kpi-pil-3',
    category: 'Pilotage',
    indicator: 'Taux des tournées d’agences menées',
    definition: 'Nombre de tournées terminées / Programmation trimestrielle',
    target: '100%',
    frequency: 'Mensuel',
    responsible: 'Modibo + Claigie',
    currentValue: 100,
    targetValue: 100,
    unit: '%',
    pole: 'PILOTAGE',
    status: 'green'
  },
  {
    id: 'kpi-pil-4',
    category: 'Pilotage',
    indicator: 'Satisfaction des utilisateurs internes',
    definition: 'Score moyen récolté lors de l’évaluation (échelle 1-5)',
    target: '≥ 4/5',
    frequency: 'Trimestriel',
    responsible: 'Cabrel',
    currentValue: 3.8,
    targetValue: 4.0,
    unit: '/5',
    pole: 'PILOTAGE',
    status: 'orange'
  }
];

export const initialRisks: Risk[] = [
  {
    id: 'risk-1',
    num: 1,
    risk: 'Retard de livraison du matériel (caméras, serveurs, etc.)',
    probability: 'Élevée',
    impact: 'Élevée',
    criticality: 'Critique',
    mitigation: 'Commander tôt, identifier plusieurs fournisseurs (multi-sourcing), et prévoir 4 semaines de marge opérationnelle.'
  },
  {
    id: 'risk-2',
    num: 2,
    risk: 'Coupures de connexion internet affectant l’intégration Sage Server',
    probability: 'Moyenne',
    impact: 'Élevée',
    criticality: 'Élevée',
    mitigation: 'Tunnel VPN avec failover mobile double SIM 4G, suivi des pings, procédures de sauvegarde locale en offline.'
  },
  {
    id: 'risk-3',
    num: 3,
    risk: 'Panne complète du groupe 35 KVA d’Etoudi en réhabilitation',
    probability: 'Moyenne',
    impact: 'Élevée',
    criticality: 'Élevée',
    mitigation: 'Mettre en place une location d’un groupe de secours temporaire, test sur banc de charge avant raccordement de la DG.'
  },
  {
    id: 'risk-4',
    num: 4,
    risk: 'Onduleurs en agence incompatibles avec la tension fournie par les petits groupes',
    probability: 'Moyenne',
    impact: 'Moyenne',
    criticality: 'Moyenne',
    mitigation: 'Procéder à des tests d’onduleurs spécifiques sur un site pilote avant déploiement, ou opter pour la technologie double conversion.'
  },
  {
    id: 'risk-5',
    num: 5,
    risk: 'Faible adoption de l’outil de géolocalisation TimeStamp par le personnel mobile',
    probability: 'Élevée',
    impact: 'Moyenne',
    criticality: 'Élevée',
    mitigation: 'Accompagnement, formation sur site, bonus/malus pour encourager la conformité opérationnelle des équipes.'
  },
  {
    id: 'risk-6',
    num: 6,
    risk: 'Destruction de matériel par foudre ou surtension (SB ou Zamengoué)',
    probability: 'Élevée',
    impact: 'Élevée',
    criticality: 'Critique',
    mitigation: 'Installation systématique de parafoudres sur l’alimentation réseau et solaire, mise à la terre stricte de tous les châssis.'
  }
];

export const teamUsers: UserRole[] = [
  {
    username: 'cabrel',
    name: 'NGAMALEU Kakanou Cabrel',
    role: 'Chef de Service Informatique',
    pole: 'IT',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'
  },
  {
    username: 'modibo',
    name: 'Modibo Ousmanou',
    role: 'Assistant Informatique',
    pole: 'IT',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'
  },
  {
    username: 'claigie',
    name: 'Claigie Tchinda',
    role: 'Agent de Maintenance Technique',
    pole: 'TECH',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80'
  },
  {
    username: 'mezang',
    name: 'Mezang',
    role: 'Agent Zamengoué',
    pole: 'TECH',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80'
  },
  {
    username: 'gilles',
    name: 'Administrateur Directeur Général',
    role: 'Administrateur Directeur Général',
    pole: 'ALL',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&q=80'
  }
];

export const initialInterventions: Intervention[] = [
  {
    id: 'int-1',
    projectId: 'it-1',
    author: 'Modibo Ousmanou',
    role: 'Assistant Informatique',
    comment: 'L’audit physique du site est complètement finalisé. Les supports de fixation pour les trois caméras solaires autonomes 4G ont été soudés et vérifiés. Tracé de signal réseau 4G stable sur l’antenne ouest.',
    category: 'Fiche d\'intervention',
    fileName: 'Fiche_Audit_Fixation_SB_Signee.pdf',
    fileSize: '145.2 KB',
    location: {
      latitude: 6.136000,
      longitude: 1.218000,
      accuracy: 8,
      siteName: 'Siège Social - MaMa Holding S.A. (Lomé) (Simulation GPS)'
    },
    timestamp: '01/06/2026 à 14:15'
  },
  {
    id: 'int-2',
    projectId: 'it-2',
    author: 'Claigie Tchinda',
    role: 'Agent de Maintenance Technique',
    comment: 'Soumission et raccordement au dossier du devis révisé du fournisseur SOL-TECH pour la fourniture et la pose de 4 cellules solaires haute puissance 150W destinées aux cours des magasins B et C.',
    category: 'Devis',
    fileName: 'Devis_SOLTECH_Projecteurs_SB_V2.pdf',
    fileSize: '1.2 MB',
    location: {
      latitude: 6.115000,
      longitude: 1.189000,
      accuracy: 14,
      siteName: 'Site de Stockage Énergétique Ouest (Position auto-ajustée)'
    },
    timestamp: '02/06/2026 à 09:30'
  },
  {
    id: 'int-3',
    projectId: 'it-3',
    author: 'Modibo Ousmanou',
    role: 'Assistant Informatique',
    comment: 'Configuration du routage NAT et ouverture du port UDP sur le routeur central de l’agence. L’épreuve d’interconnexion système a fonctionné avec 100% de paquets d’émargement RH reçus sans perte à la DG.',
    category: 'Rapport technique',
    fileName: 'Rapport_Routage_NAT_Pointeuses.xlsx',
    fileSize: '42.8 KB',
    location: {
      latitude: 6.162000,
      longitude: 1.240000,
      accuracy: 5,
      siteName: 'Centre d’Ingénierie & Télécoms (Kékéli) (Simulation GPS)'
    },
    timestamp: '02/06/2026 à 11:20'
  }
];
