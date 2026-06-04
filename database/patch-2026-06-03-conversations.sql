USE edunova_db;

CREATE TABLE IF NOT EXISTS `conversation` (
  `id` varchar(36) NOT NULL,
  `type` enum('DIRECT','GROUP') NOT NULL DEFAULT 'DIRECT',
  `titre` varchar(180) DEFAULT NULL,
  `avatar` varchar(500) DEFAULT NULL,
  `createdById` varchar(36) NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `IDX_conversation_createdById` (`createdById`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `conversation_member` (
  `id` varchar(36) NOT NULL,
  `conversationId` varchar(36) NOT NULL,
  `utilisateurId` varchar(36) NOT NULL,
  `role` enum('OWNER','ADMIN','MEMBER') NOT NULL DEFAULT 'MEMBER',
  `muted` tinyint NOT NULL DEFAULT 0,
  `pinned` tinyint NOT NULL DEFAULT 0,
  `archived` tinyint NOT NULL DEFAULT 0,
  `leftAt` datetime DEFAULT NULL,
  `joinedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `UX_conversation_member_user` (`conversationId`,`utilisateurId`),
  KEY `IDX_conversation_member_user` (`utilisateurId`),
  CONSTRAINT `FK_conversation_member_conversation` FOREIGN KEY (`conversationId`) REFERENCES `conversation` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_conversation_member_user` FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `message_recipient` (
  `id` varchar(36) NOT NULL,
  `messageId` varchar(36) NOT NULL,
  `utilisateurId` varchar(36) NOT NULL,
  `deliveredAt` datetime DEFAULT NULL,
  `readAt` datetime DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `UX_message_recipient_user` (`messageId`,`utilisateurId`),
  KEY `IDX_message_recipient_user_read` (`utilisateurId`,`readAt`),
  CONSTRAINT `FK_message_recipient_message` FOREIGN KEY (`messageId`) REFERENCES `message` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_message_recipient_user` FOREIGN KEY (`utilisateurId`) REFERENCES `utilisateur` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET @has_message_conversation := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'message'
    AND COLUMN_NAME = 'conversationId'
);
SET @ddl := IF(@has_message_conversation = 0,
  'ALTER TABLE `message` ADD COLUMN `conversationId` varchar(36) NULL AFTER `coursId`, ADD INDEX `IDX_message_conversation` (`conversationId`)',
  'SELECT 1'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
