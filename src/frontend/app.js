// ============================================
// CONFIGURATION DE L'APPLICATION
// ============================================
// URL de base de l'API (serveur Node.js)
const API_URL = 'http://localhost:3000/api';

// Variables globales pour stocker les données
let livresData = [];      // Tous les livres
let membresData = [];     // Tous les membres
let empruntsDatGKa = [];    // Tous les emprunts

// ============================================
// INITIALISATION AU CHARGEMENT DE LA PAGE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Application démarrée');
    initNavigation();   // Active les boutons de navigation
    initModals();       // Configure les fenêtres pop-up
    initForms();        // Configure les formulaires
    loadData();         // Charge les données depuis l'API
});

// ============================================
// NAVIGATION ENTRE SECTIONS
// ============================================
function initNavigation() {
    // Récupère tous les boutons de navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    
    // Ajoute un événement clic sur chaque bouton
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchSection(btn.dataset.section);
        });
    });
}

function switchSection(section) {
    // Met à jour les boutons (actif/inactif)
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.section === section);
    });

    // Cache toutes les sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    // Affiche la section sélectionnée
    document.getElementById(`${section}-section`).classList.add('active');

    // Si on ouvre les statistiques, les charger
    if (section === 'statistiques') {
        loadStatistiques();
    }
}

// ============================================
// GESTION DES MODALS (FENÊTRES POP-UP)
// ============================================
function initModals() {
    // === LIVRE ===
    document.getElementById('btn-ajouter-livre').addEventListener('click', () => {
        openModal('livre');
    });
    document.getElementById('btn-annuler-livre').addEventListener('click', () => {
        closeModal('livre');
    });

    // === MEMBRE ===
    document.getElementById('btn-ajouter-membre').addEventListener('click', () => {
        openModal('membre');
    });
    document.getElementById('btn-annuler-membre').addEventListener('click', () => {
        closeModal('membre');
    });

    // === EMPRUNT ===
    document.getElementById('btn-nouvel-emprunt').addEventListener('click', () => {
        openModal('emprunt');
        loadSelectOptions(); // Remplit les listes déroulantes
    });
    document.getElementById('btn-annuler-emprunt').addEventListener('click', () => {
        closeModal('emprunt');
    });

    // Fermer avec le bouton X
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    // Fermer en cliquant en dehors du modal
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // Dates par défaut pour les emprunts
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('emprunt-date').value = today;
    
    const in14Days = new Date();
    in14Days.setDate(in14Days.getDate() + 14);
    document.getElementById('emprunt-retour').value = in14Days.toISOString().split('T')[0];
}

function openModal(type) {
    document.getElementById(`modal-${type}`).style.display = 'block';
    if (type !== 'emprunt') {
        document.getElementById(`form-${type}`).reset();
        document.getElementById(`${type}-id`).value = '';
        document.getElementById(`modal-${type}-title`).textContent = 
            type === 'livre' ? 'Ajouter un livre' : 'Ajouter un membre';
    }
}

function closeModal(type) {
    document.getElementById(`modal-${type}`).style.display = 'none';
}

// ============================================
// GESTION DES FORMULAIRES
// ============================================
function initForms() {
    // Soumission formulaire livre
    document.getElementById('form-livre').addEventListener('submit', async (e) => {
        e.preventDefault(); // Empêche le rechargement de la page
        await saveLivre();
    });

    // Soumission formulaire membre
    document.getElementById('form-membre').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveMembre();
    });

    // Soumission formulaire emprunt
    document.getElementById('form-emprunt').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveEmprunt();
    });

    // Recherche en temps réel - Livres
    document.getElementById('search-livre').addEventListener('input', (e) => {
        filterLivres(e.target.value);
    });

    // Recherche en temps réel - Membres
    document.getElementById('search-membre').addEventListener('input', (e) => {
        filterMembres(e.target.value);
    });

    // Filtre statut emprunts
    document.getElementById('filter-statut').addEventListener('change', (e) => {
        filterEmprunts(e.target.value);
    });
}

// ============================================
// CHARGEMENT DES DONNÉES DEPUIS L'API
// ============================================
async function loadData() {
    await loadLivres();
    await loadMembres();
    await loadEmprunts();
}

// === LIVRES ===
async function loadLivres() {
    try {
        const response = await fetch(`${API_URL}/livres`);
        if (!response.ok) throw new Error('Erreur serveur');
        livresData = await response.json();
        displayLivres(livresData);
    } catch (error) {
        console.error('Erreur:', error);
        alert('⚠️ Erreur de connexion. Vérifiez que le serveur est démarré (npm start)');
    }
}

// === MEMBRES ===
async function loadMembres() {
    try {
        const response = await fetch(`${API_URL}/membres`);
        if (!response.ok) throw new Error('Erreur serveur');
        membresData = await response.json();
        displayMembres(membresData);
    } catch (error) {
        console.error('Erreur:', error);
    }
}

// === EMPRUNTS ===
async function loadEmprunts() {
    try {
        const response = await fetch(`${API_URL}/emprunts`);
        if (!response.ok) throw new Error('Erreur serveur');
        empruntsData = await response.json();
        displayEmprunts(empruntsData);
    } catch (error) {
        console.error('Erreur:', error);
    }
}

// ============================================
// AFFICHAGE DES LIVRES
// ============================================
function displayLivres(livres) {
    const tbody = document.getElementById('livres-list');
    
    if (livres.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px;">Aucun livre trouvé</td></tr>';
        return;
    }

    tbody.innerHTML = livres.map(livre => `
        <tr>
            <td>${livre.id}</td>
            <td>${livre.titre}</td>
            <td>${livre.auteur}</td>
            <td>${livre.isbn || '-'}</td>
            <td>${livre.categorie || '-'}</td>
            <td>${livre.annee_publication || '-'}</td>
            <td>${livre.quantite_disponible}</td>
            <td>
                <button class="btn-edit" onclick="editLivre(${livre.id})">Modifier</button>
                <button class="btn-danger" onclick="deleteLivre(${livre.id})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

// Filtrer les livres selon la recherche
function filterLivres(search) {
    const filtered = livresData.filter(livre => 
        livre.titre.toLowerCase().includes(search.toLowerCase()) ||
        livre.auteur.toLowerCase().includes(search.toLowerCase()) ||
        (livre.isbn && livre.isbn.toLowerCase().includes(search.toLowerCase()))
    );
    displayLivres(filtered);
}

// Enregistrer un livre (ajouter ou modifier)
async function saveLivre() {
    const id = document.getElementById('livre-id').value;
    const livre = {
        titre: document.getElementById('livre-titre').value,
        auteur: document.getElementById('livre-auteur').value,
        isbn: document.getElementById('livre-isbn').value,
        categorie: document.getElementById('livre-categorie').value,
        annee_publication: document.getElementById('livre-annee').value || null,
        quantite_disponible: parseInt(document.getElementById('livre-quantite').value)
    };

    try {
        const url = id ? `${API_URL}/livres/${id}` : `${API_URL}/livres`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(livre)
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert(id ? '✅ Livre modifié avec succès!' : '✅ Livre ajouté avec succès!');
        closeModal('livre');
        await loadLivres();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors de l\'enregistrement du livre');
    }
}

// Modifier un livre
async function editLivre(id) {
    const livre = livresData.find(l => l.id === id);
    if (!livre) return;

    document.getElementById('livre-id').value = livre.id;
    document.getElementById('livre-titre').value = livre.titre;
    document.getElementById('livre-auteur').value = livre.auteur;
    document.getElementById('livre-isbn').value = livre.isbn || '';
    document.getElementById('livre-categorie').value = livre.categorie || '';
    document.getElementById('livre-annee').value = livre.annee_publication || '';
    document.getElementById('livre-quantite').value = livre.quantite_disponible;
    
    document.getElementById('modal-livre-title').textContent = 'Modifier le livre';
    openModal('livre');
}

// Supprimer un livre
async function deleteLivre(id) {
    if (!confirm('⚠️ Voulez-vous vraiment supprimer ce livre?')) return;

    try {
        const response = await fetch(`${API_URL}/livres/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert('✅ Livre supprimé avec succès!');
        await loadLivres();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors de la suppression du livre');
    }
}

// ============================================
// AFFICHAGE DES MEMBRES
// ============================================
function displayMembres(membres) {
    const tbody = document.getElementById('membres-list');
    
    if (membres.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">Aucun membre trouvé</td></tr>';
        return;
    }

    tbody.innerHTML = membres.map(membre => `
        <tr>
            <td>${membre.id}</td>
            <td>${membre.nom}</td>
            <td>${membre.prenom}</td>
            <td>${membre.email}</td>
            <td>${membre.telephone || '-'}</td>
            <td>${new Date(membre.date_inscription).toLocaleDateString('fr-FR')}</td>
            <td>
                <button class="btn-edit" onclick="editMembre(${membre.id})">Modifier</button>
                <button class="btn-danger" onclick="deleteMembre(${membre.id})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

// Filtrer les membres selon la recherche
function filterMembres(search) {
    const filtered = membresData.filter(membre => 
        membre.nom.toLowerCase().includes(search.toLowerCase()) ||
        membre.prenom.toLowerCase().includes(search.toLowerCase()) ||
        membre.email.toLowerCase().includes(search.toLowerCase())
    );
    displayMembres(filtered);
}

// Enregistrer un membre
async function saveMembre() {
    const id = document.getElementById('membre-id').value;
    const membre = {
        nom: document.getElementById('membre-nom').value,
        prenom: document.getElementById('membre-prenom').value,
        email: document.getElementById('membre-email').value,
        telephone: document.getElementById('membre-telephone').value
    };

    try {
        const url = id ? `${API_URL}/membres/${id}` : `${API_URL}/membres`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(membre)
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert(id ? '✅ Membre modifié avec succès!' : '✅ Membre ajouté avec succès!');
        closeModal('membre');
        await loadMembres();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors de l\'enregistrement du membre');
    }
}

// Modifier un membre
async function editMembre(id) {
    const membre = membresData.find(m => m.id === id);
    if (!membre) return;

    document.getElementById('membre-id').value = membre.id;
    document.getElementById('membre-nom').value = membre.nom;
    document.getElementById('membre-prenom').value = membre.prenom;
    document.getElementById('membre-email').value = membre.email;
    document.getElementById('membre-telephone').value = membre.telephone || '';
    
    document.getElementById('modal-membre-title').textContent = 'Modifier le membre';
    openModal('membre');
}

// Supprimer un membre
async function deleteMembre(id) {
    if (!confirm('⚠️ Voulez-vous vraiment supprimer ce membre?')) return;

    try {
        const response = await fetch(`${API_URL}/membres/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert('✅ Membre supprimé avec succès!');
        await loadMembres();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors de la suppression du membre');
    }
}

// ============================================
// AFFICHAGE DES EMPRUNTS
// ============================================
function displayEmprunts(emprunts) {
    const tbody = document.getElementById('emprunts-list');
    
    if (emprunts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px;">Aucun emprunt trouvé</td></tr>';
        return;
    }

    tbody.innerHTML = emprunts.map(emprunt => `
        <tr>
            <td>${emprunt.id}</td>
            <td>${emprunt.livre_titre}</td>
            <td>${emprunt.membre_nom} ${emprunt.membre_prenom}</td>
            <td>${new Date(emprunt.date_emprunt).toLocaleDateString('fr-FR')}</td>
            <td>${new Date(emprunt.date_retour_prevue).toLocaleDateString('fr-FR')}</td>
            <td>${emprunt.date_retour_effective ? new Date(emprunt.date_retour_effective).toLocaleDateString('fr-FR') : '-'}</td>
            <td><span class="status-badge status-${emprunt.statut}">${emprunt.statut.replace('_', ' ')}</span></td>
            <td>
                ${emprunt.statut === 'en_cours' || emprunt.statut === 'en_retard' ? 
                    `<button class="btn-success" onclick="retournerLivre(${emprunt.id})">Retourner</button>` : ''}
                <button class="btn-danger" onclick="deleteEmprunt(${emprunt.id})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

// Filtrer les emprunts par statut
function filterEmprunts(statut) {
    if (!statut) {
        displayEmprunts(empruntsData);
        return;
    }
    const filtered = empruntsData.filter(e => e.statut === statut);
    displayEmprunts(filtered);
}

// Charger les options des listes déroulantes
function loadSelectOptions() {
    // Livres disponibles
    const livreSelect = document.getElementById('emprunt-livre');
    livreSelect.innerHTML = '<option value="">Sélectionner un livre</option>' +
        livresData
            .filter(l => l.quantite_disponible > 0)
            .map(l => `<option value="${l.id}">${l.titre} - ${l.auteur}</option>`)
            .join('');

    // Membres
    const membreSelect = document.getElementById('emprunt-membre');
    membreSelect.innerHTML = '<option value="">Sélectionner un membre</option>' +
        membresData
            .map(m => `<option value="${m.id}">${m.nom} ${m.prenom}</option>`)
            .join('');
}

// Enregistrer un emprunt
async function saveEmprunt() {
    const emprunt = {
        livre_id: parseInt(document.getElementById('emprunt-livre').value),
        membre_id: parseInt(document.getElementById('emprunt-membre').value),
        date_emprunt: document.getElementById('emprunt-date').value,
        date_retour_prevue: document.getElementById('emprunt-retour').value
    };

    try {
        const response = await fetch(`${API_URL}/emprunts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(emprunt)
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert('✅ Emprunt créé avec succès!');
        closeModal('emprunt');
        await loadEmprunts();
        await loadLivres();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors de la création de l\'emprunt');
    }
}

// Retourner un livre
async function retournerLivre(id) {
    if (!confirm('Confirmer le retour de ce livre?')) return;

    try {
        const response = await fetch(`${API_URL}/emprunts/${id}/retour`, {
            method: 'PUT'
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert('✅ Livre retourné avec succès!');
        await loadEmprunts();
        await loadLivres();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors du retour du livre');
    }
}

// Supprimer un emprunt
async function deleteEmprunt(id) {
    if (!confirm('⚠️ Voulez-vous vraiment supprimer cet emprunt?')) return;

    try {
        const response = await fetch(`${API_URL}/emprunts/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Erreur serveur');
        
        alert('✅ Emprunt supprimé avec succès!');
        await loadEmprunts();
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur lors de la suppression de l\'emprunt');
    }
}

// ============================================
// STATISTIQUES
// ============================================
async function loadStatistiques() {
    try {
        const response = await fetch(`${API_URL}/statistiques`);
        if (!response.ok) throw new Error('Erreur serveur');
        const stats = await response.json();

        document.getElementById('stat-total-livres').textContent = stats.totalLivres || 0;
        document.getElementById('stat-livres-disponibles').textContent = stats.livresDisponibles || 0;
        document.getElementById('stat-total-membres').textContent = stats.totalMembres || 0;
        document.getElementById('stat-emprunts-cours').textContent = stats.empruntsCours || 0;
        document.getElementById('stat-emprunts-retard').textContent = stats.empruntsRetard || 0;
    } catch (error) {
        console.error('Erreur:', error);
    }
}