USE edunova_db;

CREATE TABLE IF NOT EXISTS `support_ticket` (
  `id` varchar(36) NOT NULL,
  `type` varchar(40) NOT NULL DEFAULT 'ticket',
  `subject` varchar(160) NOT NULL,
  `message` text NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `courseId` varchar(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'OPEN',
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `idx_support_status_created` (`status`,`createdAt`),
  KEY `idx_support_type_created` (`type`,`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
