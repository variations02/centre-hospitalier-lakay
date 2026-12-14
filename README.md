# Centre Hospitalier Lakay — Gestion Hôpital

Application web de gestion d'un hôpital : patients, médecins, consultations, prescriptions et utilisateurs, avec une page de connexion.

Projet de groupe du cours **Développement Web avec React JS** — ESIH, Licence 3 en Infogestion.
Professeur : **BELIZAIRE Mackendy** — Décembre 2026.

## Membres du groupe

- AUGUSTIN Princeley
- FABRE Patrice Laure
- OLIBRICE Holca
- EXINOR Jean Dawens
- JUSTABLE Isaac Newton

## Technologies

| Partie | Outils |
|---|---|
| Frontend | React 19, Vite, React Router |
| Backend | Node.js, Express, mysql2 |
| Base de données | MySQL / MariaDB (XAMPP, phpMyAdmin) |

## Structure du projet

```
react_final/
├── backend/
│   ├── db.js                          connexion MySQL
│   ├── index.js                       serveur Express (port 3000)
│   ├── routes/                        une route par table (CRUD)
│   │   ├── patient.js
│   │   ├── medecin.js
│   │   ├── consultation.js
│   │   ├── prescription.js
│   │   └── utilisateur.js             + route de connexion /login
│   ├── gestion_hopital.sql            base de données
│   └── ajout_medecin_et_donnees.sql   table medecin + données d'exemple
└── frontend/
    └── src/
        ├── main.jsx                   BrowserRouter
        ├── App.jsx                    routes + utilisateur connecté
        ├── App.css
        ├── utils.js                   formatage des dates
        └── components/
            ├── Connexion.jsx
            ├── Layout.jsx             en-tête et menu
            ├── Pagination.jsx         composant réutilisé par toutes les pages
            ├── Patient.jsx
            ├── Medecin.jsx
            ├── Consultation.jsx
            ├── Prescription.jsx
            └── Utilisateur.jsx
```

## Installation et lancement

**1. Base de données**

1. Démarrer **MySQL** dans XAMPP.
2. Dans phpMyAdmin, onglet *Importer* : importer `backend/gestion_hopital.sql`.
3. Sélectionner la base `gestion_hopital`, puis importer `backend/ajout_medecin_et_donnees.sql` (une seule fois).
4. Vérifier les paramètres de `backend/db.js` (`root`, mot de passe vide, `localhost`).

**Sous Windows**, un double-clic sur `lancer.bat` démarre le backend et le frontend en une fois. Sinon :

**2. Backend** (terminal 1)

```bash
cd backend
npm install
npm start
```

Le serveur démarre sur http://localhost:3000.

**3. Frontend** (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:5173.

**4. Connexion** — comptes de test de la base :

| Utilisateur | Mot de passe | Rôle |
|---|---|---|
| admin | admin123 | Administrateur |
| med | med123 | Médecin |
| secretaire | secret123 | Secrétaire |

## Fonctionnalités

- **Connexion** obligatoire avant d'accéder à l'application, et bouton de déconnexion.
- **CRUD complet** (ajouter, afficher, modifier, supprimer) sur les 5 pages : Patients, Médecins, Consultations, Prescriptions, Utilisateurs.
- **Pagination** (5, 10 ou 25 lignes) avec un composant réutilisable.
- **Filtres** (ceux du guide de l'API) : patients par sexe, médecins par spécialité, consultations par patient et par médecin.
- Dans une consultation, le patient et le médecin se choisissent dans des listes ; le téléphone du médecin se remplit automatiquement.
- Messages de succès (vert) et d'erreur (rouge) après chaque action.

## API REST (`http://localhost:3000/api`)

| Ressource | Routes |
|---|---|
| Patients | `GET /patients` (`?sexe=`), `GET /patients/:Id_Patient`, `POST /patients`, `PUT /patients/:Id_Patient`, `DELETE /patients/:Id_Patient` |
| Médecins | `GET /medecins` (`?specialite=`), `GET /medecins/:code_med`, `POST /medecins`, `PUT /medecins/:code_med`, `DELETE /medecins/:code_med` |
| Consultations | `GET /consultations` (`?code_pat=&code_med=`, jointure avec patient et medecin : nom, spécialité), `GET /consultations/:no_Consultation`, `POST /consultations`, `PUT /consultations/:no_Consultation`, `DELETE /consultations/:no_Consultation` |
| Prescriptions | `GET /prescriptions`, `POST /prescriptions`, `PUT /prescriptions`, `DELETE /prescriptions` (clé `no_consultation` + texte dans le corps JSON) |
| Utilisateurs | `POST /utilisateurs/login`, `GET /utilisateurs`, `GET /utilisateurs/:Id_Utilisateur`, `POST /utilisateurs`, `PUT /utilisateurs/:Id_Utilisateur`, `DELETE /utilisateurs/:Id_Utilisateur` |

Bonnes pratiques du guide de l'API appliquées dans le frontend : en-tête `Content-Type: application/json` pour POST et PUT, champs numériques envoyés comme nombres, vérification du statut HTTP (`res.ok`) et affichage de `data.error`, encodage des paramètres d'URL (`encodeURIComponent`).

## Règles métier

- Un patient qui a des consultations, ou une consultation qui a des prescriptions, ne peut pas être supprimé.
- Deux médecins ne peuvent pas avoir le même code, et deux utilisateurs ne peuvent pas avoir le même nom.
- Un utilisateur ne peut pas supprimer son propre compte.
- En modification d'un utilisateur, un mot de passe laissé vide n'est pas changé.
- L'API ne renvoie jamais les mots de passe.

## Limites et améliorations possibles

- Les mots de passe sont stockés en clair : il faudrait les hacher (bcrypt).
- L'API n'est pas protégée par un jeton (JWT) : la connexion ne protège que l'interface.
- Une consultation enregistre le nom du médecin en texte et non son code : une clé étrangère vers `medecin` serait plus fiable.
- La table `prescription` n'a pas d'identifiant propre : une colonne `id` auto-incrémentée simplifierait la modification et la suppression.
