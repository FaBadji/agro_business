
## 1. AUTH (3 routes)

1.1 Inscription agriculteur — POST /api/register
{
    "nom": "Diallo",
    "prenom": "Mamadou",
    "telephone": "771234567",
    "adresse": "Dakar",
    "role": "agriculteur",
    "password": "password123",
    "password_confirmation": "password123"
}
→ Copier le `token` de la réponse

1.2 Inscription client — POST /api/register
{
    "nom": "Ba",
    "prenom": "Aissatou",
    "telephone": "781234567",
    "adresse": "Thiès",
    "role": "client",
    "password": "password123",
    "password_confirmation": "password123"
}

1.3 Login admin — POST /api/login
L'admin est créé automatiquement par le seeder (`php artisan migrate:fresh --seed`)
{
    "telephone": "700000000",
    "password": "admin123"
}
→ Copier le `token` admin

1.4 Login agriculteur — POST /api/login
{
    "telephone": "771234567",
    "password": "password123"
}

1.5 Login client — POST /api/login
{
    "telephone": "781234567",
    "password": "password123"
}

1.6 Profil — GET /api/me
Auth : Bearer Token

1.7 Déconnexion — POST /api/logout
Auth : Bearer Token

---

## 2. RÔLES (3 routes)

2.1 Liste des rôles (public) — GET /api/roles
Pas besoin de token → retourne admin, agriculteur, client

2.2 Créer un rôle (admin) — POST /api/admin/roles
Auth : Bearer Token admin
{
    "nom": "moderateur",
    "description": "Modérateur de contenu"
}

2.3 Supprimer un rôle (admin) — DELETE /api/admin/roles/4
Auth : Bearer Token admin
Les 3 rôles système (admin, agriculteur, client) ne peuvent pas être supprimés

---

## 3. CATÉGORIES (5 routes)

3.1 Créer une catégorie (admin) — POST /api/admin/categories
Auth : Bearer Token admin
{
    "nom": "Fruits",
    "description": "Fruits frais et de saison"
}

3.2 Créer une 2ème catégorie (admin) — POST /api/admin/categories
{
    "nom": "Légumes",
    "description": "Légumes du potager"
}

3.3 Liste des catégories (public) — GET /api/categories
Pas besoin de token

3.4 Détail catégorie (public) — GET /api/categories/1
Pas besoin de token

3.5 Modifier catégorie (admin) — PUT /api/admin/categories/1
Auth : Bearer Token admin
{
    "nom": "Fruits tropicaux",
    "description": "Mangues, papayes, bananes..."
}

3.6 Supprimer catégorie (admin) — DELETE /api/admin/categories/2
Auth : Bearer Token admin

---

## 4. PRODUITS (7 routes)

Se connecter avec l'agriculteur → POST /api/login avec `771234567`

4.1 Créer un produit (agriculteur) — POST /api/produits
Auth : Bearer Token agriculteur
{
    "categorie_id": 1,
    "nom": "Mangues Kent",
    "description": "Mangues fraîches de Casamance",
    "prix": 1500,
    "quantite": 100,
    "region": "Casamance",
    "type_vente": "les_deux",
    "statut": "mure"
}

4.2 Créer un 2ème produit (agriculteur) — POST /api/produits
{
    "categorie_id": 1,
    "nom": "Bananes plantain",
    "description": "Bananes de Ziguinchor",
    "prix": 800,
    "quantite": 200,
    "region": "Ziguinchor",
    "statut": "pas mure"
}

4.3 Catalogue (public) — GET /api/produits
Pas besoin de token, paginé

4.4 Recherche — GET /api/produits?search=mangue

4.5 Filtres par prix — GET /api/produits?prix_min=1000&prix_max=2000

4.6 Filtre par catégorie — GET /api/produits?categorie_id=1

4.7 Filtre par statut — GET /api/produits?statut=mure

4.8 Détail produit (public) — GET /api/produits/1

4.9 Modifier produit (agriculteur) — PUT /api/produits/1
Auth : Bearer Token agriculteur
{
    "prix": 2000,
    "statut": "pas mure"
}

4.10 Mes produits (agriculteur) — GET /api/mes-produits
Auth : Bearer Token agriculteur

4.11 Supprimer produit (agriculteur) — DELETE /api/produits/2
Auth : Bearer Token agriculteur

---

## 5. PANIER (5 routes)

Se connecter avec le client → POST /api/login avec `781234567`

5.1 Voir mon panier — GET /api/panier
Auth : Bearer Token client
→ Vide au début

5.2 Ajouter un produit — POST /api/panier/produits
Auth : Bearer Token client
{
    "produit_id": 1,
    "quantite": 3
}

5.3 Modifier la quantité — PATCH /api/panier/produits/1
Auth : Bearer Token client
{
    "quantite": 5
}

5.4 Voir le panier mis à jour — GET /api/panier
→ Vérifie le produit avec quantite=5 et le total

5.5 Retirer un produit — DELETE /api/panier/produits/1
Auth : Bearer Token client

5.6 Vider le panier — DELETE /api/panier
Auth : Bearer Token client

---

## 6. COMMANDES (6 routes)

Préparer : ajouter un produit au panier d'abord (token client)
POST /api/panier/produits
{
    "produit_id": 1,
    "quantite": 2
}

6.1 Passer commande (client) — POST /api/commandes
Auth : Bearer Token client
→ Crée la commande depuis le panier, le panier est vidé automatiquement

6.2 Mes commandes (client) — GET /api/commandes
Auth : Bearer Token client

6.3 Mes commandes (alias) — GET /api/commandes/mes-commandes
Auth : Bearer Token client
→ Même résultat que 6.2

6.4 Détail commande — GET /api/commandes/1
Auth : Bearer Token client

6.5 Commandes reçues (agriculteur) — GET /api/commandes/recues
Se connecter avec l'agriculteur → POST /api/login avec `771234567`
Auth : Bearer Token agriculteur

6.6 Changer statut commande (agriculteur) — PATCH /api/commandes/1/statut
Auth : Bearer Token agriculteur
{
    "statut": "acceptee"
}
Autres valeurs : `refusee`, `livree`

---

## 7. NOTIFICATIONS (3 routes)

7.1 Mes notifications — GET /api/notifications
Auth : Bearer Token (n'importe quel utilisateur connecté)

7.2 Marquer comme lue — PATCH /api/notifications/1/lire
Auth : Bearer Token (propriétaire de la notification)

7.3 Envoi en masse (admin) — POST /api/admin/notifications/masse
Auth : Bearer Token admin
{
    "titre": "Bienvenue !",
    "message": "Bienvenue sur Agro-Business.",
    "type": "general"
}
Pour cibler un rôle précis, ajouter `"role_id": 3` (3 = client)

---

## 8. SIGNALEMENTS + BAN (3 routes)

Se connecter avec le client → POST /api/login avec `781234567`

8.1 Signaler un produit — POST /api/signalements
Auth : Bearer Token client
{
    "produit_id": 1,
    "motif": "Produit non conforme",
    "description": "Ne correspond pas à la description"
}
→ L'agriculteur propriétaire du produit reçoit une notification d'avertissement (1/3)

8.2 Tester le ban automatique
Créer 2 autres clients (POST /api/register avec des téléphones différents : `782222222` et `783333333`).
Se connecter avec chacun et signaler le même produit 1.
Au 3ème signalement par un 3ème utilisateur différent, l'agriculteur est banni pour 3 mois.

Ensuite se connecter avec l'agriculteur → toute requête retourne :
{
    "message": "Votre compte est suspendu jusqu'au 15/01/2027."
}

8.3 Liste signalements (admin) — GET /api/admin/signalements
Auth : Bearer Token admin

8.4 Traiter signalement (admin) — PATCH /api/admin/signalements/1/statut
Auth : Bearer Token admin
{
    "statut": "traite"
}
Valeurs possibles : `ouvert`, `traite`, `ferme`

---

## 9. ADMIN — UTILISATEURS (3 routes)

9.1 Liste utilisateurs — GET /api/admin/utilisateurs
Auth : Bearer Token admin

9.2 Modifier un utilisateur — PUT /api/admin/utilisateurs/2
Auth : Bearer Token admin
{
    "role_id": 1
}
(1=admin, 2=agriculteur, 3=client)

9.3 Supprimer utilisateur — DELETE /api/admin/utilisateurs/3
Auth : Bearer Token admin

---

## 10. ADMIN — COMMANDES + STATISTIQUES (2 routes)

10.1 Toutes les commandes (admin) — GET /api/admin/commandes
Auth : Bearer Token admin
→ Liste de toutes les commandes de la plateforme

10.2 Statistiques (admin) — GET /api/admin/statistiques
Auth : Bearer Token admin
→ Nombre d'utilisateurs par rôle, produits, commandes...

---

## ORDRE DE TEST RECOMMANDÉ

1. `php artisan migrate:fresh --seed` (crée l'admin automatiquement)
2. `php artisan serve`
3. Register agriculteur (1.1) + client (1.2)
4. Login admin (1.3) → créer catégories (3.1, 3.2)
5. Login agriculteur (1.4) → créer produits (4.1, 4.2)
6. GET /api/produits → vérifier le catalogue (4.3 à 4.8)
7. Login client (1.5) → panier (5.1 à 5.6)
8. Ajouter au panier → passer commande (6.1)
9. Login agriculteur → commandes reçues (6.5) → accepter (6.6)
10. Login admin → notifications en masse (7.3)
11. Login client → signaler un produit (8.1)
12. Créer 2 autres clients → signaler le même produit → tester le ban (8.2)
13. Login admin → signalements (8.3) + utilisateurs (9.1) + statistiques (10.2)

## TOKENS À GARDER

| Utilisateur   | Téléphone   | Mot de passe  |
|---------------|-------------|---------------|
| Admin         | 700000000   | admin123      |
| Agriculteur   | 771234567   | password123   |
| Client        | 781234567   | password123   |
