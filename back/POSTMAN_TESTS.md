# Tests API Agro-Business — Simulation Postman

**Base URL** : `http://localhost:8000/api`  
**Header commun (routes protégées)** : `Authorization: Bearer {token}`  
**Content-Type** : `application/json`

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
  "email": "abdoul@example.com",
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
  "user": { "id": 1, "nom": "Diallo", "role": "client", ... },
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
  "email": "mamadou@example.com",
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

> Copie le token reçu et utilise-le dans le header `Authorization: Bearer {token}` pour les requêtes suivantes.

---

### 1.4 Profil connecté

```
GET /api/me
Authorization: Bearer {token}
```

**Réponse attendue (200) :**
```json
{
  "id": 1,
  "nom": "Diallo",
  "prenom": "Abdoul Salam",
  "email": "abdoul@example.com",
  "role": "client"
}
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

## 2. CATÉGORIES (Admin)

### 2.1 Créer une catégorie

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

### 2.2 Liste des catégories (public)

```
GET /api/categories
```

**Réponse attendue (200) :**
```json
[
  { "id": 1, "nom": "Céréales", "description": "Mil, maïs, sorgho, riz" }
]
```

---

## 3. PRODUITS

### 3.1 Ajouter un produit (agriculteur)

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
  "type_vente": "gros"
}
```

**Réponse attendue (201) :**
```json
{
  "id": 1,
  "nom": "Mil local",
  "statut": "en_attente",
  ...
}
```

---

### 3.2 Mes produits (agriculteur)

```
GET /api/mes-produits
Authorization: Bearer {token_agriculteur}
```

---

### 3.3 Catalogue public (tous les produits approuvés)

```
GET /api/produits
```

**Avec filtres :**
```
GET /api/produits?categorie_id=1&region=Thiès&prix_min=100&prix_max=1000&search=mil
```

---

### 3.4 Détail d'un produit

```
GET /api/produits/1
```

---

### 3.5 Modifier un produit (propriétaire)

```
PUT /api/produits/1
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{
  "prix": 450,
  "quantite": 180
}
```

---

### 3.6 Supprimer un produit

```
DELETE /api/produits/1
Authorization: Bearer {token_agriculteur}
```

---

## 4. MODÉRATION PRODUITS (Admin)

### 4.1 Produits en attente

```
GET /api/admin/produits/en-attente
Authorization: Bearer {token_admin}
```

---

### 4.2 Approuver un produit

```
PATCH /api/admin/produits/1/moderer
Authorization: Bearer {token_admin}
```

**Body :**
```json
{ "statut": "approuve" }
```

**Réponse attendue (200) :**
```json
{ "id": 1, "statut": "approuve", ... }
```

---

### 4.3 Rejeter un produit

```
PATCH /api/admin/produits/1/moderer
Authorization: Bearer {token_admin}
```

**Body :**
```json
{ "statut": "rejete" }
```

---

## 5. PANIER (Client)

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

### 5.3 Modifier la quantité d'un produit

```
POST /api/panier/produits
Authorization: Bearer {token_client}
```

**Body :**
```json
{
  "produit_id": 1,
  "quantite": 10
}
```

> Renvoyer le même produit avec une nouvelle quantité met à jour le pivot.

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

### 6.4 Accepter une commande (agriculteur)

```
PATCH /api/commandes/1/statut
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{ "statut": "acceptee" }
```

---

### 6.5 Refuser une commande

```
PATCH /api/commandes/1/statut
Authorization: Bearer {token_agriculteur}
```

**Body :**
```json
{ "statut": "refusee" }
```

---

### 6.6 Marquer comme livrée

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
  "description": "La quantité reçue ne correspond pas à la commande"
}
```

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

---

## 8. ADMIN

### 8.1 Statistiques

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
  "produits_approuves": 15,
  "total_commandes": 8
}
```

---

### 8.2 Liste des utilisateurs

```
GET /api/admin/utilisateurs
Authorization: Bearer {token_admin}
```

---

### 8.3 Changer le rôle d'un utilisateur

```
PUT /api/admin/utilisateurs/2
Authorization: Bearer {token_admin}
```

**Body :**
```json
{ "role": "agriculteur" }
```

---

### 8.4 Supprimer un utilisateur

```
DELETE /api/admin/utilisateurs/2
Authorization: Bearer {token_admin}
```

---

## Ordre recommandé pour les tests

1. `POST /register` (admin, agriculteur, client)
2. `POST /login` → récupérer les tokens
3. `POST /admin/categories` → créer des catégories
4. `POST /produits` → agriculteur ajoute un produit
5. `PATCH /admin/produits/{id}/moderer` → admin approuve
6. `GET /produits` → vérifier le catalogue
7. `POST /panier/produits` → client ajoute au panier
8. `POST /commandes` → client passe commande
9. `PATCH /commandes/{id}/statut` → agriculteur accepte
10. `POST /signalements` → client signale
11. `GET /admin/statistiques` → admin consulte les stats
