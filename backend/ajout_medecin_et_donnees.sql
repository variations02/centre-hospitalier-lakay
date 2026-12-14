-- ------------------------------------------------------------
-- A importer dans phpMyAdmin APRES gestion_hopital.sql
-- 1) ajoute la table `medecin` decrite dans le guide de l'API
-- 2) ajoute quelques donnees d'exemple pour remplir les tableaux
-- ------------------------------------------------------------

USE `gestion_hopital`;

-- 1) Table medecin (guide : code_med, nom, prenom, specialite, tel)
CREATE TABLE IF NOT EXISTS `medecin` (
  `code_med` varchar(10) NOT NULL,
  `nom` varchar(50) DEFAULT NULL,
  `prenom` varchar(50) DEFAULT NULL,
  `specialite` varchar(50) DEFAULT NULL,
  `tel` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`code_med`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT IGNORE INTO `medecin` (`code_med`, `nom`, `prenom`, `specialite`, `tel`) VALUES
('MED01', 'Pierre', 'Claire', 'Cardiologie', '+509 3845-6789'),
('MED02', 'Joseph', 'Marc', 'Pediatrie', '+509 3712-1111'),
('MED03', 'Louis', 'Nadia', 'Medecine generale', '+509 4455-2222'),
('MED04', 'Celestin', 'Rodrigue', 'Gynecologie', '+509 3698-3333');

-- 2) Donnees d'exemple (patients, consultations, prescriptions)
INSERT IGNORE INTO `patient` (`Id_Patient`, `Nom`, `Prenom`, `Sexe`, `Tel`, `Adresse`, `Email`, `Date_enregistrement`) VALUES
(1, 'Jean', 'Marc', 'Masculin', '+509 3712-3456', 'Delmas 33, Port-au-Prince', 'marc.jean@gmail.com', '2026-12-01'),
(2, 'Augustin', 'Nadege', 'Feminin', '+509 4012-7788', 'Petion-Ville', 'nadege.a@gmail.com', '2026-12-02'),
(3, 'Desir', 'Kervens', 'Masculin', '+509 3156-9900', 'Carrefour', NULL, '2026-12-03'),
(4, 'Charles', 'Mirlande', 'Feminin', '+509 4790-1234', 'Tabarre 27', 'mirlande.c@yahoo.fr', '2026-12-05'),
(5, 'Paul', 'Wilson', 'Masculin', '+509 3344-5566', 'Croix-des-Bouquets', NULL, '2026-12-06'),
(6, 'Etienne', 'Rose-Marie', 'Feminin', '+509 4121-6332', 'Delmas 75', 'rosemarie.e@gmail.com', '2026-12-08');

INSERT IGNORE INTO `consultation` (`no_Consultation`, `Id_Patient`, `Nom_Prenom_medecin`, `Telephone`, `Poids`, `Taille_cm`, `Diagnostique`, `Date_Consultation`) VALUES
(1, 1, 'Pierre Claire', '+509 3845-6789', 78, 175, 'Hypertension legere', '2026-12-08'),
(2, 2, 'Louis Nadia', '+509 4455-2222', 62, 163, 'Grippe saisonniere', '2026-12-09'),
(3, 3, 'Joseph Marc', '+509 3712-1111', 30, 132, 'Otite', '2026-12-10'),
(4, 4, 'Celestin Rodrigue', '+509 3698-3333', 70, 168, 'Suivi de grossesse', '2026-12-11'),
(5, 1, 'Pierre Claire', '+509 3845-6789', 77, 175, 'Controle tensionnel', '2026-12-14');

INSERT IGNORE INTO `prescription` (`no_consultation`, `prescription`) VALUES
(1, 'Amlodipine 5 mg, 1 comprime par jour'),
(1, 'Reduire le sel'),
(2, 'Paracetamol 500 mg, 3 fois par jour pendant 3 jours'),
(3, 'Amoxicilline sirop, 2 fois par jour pendant 7 jours'),
(4, 'Acide folique, 1 comprime par jour');

-- 3) Donnees de demonstration supplementaires (pour arriver a 20 patients,
--    8 medecins, 20 consultations et 20 prescriptions)
INSERT IGNORE INTO `medecin` (`code_med`, `nom`, `prenom`, `specialite`, `tel`) VALUES
('MED05', 'Toussaint', 'Guerda', 'Dermatologie', '+509 3622-4411'),
('MED06', 'Etienne', 'Wilner', 'Chirurgie', '+509 4878-1290'),
('MED07', 'Bazile', 'Fabienne', 'Ophtalmologie', '+509 3190-5576'),
('MED08', 'Dorvil', 'Jacques', 'Medecine generale', '+509 4467-8823');

INSERT IGNORE INTO `patient` (`Id_Patient`, `Nom`, `Prenom`, `Sexe`, `Tel`, `Adresse`, `Email`, `Date_enregistrement`) VALUES
(7, 'Augustin', 'Princeley', 'Masculin', '+509 3801-2244', 'Delmas 31', 'princeley.augustin@gmail.com', '2026-12-08'),
(8, 'Fabre', 'Patrice Laure', 'Masculin', '+509 3925-6610', 'Petion-Ville', NULL, '2026-12-08'),
(9, 'Olibrice', 'Holca', 'Feminin', '+509 4610-3387', 'Tabarre 41', NULL, '2026-12-09'),
(10, 'Exinor', 'Jean Dawens', 'Masculin', '+509 3478-9021', 'Carrefour', NULL, '2026-12-09'),
(11, 'Justable', 'Isaac Newton', 'Masculin', '+509 4122-7765', 'Croix-des-Bouquets', NULL, '2026-12-10'),
(12, 'Jean Louis', 'Stephane Richeca', 'Masculin', '+509 3711-4580', 'Delmas 65', NULL, '2026-12-10'),
(13, 'Dolne', 'Emmanuela', 'Feminin', '+509 4388-1236', 'Kenscoff', NULL, '2026-12-11'),
(14, 'Joseph', 'Naivelande', 'Feminin', '+509 3260-9974', 'Port-au-Prince', NULL, '2026-12-11'),
(15, 'Pierre-Louis', 'Fabienne', 'Feminin', '+509 3555-2109', 'Turgeau', 'fabienne.pl@gmail.com', '2026-12-12'),
(16, 'Saint-Fleur', 'Ricardo', 'Masculin', '+509 4701-3345', 'Bourdon', NULL, '2026-12-12'),
(17, 'Baptiste', 'Wideline', 'Feminin', '+509 3488-6612', 'Martissant', NULL, '2026-12-13'),
(18, 'Noel', 'Jameson', 'Masculin', '+509 4256-7788', 'Delmas 19', 'jameson.noel@yahoo.fr', '2026-12-13'),
(19, 'Cadet', 'Mackenson', 'Masculin', '+509 3167-4490', 'Canape-Vert', NULL, '2026-12-14'),
(20, 'Valcourt', 'Guerline', 'Feminin', '+509 4933-2051', 'Thomassin', NULL, '2026-12-14');

INSERT IGNORE INTO `consultation` (`no_Consultation`, `Id_Patient`, `Nom_Prenom_medecin`, `Telephone`, `Poids`, `Taille_cm`, `Diagnostique`, `Date_Consultation`) VALUES
(6, 7, 'Dorvil Jacques', '+509 4467-8823', 72, 178, 'Paludisme', '2026-12-08'),
(7, 8, 'Etienne Wilner', '+509 4878-1290', 70, 174, 'Entorse de la cheville', '2026-12-08'),
(8, 9, 'Toussaint Guerda', '+509 3622-4411', 61, 165, 'Eczema', '2026-12-09'),
(9, 10, 'Louis Nadia', '+509 4455-2222', 80, 182, 'Gastrite', '2026-12-09'),
(10, 11, 'Bazile Fabienne', '+509 3190-5576', 69, 175, 'Conjonctivite', '2026-12-10'),
(11, 12, 'Pierre Claire', '+509 3845-6789', 64, 167, 'Palpitations', '2026-12-10'),
(12, 13, 'Louis Nadia', '+509 4455-2222', 55, 158, 'Migraine', '2026-12-11'),
(13, 14, 'Dorvil Jacques', '+509 4467-8823', 60, 163, 'Fievre typhoide', '2026-12-11'),
(14, 15, 'Etienne Wilner', '+509 4878-1290', 67, 170, 'Appendicite', '2026-12-12'),
(15, 16, 'Joseph Marc', '+509 3712-1111', 40, 150, 'Bronchite', '2026-12-12'),
(16, 17, 'Celestin Rodrigue', '+509 3698-3333', 63, 162, 'Infection urinaire', '2026-12-13'),
(17, 18, 'Pierre Claire', '+509 3845-6789', 88, 180, 'Hypertension', '2026-12-13'),
(18, 19, 'Toussaint Guerda', '+509 3622-4411', 74, 176, 'Acne', '2026-12-14'),
(19, 20, 'Louis Nadia', '+509 4455-2222', 59, 161, 'Anemie', '2026-12-14'),
(20, 5, 'Etienne Wilner', '+509 4878-1290', 82, 179, 'Fracture du poignet', '2026-12-14');

INSERT IGNORE INTO `prescription` (`no_consultation`, `prescription`) VALUES
(5, 'Continuer Amlodipine 5 mg'),
(6, 'Coartem, 4 comprimes 2 fois par jour pendant 3 jours'),
(7, 'Repos, bandage et Ibuprofene 400 mg pendant 5 jours'),
(8, 'Creme hydratante 2 fois par jour'),
(9, 'Omeprazole 20 mg avant le petit dejeuner'),
(10, 'Collyre antibiotique, 1 goutte 3 fois par jour'),
(11, 'Electrocardiogramme a faire'),
(12, 'Ibuprofene 400 mg en cas de douleur'),
(13, 'Ciprofloxacine 500 mg, 2 fois par jour pendant 7 jours'),
(14, 'Intervention chirurgicale programmee'),
(15, 'Sirop contre la toux, 3 fois par jour'),
(16, 'Boire 2 litres d eau par jour'),
(17, 'Losartan 50 mg, 1 comprime par jour'),
(18, 'Gel au peroxyde de benzoyle le soir'),
(19, 'Sulfate ferreux 200 mg, 1 comprime par jour'),
(20, 'Platre pendant 4 semaines');
