USE edunova_db;

CREATE TABLE IF NOT EXISTS `activity_log` (
  `id` varchar(36) NOT NULL,
  `utilisateurId` varchar(36) DEFAULT NULL,
  `actorRole` varchar(80) NOT NULL DEFAULT 'SYSTEM',
  `action` varchar(120) NOT NULL,
  `metadata` json DEFAULT NULL,
  `ipAddress` varchar(80) DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `IDX_activity_action_created` (`action`,`createdAt`),
  KEY `IDX_activity_user_created` (`utilisateurId`,`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET @has_activity_actor_role := (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'activity_log' AND COLUMN_NAME = 'actorRole'
);
SET @ddl := IF(@has_activity_actor_role = 0,
  'ALTER TABLE `activity_log` ADD COLUMN `actorRole` varchar(80) NOT NULL DEFAULT ''SYSTEM'' AFTER `utilisateurId`',
  'SELECT 1'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_activity_ip := (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'activity_log' AND COLUMN_NAME = 'ipAddress'
);
SET @ddl := IF(@has_activity_ip = 0,
  'ALTER TABLE `activity_log` ADD COLUMN `ipAddress` varchar(80) NULL AFTER `metadata`',
  'SELECT 1'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS `lesson_progress` (
  `id` varchar(36) NOT NULL,
  `candidatId` varchar(36) NOT NULL,
  `coursId` varchar(36) NOT NULL,
  `leconId` varchar(36) NOT NULL,
  `completed` tinyint NOT NULL DEFAULT 0,
  `watchSeconds` int unsigned NOT NULL DEFAULT 0,
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lesson_progress` (`candidatId`,`leconId`),
  KEY `IDX_lesson_progress_course` (`candidatId`,`coursId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
