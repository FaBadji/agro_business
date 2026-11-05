# Tests API Agro-Business — Simulation Postman (branche develop)

**Base URL** : `http://localhost:8000/api`  
**Header commun (routes protégées)** : `Authorization: Bearer {token}`  
**Content-Type** : `application/json`

> Ordre recommandé : Auth → Rôles → Catégories → Produits → Modération → Panier → Commandes → Signalements → Notifications → Admin

---

## 1. AUTH

### 1.1 Inscription (client)

```
POST /api/register
```

**Body :**
```json
{
  "nom": "Diallo",
  "prenom": "Abdoul Salam",
  "telephone": "771234567",
  "adresse": "Dakar",
  "role": "client",
  "password": "password123",
  "password_confirmation": "password123"
}
```

**Réponse attendue (201) :**
```json
{
  "user": { "id": 1, "nom": "Diallo", "role_id": 2, ... },
  "token": "1|xxxxxxxxxxxxxxxx"
}
```

---

### 1.2 Inscription (agriculteur)

```
POST /api/register
```

**Body :**
```json
{
  "nom": "Sow",
  "prenom": "Mamadou",
  "telephone": "781234567",
  "adresse": "Thiès",
  "role": "agriculteur",
  "password": "password123",
  "password_confirmation": "password123"
}
```

---

### 1.3 Connexion

```
POST /api/login
```

**Body :**
```json
{
  "telephone": "771234567",
  "password": "password123"
}
```

**Réponse attendue (200) :**
```json
{
  "user": { "id": 1, "nom": "Diallo", ... },
  "token": "2|xxxxxxxxxxxxxxxx"
}
```

> Copie le token et utilise-le dans `Authorization: Bearer {token}`

---

### 1.4 Profil connecté

```
GET /api/me
Authorization: Bearer {token}
```

---

### 1.5 Déconnexion

```
POST /api/logout
Authorization: Bearer {token}
```

**Réponse attendue (200) :**
```json
{ "message": "Déconnecté" }
```

---

### 1.6 Créer un compte admin (via tinker)

> Pas d'endpoint public pour créer un admin. Utilise artisan tinker :

```bash
"C:/php85/php.exe" artisan tinker
```
```php
$role = App\Models\Role::where('nom', 'admin')->first();
App\Models\User::create([
  'nom' => 'Admin',
  'prenom' => 'Super',
  'telephone' => '700000000',
  'role_id' => $role->id,
  'password' => bcrypt('password123'),
]);
```

Puis connecte-toi avec `POST /api/login` → `telephone: 700000000`

---

## 2. RÔLES

### 2.1 Liste des rôles (public)

```
GET /api/roles
```

**Réponse attendue (200) :**
```json
[
  { "id": 1, "nom": "admin" },
  { "id": 2, "nom": "client" },
  { "id": 3, "nom": "agriculteur" }
]
```

---

### 2.2 Créer un rôle (admin)

```
POST /api/admin/roles
Authorization: Bearer {token_admin}
```

**Body :**
```json
{
  "nom": "moderateur",
  "description": "Modère les contenus"
}
```

---

### 2.3 Supprimer un rôle (admin)

```
DELETE /api/admin/roles/{id}
Authorization: Bearer {token_admin}
```

> Les rôles système (admin, agriculteur, client) ne peuvent pas être supprimés.

---

## 3. CATÉGORIES

### 3.1 Créer une catégorie (admin)

```
POST /api/admin/categories
Authorization: Bearer {token_admin}
```

**Body :**
```json
{
  "nom": "Céréales",
  "description": "Mil, maïs, sorgho, riz"
}
```

**Réponse attendue (201) :**
```json
{ "id": 1, "nom": "Céréales", "description": "Mil, maïs, sorgho, riz" }
```

---

### 3.2 Liste des catégories (public)

```
GET /api/categories
```

---

### 3.3 Détail d'une catégorie

```
GET /api/categories/1
```

---

### 3.4 Modifier une catégorie (admin)

```
PUT /api/admin/categories/1
Authorization: Bearer {token_admin}
```

**Body :**
```json
{ "description": "Céréales locales du Sénégal" }
```

---

### 3.5 Supprimer une catégorie (admin)

```
DELETE /api/admin/categories/1
Authorization: Bearer {token_admin}
```

---

## 4. PRODUITS

### 4.1 Ajouter un produit (agriculteur)

```
POST /api/produits
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{
  "categorie_id": 1,
  "nom": "Mil local",
  "description": "Mil de qualité supérieure, récolte 2026",
  "prix": 500,
  "quantite": 200,
  "region": "Thiès",
  "type_vente": "gros",
  "statut": "mure"
}
```

**Réponse attendue (201) :**
```json
{
  "id": 1,
  "nom": "Mil local",
  "statut": "mure",
  ...
}
```

---

### 4.2 Mes produits (agriculteur)

```
GET /api/mes-produits
Authorization: Bearer {token_agriculteur}
```

---

### 4.3 Catalogue public

```
GET /api/produits
```

**Avec filtres :**
```
GET /api/produits?categorie_id=1&region=Thiès&prix_min=100&prix_max=1000&search=mil&statut=mure
```

---

### 4.4 Détail d'un produit

```
GET /api/produits/1
```

---

### 4.5 Modifier un produit (propriétaire)

```
PUT /api/produits/1
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{
  "prix": 450,
  "quantite": 180,
  "statut": "pas mure"
}
```

---

### 4.6 Supprimer un produit

```
DELETE /api/produits/1
Authorization: Bearer {token_agriculteur}
```

**Réponse attendue (204)** — pas de body

---

## 5. PANIER

### 5.1 Ajouter un produit au panier

```
POST /api/panier/produits
Authorization: Bearer {token_client}
```

**Body :**
```json
{
  "produit_id": 1,
  "quantite": 5
}
```

**Réponse attendue (200) :**
```json
{
  "panier": { "id": 1, "produits": [...] },
  "total": 2500
}
```

---

### 5.2 Consulter le panier

```
GET /api/panier
Authorization: Bearer {token_client}
```

---

### 5.3 Mettre à jour la quantité d'un produit

```
PATCH /api/panier/produits/1
Authorization: Bearer {token_client}
```

**Body :**
```json
{ "quantite": 10 }
```

---

### 5.4 Retirer un produit du panier

```
DELETE /api/panier/produits/1
Authorization: Bearer {token_client}
```

---

### 5.5 Vider le panier

```
DELETE /api/panier
Authorization: Bearer {token_client}
```

---

## 6. COMMANDES

### 6.1 Passer une commande (depuis le panier)

> Assure-toi d'avoir des produits dans le panier avant.

```
POST /api/commandes
Authorization: Bearer {token_client}
```

**Réponse attendue (201) :**
```json
{
  "id": 1,
  "client_id": 1,
  "total": 2500,
  "statut": "en_attente",
  "produits": [...]
}
```

---

### 6.2 Mes commandes (client)

```
GET /api/commandes/mes-commandes
Authorization: Bearer {token_client}
```

---

### 6.3 Commandes reçues (agriculteur)

```
GET /api/commandes/recues
Authorization: Bearer {token_agriculteur}
```

---

### 6.4 Détail d'une commande

```
GET /api/commandes/1
Authorization: Bearer {token}
```

---

### 6.5 Accepter une commande (agriculteur)

```
PATCH /api/commandes/1/statut
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{ "statut": "acceptee" }
```

---

### 6.6 Refuser une commande

```
PATCH /api/commandes/1/statut
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{ "statut": "refusee" }
```

---

### 6.7 Marquer comme livrée

```
PATCH /api/commandes/1/statut
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{ "statut": "livree" }
```

---

## 7. SIGNALEMENTS

### 7.1 Créer un signalement

```
POST /api/signalements
Authorization: Bearer {token_client}
```

**Body :**
```json
{
  "produit_id": 1,
  "motif": "Produit non conforme",
  "description": "La qualité ne correspond pas à la description"
}
```

> Note : on ne peut pas signaler son propre produit. Au 3ème signalement, le compte de l'agriculteur est suspendu 3 mois.

---

### 7.2 Liste des signalements (admin)

```
GET /api/admin/signalements
Authorization: Bearer {token_admin}
```

---

### 7.3 Traiter un signalement (admin)

```
PATCH /api/admin/signalements/1/statut
Authorization: Bearer {token_admin}
```

**Body :**
```json
{ "statut": "traite" }
```

**Valeurs possibles :** `ouvert`, `traite`, `ferme`

---

## 8. NOTIFICATIONS

### 8.1 Mes notifications

```
GET /api/notifications
Authorization: Bearer {token}
```

---

### 8.2 Marquer une notification comme lue

```
PATCH /api/notifications/1/lire
Authorization: Bearer {token}
```

---

### 8.3 Envoi en masse (admin)

```
POST /api/admin/notifications/masse
Authorization: Bearer {token_admin}
```

**Body (tous les utilisateurs) :**
```json
{
  "titre": "Maintenance prévue",
  "message": "La plateforme sera en maintenance le 25/10/2026 de 22h à 23h.",
  "type": "general"
}
```

**Body (cibler un rôle) :**
```json
{
  "titre": "Nouveau : vente en gros disponible",
  "message": "Les agriculteurs peuvent maintenant proposer leurs produits en gros.",
  "type": "info",
  "role_id": 3
}
```

---

## 9. ADMIN

### 9.1 Statistiques

```
GET /api/admin/statistiques
Authorization: Bearer {token_admin}
```

**Réponse attendue (200) :**
```json
{
  "total_utilisateurs": 10,
  "total_agriculteurs": 4,
  "total_clients": 6,
  "total_produits": 20,
  "total_commandes": 8
}
```

---

### 9.2 Liste des utilisateurs

```
GET /api/admin/utilisateurs
Authorization: Bearer {token_admin}
```

---

### 9.3 Changer le rôle d'un utilisateur

```
PUT /api/admin/utilisateurs/2
Authorization: Bearer {token_admin}
```

**Body :**
```json
{ "role_id": 3 }
```

---

### 9.4 Supprimer un utilisateur

```
DELETE /api/admin/utilisateurs/2
Authorization: Bearer {token_admin}
```

---

### 9.5 Toutes les commandes (admin)

```
GET /api/admin/commandes
Authorization: Bearer {token_admin}
```

---

## Ordre recommandé pour les tests

1. Créer un admin via tinker
2. `POST /api/login` → token admin
3. `GET /api/roles` → vérifier les rôles existants
4. `POST /api/admin/categories` → créer des catégories
5. `POST /api/register` → inscrire un agriculteur
6. `POST /api/login` → token agriculteur
7. `POST /api/produits` → ajouter un produit
8. `POST /api/register` → inscrire un client
9. `POST /api/login` → token client
10. `POST /api/panier/produits` → ajouter au panier
11. `GET /api/panier` → vérifier le panier
12. `POST /api/commandes` → passer la commande
13. `PATCH /api/commandes/1/statut` → agriculteur accepte
14. `POST /api/signalements` → client signale un produit
15. `GET /api/notifications` → vérifier les notifications reçues
16. `GET /api/admin/statistiques` → admin consulte les stats
