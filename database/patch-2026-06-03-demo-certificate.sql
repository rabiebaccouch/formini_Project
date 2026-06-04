USE edunova_db;

SET @trainer_id := (SELECT `id` FROM `formateur` ORDER BY `createdAt` LIMIT 1);
SET @candidate_id := (SELECT `id` FROM `candidat` ORDER BY `id` LIMIT 1);
SET @category_id := (SELECT `id` FROM `categorie` WHERE `slug` = 'ia-ml' LIMIT 1);
SET @course_id := COALESCE((SELECT `id` FROM `cours` WHERE `slug` = 'machine-learning-a-z-python-r' LIMIT 1), UUID());
SET @inscription_id := COALESCE((SELECT `id` FROM `inscription` WHERE `candidatId` = @candidate_id AND `coursId` = @course_id LIMIT 1), UUID());

INSERT INTO `cours` (
  `id`, `titre`, `slug`, `description`, `descriptionCourte`, `formateurId`, `categorieId`,
  `niveau`, `langue`, `prix`, `imageUrl`, `statut`, `dureeTotal`, `nombreLecons`,
  `objectifs`, `tags`, `noteGlobale`, `nombreAvis`, `nombreInscrits`, `scoreMini`,
  `isBestseller`, `isFeatured`, `publishedAt`
) VALUES (
  @course_id, 'Machine Learning A-Z: Python & R', 'machine-learning-a-z-python-r',
  'A practical AI and machine learning course for certificate verification demos.',
  'Build real machine learning workflows with Python and R.', @trainer_id, @category_id,
  'INTERMEDIAIRE', 'en', '49.00',
  'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',
  'PUBLIE', 2520, 186,
  JSON_ARRAY('Understand supervised learning', 'Train machine learning models', 'Evaluate model quality'),
  JSON_ARRAY('ai', 'machine-learning', 'python', 'r'),
  '4.90', 124, 89420, 70, 1, 1, NOW()
) ON DUPLICATE KEY UPDATE
  `statut` = 'PUBLIE',
  `formateurId` = VALUES(`formateurId`),
  `categorieId` = VALUES(`categorieId`),
  `nombreLecons` = VALUES(`nombreLecons`),
  `noteGlobale` = VALUES(`noteGlobale`);

INSERT INTO `inscription` (
  `id`, `candidatId`, `coursId`, `dateInscription`, `progression`, `statut`,
  `dateFin`, `certificatDisponible`, `scoreGlobal`, `createdAt`, `updatedAt`
) VALUES (
  @inscription_id, @candidate_id, @course_id, NOW(), '100.00', 'COMPLETE',
  NOW(), 1, '96.00', NOW(), NOW()
) ON DUPLICATE KEY UPDATE
  `progression` = '100.00',
  `statut` = 'COMPLETE',
  `certificatDisponible` = 1,
  `scoreGlobal` = '96.00',
  `dateFin` = NOW();

INSERT INTO `certificat` (
  `id`, `inscriptionId`, `candidatId`, `coursId`, `codeVerification`,
  `scoreObtenu`, `dateEmission`, `valide`
) VALUES (
  UUID(), @inscription_id, @candidate_id, @course_id, 'FORM-2026-DEMO-CERT',
  '96.00', NOW(), 1
) ON DUPLICATE KEY UPDATE
  `inscriptionId` = VALUES(`inscriptionId`),
  `candidatId` = VALUES(`candidatId`),
  `coursId` = VALUES(`coursId`),
  `scoreObtenu` = VALUES(`scoreObtenu`),
  `valide` = 1;
