<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategorieController;
use App\Http\Controllers\CommandeController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PanierController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SignalementController;
use Illuminate\Support\Facades\Route;

// Auth publique
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Formulaire de contact (public)
Route::post('/contact', [ContactController::class, 'store']);

// Produits publics (catalogue)
Route::get('/produits', [ProduitController::class, 'index']);
Route::get('/produits/{produit}', [ProduitController::class, 'show']);
Route::get('/categories', [CategorieController::class, 'index']);
Route::get('/categories/{categorie}', [CategorieController::class, 'show']);

// Rôles (public — pour formulaires d'inscription)
Route::get('/roles', [RoleController::class, 'index']);

// Routes authentifiées
Route::middleware(['auth:sanctum', 'ban'])->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::patch('/me', [AuthController::class, 'updateMe']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}/lire', [NotificationController::class, 'marquerLue']);

    Route::middleware('role:client')->group(function () {
        // Panier
        Route::get('/panier', [PanierController::class, 'show']);
        Route::post('/panier/produits', [PanierController::class, 'ajouterProduit']);
        Route::patch('/panier/produits/{produitId}', [PanierController::class, 'updateQuantite']);
        Route::delete('/panier/produits/{produitId}', [PanierController::class, 'supprimerProduit']);
        Route::delete('/panier', [PanierController::class, 'vider']);

        // Commandes client
        Route::get('/commandes', [CommandeController::class, 'mesCommandes']);
        Route::get('/commandes/mes-commandes', [CommandeController::class, 'mesCommandes']);
        Route::post('/commandes', [CommandeController::class, 'store']);

        Route::post('/signalements', [SignalementController::class, 'store']);
    });

    // Agriculteur
    Route::middleware('role:agriculteur')->group(function () {
        Route::post('/produits', [ProduitController::class, 'store']);
        Route::put('/produits/{produit}', [ProduitController::class, 'update']);
        Route::delete('/produits/{produit}', [ProduitController::class, 'destroy']);
        Route::get('/mes-produits', [ProduitController::class, 'mesProduits']);
        Route::get('/mes-produits/{produit}', [ProduitController::class, 'monProduit']);
        Route::get('/commandes/recues', [CommandeController::class, 'commandesRecues']);
        Route::patch('/commandes/{commande}/statut', [CommandeController::class, 'updateStatut']);
    });

    // Détails accessibles uniquement par le client propriétaire ou un agriculteur concerné.
    Route::middleware('role:client,agriculteur')->group(function () {
        Route::get('/commandes/{commande}', [CommandeController::class, 'show']);
        Route::get('/signalements/{signalement}', [SignalementController::class, 'show']);
    });

    // Admin
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/utilisateurs', [AdminController::class, 'utilisateurs']);
        Route::post('/utilisateurs', [AdminController::class, 'creerUtilisateur']);
        Route::put('/utilisateurs/{user}', [AdminController::class, 'updateUtilisateur']);
        Route::delete('/utilisateurs/{user}', [AdminController::class, 'supprimerUtilisateur']);
        Route::get('/statistiques', [AdminController::class, 'statistiques']);
        Route::get('/signalements', [SignalementController::class, 'index']);
        Route::patch('/signalements/{signalement}/statut', [SignalementController::class, 'updateStatut']);
        Route::delete('/signalements/{signalement}', [SignalementController::class, 'destroy']);
        Route::get('/commandes', [CommandeController::class, 'index']);
        Route::get('/produits', [AdminController::class, 'produits']);
        Route::post('/produits', [AdminController::class, 'creerProduit']);
        Route::put('/produits/{produit}', [AdminController::class, 'modifierProduit']);
        Route::delete('/produits/{produit}', [AdminController::class, 'supprimerProduit']);
        Route::post('/categories', [CategorieController::class, 'store']);
        Route::put('/categories/{categorie}', [CategorieController::class, 'update']);
        Route::delete('/categories/{categorie}', [CategorieController::class, 'destroy']);

        // Rôles dynamiques
        Route::get('/roles', [RoleController::class, 'index']);
        Route::post('/roles', [RoleController::class, 'store']);
        Route::put('/roles/{role}', [RoleController::class, 'update']);
        Route::delete('/roles/{role}', [RoleController::class, 'destroy']);

        // Notifications en masse
        Route::post('/notifications/masse', [NotificationController::class, 'envoiMasse']);

        // Messages de contact
        Route::get('/messages-contact', [ContactController::class, 'index']);
    });
});
