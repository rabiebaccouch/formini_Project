-- EduNova Database Schema
SET FOREIGN_KEY_CHECKS = 0;
CREATE DATABASE IF NOT EXISTS `edunova_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `edunova_db`;

CREATE TABLE IF NOT EXISTS `utilisateur` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `prenom` VARCHAR(100) NOT NULL, `nom` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE, `motDePasse` VARCHAR(255) NOT NULL,
  `role` ENUM('CANDIDAT','FORMATEUR') NOT NULL,
  `avatar` VARCHAR(500) DEFAULT NULL, `bio` TEXT DEFAULT NULL,
  `langue` VARCHAR(10) NOT NULL DEFAULT 'fr',
  `niveauExperience` ENUM('DEBUTANT','INTERMEDIAIRE','AVANCE') NOT NULL DEFAULT 'DEBUTANT',
  `emailVerifie` TINYINT(1) NOT NULL DEFAULT 0, `actif` TINYINT(1) NOT NULL DEFAULT 1,
  `xp` INT UNSIGNED NOT NULL DEFAULT 0, `streakJours` INT UNSIGNED NOT NULL DEFAULT 0,
  `refreshToken` VARCHAR(500) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`), INDEX `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `candidat` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `utilisateurId` CHAR(36) NOT NULL UNIQUE,
  `objectifApprentissage` VARCHAR(255) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `formateur` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `utilisateurId` CHAR(36) NOT NULL UNIQUE,
  `specialite` VARCHAR(200) DEFAULT NULL,
  `statut` ENUM('EN_ATTENTE','VALIDE','REJETE','SUSPENDU') NOT NULL DEFAULT 'EN_ATTENTE',
  `noteGlobale` DECIMAL(3,2) DEFAULT 0.00,
  `totalEtudiants` INT UNSIGNED DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `administrateur` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `nom` VARCHAR(100) NOT NULL, `prenom` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE, `motDePasse` VARCHAR(255) NOT NULL,
  `superAdmin` TINYINT(1) NOT NULL DEFAULT 0, `actif` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `categorie` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `nom` VARCHAR(150) NOT NULL UNIQUE, `slug` VARCHAR(150) NOT NULL UNIQUE,
  `description` TEXT DEFAULT NULL, `icone` VARCHAR(50) DEFAULT 'book',
  `couleur` VARCHAR(20) DEFAULT '#7c3aed', `ordre` INT UNSIGNED DEFAULT 0,
  `actif` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cours` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `titre` VARCHAR(300) NOT NULL, `slug` VARCHAR(300) NOT NULL UNIQUE,
  `description` TEXT NOT NULL, `descriptionCourte` VARCHAR(500) DEFAULT NULL,
  `formateurId` CHAR(36) NOT NULL, `categorieId` CHAR(36) NOT NULL,
  `niveau` ENUM('DEBUTANT','INTERMEDIAIRE','AVANCE') NOT NULL DEFAULT 'DEBUTANT',
  `langue` VARCHAR(10) NOT NULL DEFAULT 'fr',
  `prix` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `imageUrl` VARCHAR(500) DEFAULT NULL, `videoIntro` VARCHAR(500) DEFAULT NULL,
  `statut` ENUM('BROUILLON','EN_REVISION','PUBLIE','ARCHIVE','REJETE') NOT NULL DEFAULT 'BROUILLON',
  `dureeTotal` INT UNSIGNED DEFAULT 0, `nombreLecons` INT UNSIGNED DEFAULT 0,
  `objectifs` JSON DEFAULT NULL, `prerequis` JSON DEFAULT NULL, `tags` JSON DEFAULT NULL,
  `noteGlobale` DECIMAL(3,2) DEFAULT 0.00, `nombreAvis` INT UNSIGNED DEFAULT 0,
  `nombreInscrits` INT UNSIGNED DEFAULT 0, `scoreMini` INT UNSIGNED DEFAULT 70,
  `isBestseller` TINYINT(1) NOT NULL DEFAULT 0, `isFeatured` TINYINT(1) NOT NULL DEFAULT 0,
  `publishedAt` DATETIME DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`formateurId`) REFERENCES `formateur`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`categorieId`) REFERENCES `categorie`(`id`) ON DELETE RESTRICT,
  FULLTEXT INDEX `ft_cours` (`titre`, `description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `section` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `coursId` CHAR(36) NOT NULL, `titre` VARCHAR(300) NOT NULL, `ordre` INT UNSIGNED NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `lecon` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `sectionId` CHAR(36) NOT NULL, `coursId` CHAR(36) NOT NULL,
  `titre` VARCHAR(300) NOT NULL, `type` ENUM('VIDEO','DOCUMENT','QUIZ','DEVOIR','TEXTE') NOT NULL DEFAULT 'VIDEO',
  `contenu` LONGTEXT DEFAULT NULL, `videoUrl` VARCHAR(500) DEFAULT NULL,
  `videoDuree` INT UNSIGNED DEFAULT 0, `ordre` INT UNSIGNED NOT NULL DEFAULT 0,
  `estGratuit` TINYINT(1) NOT NULL DEFAULT 0, `xpRecompense` INT UNSIGNED DEFAULT 10,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`sectionId`) REFERENCES `section`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `inscription` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `candidatId` CHAR(36) NOT NULL, `coursId` CHAR(36) NOT NULL,
  `dateInscription` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `progression` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `statut` ENUM('ACTIF','COMPLETE','ABANDONNE','SUSPENDU') NOT NULL DEFAULT 'ACTIF',
  `dateFin` DATETIME DEFAULT NULL, `certificatDisponible` TINYINT(1) NOT NULL DEFAULT 0,
  `derniereConnexionCours` DATETIME DEFAULT NULL, `scoreGlobal` DECIMAL(5,2) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_inscription` (`candidatId`, `coursId`),
  FOREIGN KEY (`candidatId`) REFERENCES `candidat`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `evaluation` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `coursId` CHAR(36) NOT NULL, `leconId` CHAR(36) DEFAULT NULL,
  `titre` VARCHAR(300) NOT NULL, `type` ENUM('QUIZ','EXAMEN_FINAL','DEVOIR') NOT NULL,
  `dureeMinutes` INT UNSIGNED DEFAULT 30, `scoreMinimum` INT UNSIGNED DEFAULT 70,
  `tentativesMax` INT UNSIGNED DEFAULT 3,
  `actif` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `quiz_question` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `evaluationId` CHAR(36) NOT NULL,
  `type` ENUM('SINGLE_CHOICE','MULTIPLE_CHOICE','TRUE_FALSE') NOT NULL DEFAULT 'SINGLE_CHOICE',
  `question` TEXT NOT NULL,
  `options` JSON NOT NULL,
  `correctAnswers` JSON NOT NULL,
  `explanation` TEXT DEFAULT NULL,
  `points` INT UNSIGNED NOT NULL DEFAULT 1,
  `ordre` INT UNSIGNED NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`evaluationId`) REFERENCES `evaluation`(`id`) ON DELETE CASCADE,
  INDEX `idx_quiz_question_eval` (`evaluationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `quiz_attempt` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `evaluationId` CHAR(36) NOT NULL,
  `candidatId` CHAR(36) NOT NULL,
  `answers` JSON NOT NULL,
  `score` DECIMAL(5,2) NOT NULL,
  `passed` TINYINT(1) NOT NULL DEFAULT 0,
  `durationSeconds` INT UNSIGNED NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`evaluationId`) REFERENCES `evaluation`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`candidatId`) REFERENCES `candidat`(`id`) ON DELETE CASCADE,
  INDEX `idx_quiz_attempt_eval` (`evaluationId`),
  INDEX `idx_quiz_attempt_candidate` (`candidatId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `certificat` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `inscriptionId` CHAR(36) NOT NULL UNIQUE, `candidatId` CHAR(36) NOT NULL, `coursId` CHAR(36) NOT NULL,
  `codeVerification` VARCHAR(50) NOT NULL UNIQUE, `qrCodeUrl` VARCHAR(500) DEFAULT NULL,
  `pdfUrl` VARCHAR(500) DEFAULT NULL, `scoreObtenu` DECIMAL(5,2) NOT NULL,
  `dateEmission` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, `valide` TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (`inscriptionId`) REFERENCES `inscription`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`candidatId`) REFERENCES `candidat`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `notification` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `utilisateurId` CHAR(36) NOT NULL,
  `type` ENUM('INSCRIPTION','PROGRESSION','QUIZ','CERTIFICAT','MESSAGE','SYSTEME','PROMO') NOT NULL,
  `titre` VARCHAR(200) NOT NULL, `message` TEXT NOT NULL,
  `lien` VARCHAR(500) DEFAULT NULL, `lue` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE,
  INDEX `idx_notif_user` (`utilisateurId`), INDEX `idx_notif_lue` (`lue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `message` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `expediteurId` CHAR(36) NOT NULL, `destinataireId` CHAR(36) NOT NULL,
  `coursId` CHAR(36) DEFAULT NULL, `contenu` TEXT NOT NULL, `lu` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`expediteurId`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`destinataireId`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE SET NULL,
  INDEX `idx_message_thread` (`expediteurId`, `destinataireId`, `createdAt`),
  INDEX `idx_message_unread` (`destinataireId`, `lu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `avis` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `coursId` CHAR(36) NOT NULL, `candidatId` CHAR(36) NOT NULL,
  `note` TINYINT UNSIGNED NOT NULL, `commentaire` TEXT DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_avis` (`coursId`, `candidatId`),
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`candidatId`) REFERENCES `candidat`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `lesson_progress` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `candidatId` CHAR(36) NOT NULL,
  `coursId` CHAR(36) NOT NULL,
  `leconId` CHAR(36) NOT NULL,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `watchSeconds` INT UNSIGNED NOT NULL DEFAULT 0,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_lesson_progress` (`candidatId`, `leconId`),
  FOREIGN KEY (`candidatId`) REFERENCES `candidat`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`leconId`) REFERENCES `lecon`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `assignment` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `coursId` CHAR(36) NOT NULL,
  `titre` VARCHAR(300) NOT NULL,
  `description` TEXT NOT NULL,
  `dueAt` DATETIME DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `submission` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `assignmentId` CHAR(36) NOT NULL,
  `candidatId` CHAR(36) NOT NULL,
  `contenu` LONGTEXT DEFAULT NULL,
  `fileUrl` VARCHAR(500) DEFAULT NULL,
  `grade` DECIMAL(5,2) DEFAULT NULL,
  `feedback` TEXT DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`assignmentId`) REFERENCES `assignment`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`candidatId`) REFERENCES `candidat`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `activity_log` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `utilisateurId` CHAR(36) DEFAULT NULL,
  `actorRole` VARCHAR(80) NOT NULL DEFAULT 'SYSTEM',
  `action` VARCHAR(120) NOT NULL,
  `metadata` JSON DEFAULT NULL,
  `ipAddress` VARCHAR(80) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur`(`id`) ON DELETE SET NULL,
  INDEX `idx_activity_action_created` (`action`, `createdAt`),
  INDEX `idx_activity_user` (`utilisateurId`, `createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `payment` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `utilisateurId` CHAR(36) NOT NULL,
  `coursId` CHAR(36) DEFAULT NULL,
  `amount` DECIMAL(10,2) NOT NULL,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'USD',
  `status` ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  `providerRef` VARCHAR(255) DEFAULT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`coursId`) REFERENCES `cours`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `support_ticket` (
  `id` CHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  `type` VARCHAR(40) NOT NULL DEFAULT 'ticket',
  `subject` VARCHAR(160) NOT NULL,
  `message` TEXT NOT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `courseId` CHAR(36) DEFAULT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_support_status_created` (`status`, `createdAt`),
  INDEX `idx_support_type_created` (`type`, `createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed categories
INSERT INTO `categorie` (`id`, `nom`, `slug`, `icone`, `ordre`) VALUES
  (UUID(),'Informatique','informatique','code',1),(UUID(),'IA & ML','ia-ml','brain',2),
  (UUID(),'Data Science','data-science','database',3),(UUID(),'Cybersecurity','cybersecurite','shield',4),
  (UUID(),'Cloud & DevOps','cloud-devops','cloud',5),(UUID(),'Networks & Telecoms','reseaux','globe',6),
  (UUID(),'Design','design','palette',7),(UUID(),'Commerce','commerce','credit-card',8),
  (UUID(),'Civil Engineering','genie-civil','building',9),(UUID(),'Mechanical Engineering','genie-mecanique','wrench',10),
  (UUID(),'Electrical Engineering','genie-electrique','bolt',11),(UUID(),'Energy Engineering','energetique','atom',12),
  (UUID(),'Mathematics','mathematiques','calculator',13),(UUID(),'Physics','physique','atom',14),
  (UUID(),'Business','business','briefcase',15),(UUID(),'Marketing','marketing','megaphone',16),
  (UUID(),'Architecture','architecture','building',17),(UUID(),'Languages','langues','message',18);

-- Seed admin account (password: admin123)
INSERT INTO `administrateur` (`id`,`nom`,`prenom`,`email`,`motDePasse`,`superAdmin`,`actif`) VALUES
  (UUID(),'Admin','Formini','admin@formini.com','$2b$12$6l14RGGhI/sqRXNysUYIu.W8.vykWghwa6zCn0nKsHYjpYqsYrMaS','1','1')
ON DUPLICATE KEY UPDATE
  `motDePasse` = VALUES(`motDePasse`),
  `superAdmin` = VALUES(`superAdmin`),
  `actif` = VALUES(`actif`);

SET FOREIGN_KEY_CHECKS = 1;
