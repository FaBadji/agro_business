# Documentation Backend — Agro-Business

## Stack technique

- **Framework** : Laravel 13 (PHP 8.5)
- **Base de données** : PostgreSQL (AlwaysData)
- **Authentification** : Laravel Sanctum (tokens Bearer)
- **Architecture** : API REST

---

## Structure du projet

```
back/
├── app/
│   ├── Http/Controllers/
│   │   ├── AuthController.php        # Inscription, connexion, déconnexion
│   │   ├── CategorieController.php   # CRUD catégories
│   │   ├── ProduitController.php     # CRUD produits + catalogue
│   │   ├── PanierController.php      # Gestion du panier
│   │   ├── CommandeController.php    # Commandes client/agriculteur
│   │   ├── SignalementController.php # Signalements
│   │   └── AdminController.php       # Back-office admin
│   ├── Models/
│   │   ├── User.php
│   │   ├── Categorie.php
│   │   ├── Produit.php
│   │   ├── Panier.php
│   │   ├── Commande.php
│   │   └── Signalement.php
│   └── Policies/
│       └── ProduitPolicy.php         # Autorisation update/delete produit
├── database/migrations/              # Toutes les migrations
├── routes/
│   ├── api.php                       # Routes API REST
│   └── web.php                       # Route /docs (Swagger UI)
└── public/
    ├── swagger.json                  # Spécification OpenAPI
    └── docs/index.html               # Interface Swagger UI
```

---

## Base de données

### Table `users`
| Colonne    | Type    | Description                        |
|------------|---------|------------------------------------|
| id         | bigint  | Clé primaire                       |
| nom        | string  | Nom de famille                     |
| prenom     | string  | Prénom                             |
| email      | string  | Email unique                       |
| telephone  | string  | Téléphone unique (utilisé pour login) |
| adresse    | string  | Adresse (optionnel)                |
| role       | enum    | `admin`, `agriculteur`, `client`   |
| password   | string  | Mot de passe hashé                 |

### Table `categories`
| Colonne     | Type   | Description       |
|-------------|--------|-------------------|
| id          | bigint | Clé primaire      |
| nom         | string | Nom               |
| description | string | Description       |

### Table `produits`
| Colonne      | Type    | Description                              |
|--------------|---------|------------------------------------------|
| id           | bigint  | Clé primaire                             |
| user_id      | bigint  | FK → users (agriculteur propriétaire)   |
| categorie_id | bigint  | FK → categories                          |
| nom          | string  | Nom du produit                           |
| description  | text    | Description                              |
| prix         | decimal | Prix unitaire                            |
| quantite     | integer | Stock disponible                         |
| image        | string  | URL de l'image (optionnel)              |
| region       | string  | Région de production                     |
| type_vente   | enum    | `gros`, `detail`, `les_deux`            |
| statut       | enum    | `en_attente`, `approuve`, `rejete`      |

### Table `paniers`
| Colonne | Type   | Description           |
|---------|--------|-----------------------|
| id      | bigint | Clé primaire          |
| user_id | bigint | FK → users (client)  |

### Table `panier_produit` (pivot)
| Colonne    | Type    | Description        |
|------------|---------|--------------------|
| panier_id  | bigint  | FK → paniers       |
| produit_id | bigint  | FK → produits      |
| quantite   | integer | Quantité ajoutée   |

### Table `commandes`
| Colonne   | Type    | Description                                      |
|-----------|---------|--------------------------------------------------|
| id        | bigint  | Clé primaire                                     |
| client_id | bigint  | FK → users (client)                             |
| total     | decimal | Montant total                                    |
| statut    | enum    | `en_attente`, `acceptee`, `refusee`, `livree`   |

### Table `commande_produit` (pivot)
| Colonne       | Type    | Description          |
|---------------|---------|----------------------|
| commande_id   | bigint  | FK → commandes       |
| produit_id    | bigint  | FK → produits        |
| quantite      | integer | Quantité commandée   |
| prix_unitaire | decimal | Prix au moment de la commande |

### Table `signalements`
| Colonne          | Type   | Description                       |
|------------------|--------|-----------------------------------|
| id               | bigint | Clé primaire                      |
| client_id        | bigint | FK → users                        |
| produit_id       | bigint | FK → produits (optionnel)        |
| motif            | string | Motif du signalement              |
| description      | text   | Détails                           |
| statut           | enum   | `ouvert`, `traite`, `ferme`      |

---

## Authentification

L'API utilise **Laravel Sanctum** avec des tokens Bearer.

- La connexion se fait par **numéro de téléphone + mot de passe**
- Chaque requête protégée nécessite le header : `Authorization: Bearer {token}`
- Le token est généré à l'inscription et à la connexion
- Le token est révoqué à la déconnexion

---

## Rôles et permissions

| Rôle        | Permissions                                                         |
|-------------|---------------------------------------------------------------------|
| admin       | Tout : gestion utilisateurs, modération produits, signalements, stats |
| agriculteur | CRUD ses propres produits, consulter/traiter ses commandes reçues  |
| client      | Catalogue, panier, commandes, signalements                         |

La vérification des droits sur les produits est gérée par `ProduitPolicy` :
- Seul le propriétaire du produit ou un admin peut le modifier/supprimer.

---

## Routes API

### Publiques (sans token)

| Méthode | URL                     | Description                    |
|---------|-------------------------|--------------------------------|
| POST    | /api/register           | Inscription                    |
| POST    | /api/login              | Connexion (téléphone + mdp)   |
| GET     | /api/produits           | Catalogue (produits approuvés) |
| GET     | /api/produits/{id}      | Détail d'un produit            |
| GET     | /api/categories         | Liste des catégories           |
| GET     | /api/categories/{id}    | Détail d'une catégorie         |

### Authentifiées (token requis)

#### Auth
| Méthode | URL       | Description              |
|---------|-----------|--------------------------|
| POST    | /api/logout | Déconnexion            |
| GET     | /api/me     | Profil connecté         |

#### Panier
| Méthode | URL                           | Description                  |
|---------|-------------------------------|------------------------------|
| GET     | /api/panier                   | Consulter le panier          |
| POST    | /api/panier/produits          | Ajouter un produit           |
| DELETE  | /api/panier/produits/{id}     | Retirer un produit           |
| DELETE  | /api/panier                   | Vider le panier              |

#### Produits (agriculteur)
| Méthode | URL                    | Description             |
|---------|------------------------|-------------------------|
| POST    | /api/produits          | Créer un produit        |
| PUT     | /api/produits/{id}     | Modifier un produit     |
| DELETE  | /api/produits/{id}     | Supprimer un produit    |
| GET     | /api/mes-produits      | Mes produits            |

#### Commandes
| Méthode | URL                              | Description                       |
|---------|----------------------------------|-----------------------------------|
| POST    | /api/commandes                   | Passer une commande (depuis panier) |
| GET     | /api/commandes/mes-commandes     | Mes commandes (client)            |
| GET     | /api/commandes/recues            | Commandes reçues (agriculteur)    |
| GET     | /api/commandes/{id}              | Détail d'une commande             |
| PATCH   | /api/commandes/{id}/statut       | Accepter, refuser, puis renseigner le statut livré       |

#### Signalements
| Méthode | URL                  | Description           |
|---------|----------------------|-----------------------|
| POST    | /api/signalements    | Créer un signalement  |

#### Admin
| Méthode | URL                                   | Description                    |
|---------|---------------------------------------|--------------------------------|
| GET     | /api/admin/utilisateurs               | Liste des utilisateurs         |
| PUT     | /api/admin/utilisateurs/{id}          | Modifier un utilisateur        |
| DELETE  | /api/admin/utilisateurs/{id}          | Supprimer un utilisateur       |
| GET     | /api/admin/produits/en-attente        | Produits à modérer             |
| PATCH   | /api/admin/produits/{id}/moderer      | Approuver / rejeter            |
| GET     | /api/admin/statistiques               | Statistiques globales          |
| GET     | /api/admin/signalements               | Liste des signalements         |
| PATCH   | /api/admin/signalements/{id}/statut   | Traiter un signalement         |
| GET     | /api/admin/commandes                  | Toutes les commandes           |
| POST    | /api/admin/categories                 | Créer une catégorie            |
| PUT     | /api/admin/categories/{id}            | Modifier une catégorie         |
| DELETE  | /api/admin/categories/{id}            | Supprimer une catégorie        |

---

## Filtres disponibles sur le catalogue

`GET /api/produits` accepte les paramètres suivants :

| Paramètre    | Type    | Exemple        |
|--------------|---------|----------------|
| categorie_id | integer | `?categorie_id=1` |
| region       | string  | `?region=Thiès`   |
| prix_min     | number  | `?prix_min=100`   |
| prix_max     | number  | `?prix_max=1000`  |
| search       | string  | `?search=mil`     |

Les résultats sont paginés (12 par page).

---

## Documentation interactive

Une interface Swagger UI est accessible à l'adresse :

```
http://localhost:8000/docs
```

La spécification OpenAPI est disponible à :

```
http://localhost:8000/swagger.json
```

---

## Lancer le projet

```bash
# Installer les dépendances
"C:/php85/php.exe" /c/Users/DELL/.config/herd-lite/bin/composer.phar install

# Copier et configurer l'environnement
cp .env.example .env
# Modifier .env avec les infos PostgreSQL AlwaysData

# Générer la clé
"C:/php85/php.exe" artisan key:generate

# Lancer les migrations
"C:/php85/php.exe" artisan migrate

# Démarrer le serveur
"C:/php85/php.exe" artisan serve
```
