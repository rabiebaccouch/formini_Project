USE edunova_db;

INSERT INTO `administrateur` (`id`,`nom`,`prenom`,`email`,`motDePasse`,`superAdmin`,`actif`) VALUES
  (UUID(),'Admin','Formini','admin@formini.com','$2b$12$6l14RGGhI/sqRXNysUYIu.W8.vykWghwa6zCn0nKsHYjpYqsYrMaS','1','1')
ON DUPLICATE KEY UPDATE
  `motDePasse` = VALUES(`motDePasse`),
  `superAdmin` = VALUES(`superAdmin`),
  `actif` = VALUES(`actif`);
