CREATE DATABASE IF NOT EXISTS bibliotheque;

-- Utilisation de la base de données
USE bibliotheque;

-- ============================================
-- TABLE: livres
-- Stocke tous les livres de la bibliothèque
-- ============================================
CREATE TABLE livres (
    -- Clé primaire auto-incrémentée
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Informations du livre
    titre VARCHAR(255) NOT NULL,           -- Titre obligatoire
    auteur VARCHAR(255) NOT NULL,          -- Auteur obligatoire
    isbn VARCHAR(50) UNIQUE,               -- ISBN unique (peut être vide)
    categorie VARCHAR(100),                -- Catégorie (Roman, Science, etc.)
    annee_publication INT,                 -- Année de publication
    quantite_disponible INT DEFAULT 1,     -- Nombre d'exemplaires disponibles
    
    -- Date d'ajout automatique
    date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: membres
-- Stocke les informations des membres
-- ============================================
CREATE TABLE membres (
    -- Clé primaire auto-incrémentée
    id INT AUTO_INCREMENT PRIMARY KEY,
  id INT AUTO_INCREMENT PRIMARY KEY ,   
    -- Informations personnelles
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,    -- Email unique obligatoire
    telephone VARCHAR(20),                 -- Téléphone optionnel
    
    -- Date d'inscription automatique
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: emprunts
-- Gère les emprunts de livres par les membres
-- ============================================
CREATE TABLE emprunts (
    -- Clé primaire auto-incrémentée
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Références vers les autres tables
    livre_id INT,                          -- ID du livre emprunté
    membre_id INT,                         -- ID du membre qui emprunte
    
    -- Dates de l'emprunt
    date_emprunt DATE NOT NULL,            -- Date de l'emprunt
    date_retour_prevue DATE NOT NULL,      -- Date prévue de retour
    date_retour_effective DATE,            -- Date réelle de retour (NULL si pas encore retourné)
    
    -- Statut de l'emprunt
    statut ENUM('en_cours', 'retourne', 'en_retard') DEFAULT 'en_cours',
    
    -- Clés étrangères (relations avec les autres tables)
    FOREIGN KEY (livre_id) REFERENCES livres(id) ON DELETE CASCADE,
    FOREIGN KEY (membre_id) REFERENCES membres(id) ON DELETE CASCADE
);

-- ============================================
-- INDEX pour améliorer les performances
-- ============================================
-- Index sur les colonnes fréquemment recherchées
CREATE INDEX idx_livre_titre ON livres(titre);
CREATE INDEX idx_livre_auteur ON livres(auteur);
CREATE INDEX idx_membre_nom ON membres(nom);
CREATE INDEX idx_membre_email ON membres(email);
CREATE INDEX idx_emprunt_statut ON emprunts(statut);

-- ============================================
-- DONNÉES DE TEST (Optionnel)
-- Quelques données pour tester l'application
-- ============================================

-- Insertion de livres d'exemple
INSERT INTO livres (titre, auteur, isbn, categorie, annee_publication, quantite_disponible) VALUES
('Le Petit Prince', 'Antoine de Saint-Exupéry', '978-2070612758', 'Roman', 1943, 3),
('1984', 'George Orwell', '978-0451524935', 'Science-fiction', 1949, 2),
('Harry Potter à l''école des sorciers', 'J.K. Rowling', '978-2070584628', 'Fantasy', 1997, 5),
('L''Étranger', 'Albert Camus', '978-2070360024', 'Roman', 1942, 2),
('Sapiens', 'Yuval Noah Harari', '978-2226257017', 'Histoire', 2011, 4);

-- Insertion de membres d'exemple
INSERT INTO membres (nom, prenom, email, telephone) VALUES
('Dupont', 'Jean', 'jean.dupont@email.com', '0612345678'),
('Martin', 'Sophie', 'sophie.martin@email.com', '0623456789'),
('Bernard', 'Lucas', 'lucas.bernard@email.com', '0634567890'),
('Dubois', 'Marie', 'marie.dubois@email.com', '0645678901');

-- Insertion d'emprunts d'exemple
INSERT INTO emprunts (livre_id, membre_id, date_emprunt, date_retour_prevue, statut) VALUES
(1, 1, '2025-10-01', '2025-10-15', 'en_cours'),
(2, 2, '2025-10-05', '2025-10-19', 'en_cours'),
(3, 3, '2025-09-20', '2025-10-04', 'en_retard');

-- ============================================
-- VÉRIFICATION
-- ============================================
-- Afficher toutes les tables créées
SHOW TABLES;

-- Afficher la structure de chaque table
DESCRIBE livres;
DESCRIBE membres;
DESCRIBE emprunts;