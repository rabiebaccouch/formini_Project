USE `edunova_db`;

ALTER TABLE `categorie`
  MODIFY `icone` VARCHAR(50) DEFAULT 'book';

ALTER TABLE `utilisateur`
  ADD COLUMN IF NOT EXISTS `niveauExperience` ENUM('DEBUTANT','INTERMEDIAIRE','AVANCE') NOT NULL DEFAULT 'DEBUTANT' AFTER `langue`;

INSERT INTO `categorie` (`id`, `nom`, `slug`, `description`, `icone`, `couleur`, `ordre`, `actif`) VALUES
  (UUID(),'Informatique','informatique','Web, mobile, backend development, and software architecture.','code','#38bdf8',1,1),
  (UUID(),'IA & ML','ia-ml','Machine learning, deep learning, NLP, and applied AI.','brain','#a78bfa',2,1),
  (UUID(),'Data Science','data-science','Data analysis, visualization, statistics, and BI workflows.','database','#22d3ee',3,1),
  (UUID(),'Cybersecurity','cybersecurite','Ethical hacking, network defense, and secure engineering.','shield','#fb7185',4,1),
  (UUID(),'Cloud & DevOps','cloud-devops','Cloud architecture, CI/CD, containers, and platform operations.','cloud','#60a5fa',5,1),
  (UUID(),'Networks & Telecoms','reseaux','Networking, telecom systems, routing, and infrastructure.','globe','#34d399',6,1),
  (UUID(),'Design','design','UI/UX, product design, prototyping, and visual systems.','palette','#f472b6',7,1),
  (UUID(),'Commerce','commerce','Sales, ecommerce, retail operations, and commercial strategy.','credit-card','#f59e0b',8,1),
  (UUID(),'Civil Engineering','genie-civil','Structures, construction, materials, and engineering calculations.','building','#a16207',9,1),
  (UUID(),'Mechanical Engineering','genie-mecanique','Mechanical design, CAD, thermodynamics, and manufacturing.','wrench','#94a3b8',10,1),
  (UUID(),'Electrical Engineering','genie-electrique','Electronics, power systems, circuits, and automation.','bolt','#facc15',11,1),
  (UUID(),'Energy Engineering','energetique','Energy systems, renewables, efficiency, and thermal systems.','atom','#4ade80',12,1),
  (UUID(),'Mathematics','mathematiques','Calculus, algebra, probability, and engineering mathematics.','calculator','#818cf8',13,1),
  (UUID(),'Physics','physique','Mechanics, electricity, waves, optics, and applied physics.','atom','#2dd4bf',14,1),
  (UUID(),'Business','business','Management, entrepreneurship, leadership, and strategy.','briefcase','#22c55e',15,1),
  (UUID(),'Marketing','marketing','Digital campaigns, analytics, funnels, and brand growth.','megaphone','#f97316',16,1),
  (UUID(),'Architecture','architecture','Architectural design, planning, rendering, and presentation.','building','#c084fc',17,1),
  (UUID(),'Languages','langues','Professional language skills, communication, and exam preparation.','message','#06b6d4',18,1)
ON DUPLICATE KEY UPDATE
  `description` = VALUES(`description`),
  `icone` = VALUES(`icone`),
  `couleur` = VALUES(`couleur`),
  `ordre` = VALUES(`ordre`),
  `actif` = 1;

SET @sami_user_id := COALESCE((SELECT `id` FROM `utilisateur` WHERE `email` = 'sami@formini.com' LIMIT 1), UUID());

INSERT INTO `utilisateur` (`id`, `prenom`, `nom`, `email`, `motDePasse`, `role`, `avatar`, `bio`, `langue`, `niveauExperience`, `emailVerifie`, `actif`, `xp`, `streakJours`)
VALUES
  (@sami_user_id, 'Sami', 'Mansouri', 'sami@formini.com', '$2b$12$kJ8TP9JlV29iJHpWFHXAcOT4u534HF3odPaSX8UC.eDBqcYitGuvG', 'FORMATEUR', NULL, 'Senior trainer specialized in machine learning and applied AI.', 'fr', 'AVANCE', 1, 1, 4500, 30)
ON DUPLICATE KEY UPDATE
  `prenom` = VALUES(`prenom`),
  `nom` = VALUES(`nom`),
  `role` = 'FORMATEUR',
  `bio` = VALUES(`bio`),
  `emailVerifie` = 1,
  `actif` = 1;

INSERT INTO `formateur` (`id`, `utilisateurId`, `specialite`, `statut`, `noteGlobale`, `totalEtudiants`)
VALUES
  (UUID(), @sami_user_id, 'ML & AI', 'VALIDE', 4.80, 1280)
ON DUPLICATE KEY UPDATE
  `specialite` = VALUES(`specialite`),
  `statut` = 'VALIDE',
  `noteGlobale` = VALUES(`noteGlobale`),
  `totalEtudiants` = VALUES(`totalEtudiants`);
