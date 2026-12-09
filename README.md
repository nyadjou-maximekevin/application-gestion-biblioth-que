# Gestion de bibliothèque

Application web pour gérer une petite bibliothèque : catalogue de livres, membres inscrits, emprunts et retours,
avec un tableau de statistiques.

Projet de formation réalisé en JavaScript, avec une API REST Node.js / Express et une base MySQL.

## Fonctionnalités

- **Livres** : ajout, modification, suppression, recherche par titre, auteur ou ISBN, nombre d'exemplaires disponibles
- **Membres** : inscription, modification, suppression, recherche
- **Emprunts** :
  - un emprunt est refusé si plus aucun exemplaire n'est disponible ;
  - le stock du livre baisse à l'emprunt et remonte au retour ;
  - statut « en cours », « retourné » ou « en retard », avec un filtre par statut
- **Statistiques** : nombre de livres, d'exemplaires disponibles, de membres, d'emprunts en cours et en retard
- Interface en une page, avec navigation par onglets et fenêtres de saisie

## Stack

| Partie | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript (sans framework, `fetch`) |
| Backend | Node.js, Express, `mysql2`, CORS |
| Base de données | MySQL (clés étrangères, index, jeu de données d'exemple) |

## Base de données

Trois tables reliées :

```mermaid
erDiagram
  LIVRES ||--o{ EMPRUNTS : "est emprunté"
  MEMBRES ||--o{ EMPRUNTS : emprunte
  LIVRES {
    int id
    string titre
    string auteur
    string isbn
    string categorie
    int quantite_disponible
  }
  MEMBRES {
    int id
    string nom
    string prenom
    string email
    string telephone
  }
  EMPRUNTS {
    int id
    int livre_id
    int membre_id
    date date_emprunt
    date date_retour_prevue
    string statut
  }
```

Supprimer un livre ou un membre supprime aussi ses emprunts (`ON DELETE CASCADE`).

## Lancer le projet

Prérequis : Node.js et un serveur MySQL (XAMPP, WAMP ou MySQL Server).

**1. Base de données** : exécuter le script, qui crée la base `bibliotheque` et ajoute des données d'exemple.

```bash
mysql -u root -p < src/database/BDD.sql
```

**2. API** (http://localhost:3000)

Les identifiants MySQL se règlent en haut de `src/frontend/server.js` (par défaut `root`, sans mot de passe).

```bash
cd src/frontend
npm install
npm start
```

**3. Interface** : ouvrir `src/frontend/index.html` dans le navigateur.

## API

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/livres` | Liste des livres |
| `GET` | `/api/livres/:id` | Un livre |
| `POST` | `/api/livres` | Ajouter un livre |
| `PUT` | `/api/livres/:id` | Modifier un livre |
| `DELETE` | `/api/livres/:id` | Supprimer un livre |
| `GET` `POST` | `/api/membres` | Lister ou ajouter des membres |
| `GET` `PUT` `DELETE` | `/api/membres/:id` | Lire, modifier ou supprimer un membre |
| `GET` | `/api/emprunts` | Emprunts avec le titre du livre et le nom du membre |
| `POST` | `/api/emprunts` | Créer un emprunt (vérifie la disponibilité) |
| `PUT` | `/api/emprunts/:id/retour` | Enregistrer le retour d'un livre |
| `DELETE` | `/api/emprunts/:id` | Supprimer un emprunt |
| `GET` | `/api/statistiques` | Chiffres clés de la bibliothèque |

## Structure

```
src/
├── database/BDD.sql     création des tables, index et données d'exemple
└── frontend/
    ├── server.js        API Express connectée à MySQL
    ├── index.html       interface
    ├── app.js           appels à l'API et affichage
    └── style.css
```

## Pistes d'amélioration

- Lire les identifiants MySQL depuis un fichier `.env` (`dotenv` est déjà installé)
- Déplacer `server.js` dans `src/backend/`
- Passer automatiquement les emprunts en « en retard » après la date de retour prévue
- Ajouter des tests sur l'API

## Auteur

**Maxime Nyadjou**, développeur Full Stack Angular / NestJS
[GitHub](https://github.com/nyadjou-maximekevin) · [LinkedIn](https://www.linkedin.com/in/maxime-nyadjou-a55765396)
