Pour chaque requête:
Onglet **Headers** → ajouter `Accept` = `application/json`
Pour les routes protégées → onglet **Authorization** → Type **Bearer Token** → coller le token

AUTH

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

1.3 Connexion — POST /api/login

{
    "telephone": "771234567",
    "password": "password123"
}

Copier le `token` et le coller dans Authorization > Bearer Token

1.4 Profil — GET /api/me
Auth : Bearer Token

1.5 Déconnexion — POST /api/logout
Auth : Bearer Token

2.CRÉER UN ADMIN

Pas de route register pour admin. Ouvrir un terminal :
cd C:\Users\hp\agro-business\back
php artisan tinker

Taper :
php
$role = App\Models\Role::where('nom', 'admin')->first();
App\Models\User::create(['nom'=>'Admin','prenom'=>'Super','telephone'=>'700000000','role_id'=>$role->id,'password'=>bcrypt('admin123')]);

Puis login dans Postman :
{
    "telephone": "700000000",
    "password": "admin123"
}

3.RÔLES

3.1 Liste des rôles (public) — GET /api/roles
Pas besoin de token → retourne admin, agriculteur, client
3.2 Créer un rôle (admin) — POST /api/admin/roles
{
    "nom": "moderateur",
    "description": "Modérateur de contenu"
}

3.3 Supprimer un rôle (admin) — DELETE /api/admin/roles/4
Les 3 rôles système (admin, agriculteur, client) ne peuvent pas être supprimés

4.CATÉGORIES

4.1 Créer (admin) — POST /api/admin/categories
{
    "nom": "Fruits",
    "description": "Fruits frais et de saison"
}
4.2 Créer une 2ème (admin) — POST /api/admin/categories
{
    "nom": "Légumes",
    "description": "Légumes du potager"
}
4.3 Liste (public) — GET /api/categories
Pas besoin de token
4.4 Détail (public) — GET /api/categories/1
4.5 Modifier (admin) — PUT /api/admin/categories/1
{
    "nom": "Fruits tropicaux",
    "description": "Mangues, papayes, bananes..."
}

4.6 Supprimer (admin) — DELETE /api/admin/categories/2

## 5. PRODUITS

Se connecter avec l'agriculteur → POST /api/login avec `771234567`

5.1 Créer un produit (agriculteur) — POST /api/produits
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

5.2 Créer un 2ème produit (agriculteur) — POST /api/produits
{
    "categorie_id": 1,
    "nom": "Bananes plantain",
    "description": "Bananes de Ziguinchor",
    "prix": 800,
    "quantite": 200,
    "region": "Ziguinchor",
    "statut": "pas mure"
}
5.3 Catalogue (public) — GET /api/produits
Pas besoin de token, paginé par 12

 5.4 Recherche — GET /api/produits?search=mangue

5.5 Filtres par prix — GET /api/produits?prix_min=1000&prix_max=2000

5.6 Filtre par catégorie — GET /api/produits?categorie_id=1

5.7 Filtre par statut — GET /api/produits?statut=mure

5.8 Détail produit (public) — GET /api/produits/1

5.9 Modifier produit (agriculteur) — PUT /api/produits/1
{
    "prix": 2000,
    "statut": "pas mure"
}

5.10 Mes produits (agriculteur) — GET /api/mes-produits

5.11 Supprimer produit (agriculteur) — DELETE /api/produits/2

6.PANIER

Se connecter avec le client → POST /api/login avec `781234567`

6.1 Voir mon panier — GET /api/panier

Vide au début

6.2 Ajouter un produit — POST /api/panier/produits
{
    "produit_id": 1,
    "quantite": 3
}

6.3 Modifier la quantité — PATCH /api/panier/produits/1
{
    "quantite": 5
}
6.4 Voir le panier — GET /api/panier
vérifie le produit avec la nouvelle quantité et le total

6.5 Retirer un produit — DELETE /api/panier/produits/1

6.6 Vider le panier — DELETE /api/panier

7.COMMANDES

Préparer : ajouter un produit au panier d'abord

POST /api/panier/produits (token client)
{
    "produit_id": 1,
    "quantite": 2
}

7.1 Passer commande (client) — POST /api/commandes
Crée la commande depuis le panier, le panier est vidé automatiquement

7.2 Mes commandes (client) — GET /api/commandes

7.3 Détail commande (client) — GET /api/commandes/1

7.4 Commandes reçues (agriculteur) — GET /api/commandes/recues
Se connecter avec l'agriculteur → POST /api/login avec `771234567`

7.5 Accepter une commande (agriculteur) — PATCH /api/commandes/1/statut
{
    "statut": "acceptee"
}

Autres valeurs : `refusee`, `livree`

8.NOTIFICATIONS

8.1 Mes notifications — GET /api/notifications
Token de n'importe quel utilisateur connecté

8.2 Marquer comme lue — PATCH /api/notifications/1/lire

8.3 Envoi en masse (admin) — POST /api/admin/notifications/masse
{
    "titre": "Bienvenue !",
    "message": "Bienvenue sur Agro-Business.",
    "type": "general"
}
Pour cibler un rôle : ajouter `"role_id": 3` (3 = client)

---

9.SIGNALEMENTS + BAN

Se connecter avec le client → POST /api/login avec `781234567`

9.1 Signaler un produit — POST /api/signalements
{
    "produit_id": 1,
    "motif": "Produit non conforme",
    "description": "Ne correspond pas à la description"
}

→ L'agriculteur reçoit une notification d'avertissement (1/3)

9.2 Tester le ban automatique
Créer 2 autres clients (POST /api/register avec des téléphones différents), se connecter avec chacun, et signaler le même produit 1. Au 3ème signalement par un 3ème utilisateur différent, l'agriculteur est banni pour 3 mois.

Ensuite se connecter avec l'agriculteur → toute requête retourne :
{
    "message": "Votre compte est suspendu jusqu'au 14/01/2027."
}

9.3 Liste signalements (admin) — GET /api/admin/signalements

9.4 Traiter signalement (admin) — PATCH /api/admin/signalements/1/statut
{
    "statut": "traite"
}
Valeurs : `ouvert`, `traite`, `ferme`

10.ADMIN — UTILISATEURS
10.1 Liste utilisateurs — GET /api/admin/utilisateurs

10.2 Modifier rôle — PUT /api/admin/utilisateurs/2
{
    "role_id": 1
}
(1=admin, 2=agriculteur, 3=client)

10.3 Statistiques — GET /api/admin/statistiques

10.4 Supprimer utilisateur — DELETE /api/admin/utilisateurs/3

Ordre de test recommandé

1. Register agriculteur + client
2. Créer admin via tinker
3. Login admin → créer des catégories
4. Login agriculteur → créer des produits
5. GET /api/produits → vérifier le catalogue
6. Login client → ajouter au panier → passer commande
7. Login agriculteur → voir commandes reçues → accepter
8. Login client → signaler un produit
9. Login admin → voir signalements + statistiques
10. Tester le ban (3 signalements par 3 clients différents)
