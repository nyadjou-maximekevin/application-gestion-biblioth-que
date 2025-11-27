// ============================================
// IMPORTATION DES MODULES
// ============================================
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

// ============================================
// CONFIGURATION DE L'APPLICATION
// ============================================
const app = express();
const PORT = 3000;

// Middleware pour parser le JSON
app.use(express.json());

// Middleware CORS (permet au navigateur de communiquer avec le serveur)
app.use(cors());

// ============================================
// CONNEXION À LA BASE DE DONNÉES MYSQL
// ============================================
const db = mysql.createConnection({
    host: 'localhost',        // Adresse du serveur MySQL
    user: 'root',             // Nom d'utilisateur MySQL (change si nécessaire)
    password: '',             // Mot de passe MySQL (à modifier selon ta config)
    database: 'bibliotheque'  // Nom de la base de données
});

// Connexion à MySQL
db.connect((err) => {
    if (err) {
        console.error('❌ Erreur de connexion à MySQL:', err);
        process.exit(1);
    }
    console.log('✅ Connecté à la base de données MySQL');
});

// ============================================
// ROUTES API - LIVRES
// ============================================

// GET - Récupérer tous les livres
app.get('/api/livres', (req, res) => {
    const query = 'SELECT * FROM livres ORDER BY id DESC';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        res.json(results);
    });
});

// GET - Récupérer un livre par ID
app.get('/api/livres/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM livres WHERE id = ?';
    
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Livre non trouvé' });
        }
        res.json(results[0]);
    });
});

// POST - Ajouter un nouveau livre
app.post('/api/livres', (req, res) => {
    const { titre, auteur, isbn, categorie, annee_publication, quantite_disponible } = req.body;
    
    // Validation des données obligatoires
    if (!titre || !auteur) {
        return res.status(400).json({ error: 'Titre et auteur sont obligatoires' });
    }
    
    const query = `
        INSERT INTO livres (titre, auteur, isbn, categorie, annee_publication, quantite_disponible)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    db.query(query, [titre, auteur, isbn, categorie, annee_publication, quantite_disponible || 1], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Un livre avec cet ISBN existe déjà' });
            }
            return res.status(500).json({ error: 'Erreur lors de l\'ajout du livre' });
        }
        res.status(201).json({ 
            message: 'Livre ajouté avec succès',
            id: result.insertId 
        });
    });
});

// PUT - Modifier un livre
app.put('/api/livres/:id', (req, res) => {
    const { id } = req.params;
    const { titre, auteur, isbn, categorie, annee_publication, quantite_disponible } = req.body;
    
    if (!titre || !auteur) {
        return res.status(400).json({ error: 'Titre et auteur sont obligatoires' });
    }
    
    const query = `
        UPDATE livres 
        SET titre = ?, auteur = ?, isbn = ?, categorie = ?, 
            annee_publication = ?, quantite_disponible = ?
        WHERE id = ?
    `;
    
    db.query(query, [titre, auteur, isbn, categorie, annee_publication, quantite_disponible, id], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur lors de la modification' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Livre non trouvé' });
        }
        res.json({ message: 'Livre modifié avec succès' });
    });
});

// DELETE - Supprimer un livre
app.delete('/api/livres/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM livres WHERE id = ?';
    
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur lors de la suppression' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Livre non trouvé' });
        }
        res.json({ message: 'Livre supprimé avec succès' });
    });
});

// ============================================
// ROUTES API - MEMBRES
// ============================================

// GET - Récupérer tous les membres
app.get('/api/membres', (req, res) => {
    const query = 'SELECT * FROM membres ORDER BY id DESC';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        res.json(results);
    });
});

// GET - Récupérer un membre par ID
app.get('/api/membres/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM membres WHERE id = ?';
    
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Membre non trouvé' });
        }
        res.json(results[0]);
    });
});

// POST - Ajouter un nouveau membre
app.post('/api/membres', (req, res) => {
    const { nom, prenom, email, telephone } = req.body;
    
    if (!nom || !prenom || !email) {
        return res.status(400).json({ error: 'Nom, prénom et email sont obligatoires' });
    }
    
    const query = `
        INSERT INTO membres (nom, prenom, email, telephone)
        VALUES (?, ?, ?, ?)
    `;
    
    db.query(query, [nom, prenom, email, telephone], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Un membre avec cet email existe déjà' });
            }
            return res.status(500).json({ error: 'Erreur lors de l\'ajout du membre' });
        }
        res.status(201).json({ 
            message: 'Membre ajouté avec succès',
            id: result.insertId 
        });
    });
});

// PUT - Modifier un membre
app.put('/api/membres/:id', (req, res) => {
    const { id } = req.params;
    const { nom, prenom, email, telephone } = req.body;
    
    if (!nom || !prenom || !email) {
        return res.status(400).json({ error: 'Nom, prénom et email sont obligatoires' });
    }
    
    const query = `
        UPDATE membres 
        SET nom = ?, prenom = ?, email = ?, telephone = ?
        WHERE id = ?
    `;
    
    db.query(query, [nom, prenom, email, telephone, id], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur lors de la modification' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Membre non trouvé' });
        }
        res.json({ message: 'Membre modifié avec succès' });
    });
});

// DELETE - Supprimer un membre
app.delete('/api/membres/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM membres WHERE id = ?';
    
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur lors de la suppression' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Membre non trouvé' });
        }
        res.json({ message: 'Membre supprimé avec succès' });
    });
});

// ============================================
// ROUTES API - EMPRUNTS
// ============================================

// GET - Récupérer tous les emprunts avec infos complètes
app.get('/api/emprunts', (req, res) => {
    const query = `
        SELECT 
            e.id,
            e.livre_id,
            e.membre_id,
            e.date_emprunt,
            e.date_retour_prevue,
            e.date_retour_effective,
            e.statut,
            l.titre AS livre_titre,
            l.auteur AS livre_auteur,
            m.nom AS membre_nom,
            m.prenom AS membre_prenom
        FROM emprunts e
        JOIN livres l ON e.livre_id = l.id
        JOIN membres m ON e.membre_id = m.id
        ORDER BY e.id DESC
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        // Mise à jour automatique du statut en_retard
        const today = new Date().toISOString().split('T')[0];
        results.forEach(emprunt => {
            if (emprunt.statut === 'en_cours' && emprunt.date_retour_prevue < today) {
                emprunt.statut = 'en_retard';
                // Mise à jour en base
                db.query('UPDATE emprunts SET statut = ? WHERE id = ?', ['en_retard', emprunt.id]);
            }
        });
        
        res.json(results);
    });
});

// POST - Créer un nouvel emprunt
app.post('/api/emprunts', (req, res) => {
    const { livre_id, membre_id, date_emprunt, date_retour_prevue } = req.body;
    
    if (!livre_id || !membre_id || !date_emprunt || !date_retour_prevue) {
        return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
    }
    
    // Vérifier la disponibilité du livre
    const checkQuery = 'SELECT quantite_disponible FROM livres WHERE id = ?';
    
    db.query(checkQuery, [livre_id], (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Livre non trouvé' });
        }
        
        if (results[0].quantite_disponible <= 0) {
            return res.status(400).json({ error: 'Livre non disponible' });
        }
        
        // Créer l'emprunt
        const insertQuery = `
            INSERT INTO emprunts (livre_id, membre_id, date_emprunt, date_retour_prevue, statut)
            VALUES (?, ?, ?, ?, 'en_cours')
        `;
        
        db.query(insertQuery, [livre_id, membre_id, date_emprunt, date_retour_prevue], (err, result) => {
            if (err) {
                console.error('Erreur:', err);
                return res.status(500).json({ error: 'Erreur lors de la création de l\'emprunt' });
            }
            
            // Décrémenter la quantité disponible
            const updateQuery = 'UPDATE livres SET quantite_disponible = quantite_disponible - 1 WHERE id = ?';
            db.query(updateQuery, [livre_id], (err) => {
                if (err) {
                    console.error('Erreur:', err);
                }
            });
            
            res.status(201).json({ 
                message: 'Emprunt créé avec succès',
                id: result.insertId 
            });
        });
    });
});

// PUT - Retourner un livre (marquer comme retourné)
app.put('/api/emprunts/:id/retour', (req, res) => {
    const { id } = req.params;
    const today = new Date().toISOString().split('T')[0];
    
    // Récupérer l'emprunt
    const getQuery = 'SELECT livre_id FROM emprunts WHERE id = ?';
    
    db.query(getQuery, [id], (err, results) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Emprunt non trouvé' });
        }
        
        const livre_id = results[0].livre_id;
        
        // Marquer comme retourné
        const updateQuery = `
            UPDATE emprunts 
            SET date_retour_effective = ?, statut = 'retourne'
            WHERE id = ?
        `;
        
        db.query(updateQuery, [today, id], (err) => {
            if (err) {
                console.error('Erreur:', err);
                return res.status(500).json({ error: 'Erreur lors du retour' });
            }
            
            // Incrémenter la quantité disponible
            const incrementQuery = 'UPDATE livres SET quantite_disponible = quantite_disponible + 1 WHERE id = ?';
            db.query(incrementQuery, [livre_id], (err) => {
                if (err) {
                    console.error('Erreur:', err);
                }
            });
            
            res.json({ message: 'Livre retourné avec succès' });
        });
    });
});

// DELETE - Supprimer un emprunt
app.delete('/api/emprunts/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM emprunts WHERE id = ?';
    
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Erreur:', err);
            return res.status(500).json({ error: 'Erreur lors de la suppression' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Emprunt non trouvé' });
        }
        res.json({ message: 'Emprunt supprimé avec succès' });
    });
});

// ============================================
// ROUTES API - STATISTIQUES
// ============================================

// GET - Statistiques globales
app.get('/api/statistiques', (req, res) => {
    const queries = {
        totalLivres: 'SELECT COUNT(*) as count FROM livres',
        livresDisponibles: 'SELECT SUM(quantite_disponible) as count FROM livres',
        totalMembres: 'SELECT COUNT(*) as count FROM membres',
        empruntsCours: 'SELECT COUNT(*) as count FROM emprunts WHERE statut = "en_cours"',
        empruntsRetard: 'SELECT COUNT(*) as count FROM emprunts WHERE statut = "en_retard"'
    };
    
    const stats = {};
    let completed = 0;
    
    Object.keys(queries).forEach(key => {
        db.query(queries[key], (err, results) => {
            if (err) {
                console.error('Erreur:', err);
                stats[key] = 0;
            } else {
                stats[key] = results[0].count || 0;
            }
            
            completed++;
            if (completed === Object.keys(queries).length) {
                res.json(stats);
            }
        });
    });
});

// ============================================
// ROUTE PAR DÉFAUT
// ============================================
app.get('/', (req, res) => {
    res.json({
        message: 'API Gestion de Bibliothèque',
        version: '1.0.0',
        endpoints: {
            livres: '/api/livres',
            membres: '/api/membres',
            emprunts: '/api/emprunts',
            statistiques: '/api/statistiques'
        }
    });
});

// ============================================
// DÉMARRAGE DU SERVEUR
// ============================================
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📚 API disponible sur http://localhost:${PORT}/api`);
});