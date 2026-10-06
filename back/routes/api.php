<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategorieController;
use App\Http\Controllers\CommandeController;
use App\Http\Controllers\PanierController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\SignalementController;
use Illuminate\Support\Facades\Route;

// Auth publique
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Produits publics (catalogue)
Route::get('/produits',        [ProduitController::class, 'index']);
Route::get('/produits/{produit}', [ProduitController::class, 'show']);
Route::get('/categories',      [CategorieController::class, 'index']);
Route::get('/categories/{categorie}', [CategorieController::class, 'show']);

// Routes authentifiées
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Panier (client)
    Route::get('/panier',                          [PanierController::class, 'show']);
    Route::post('/panier/produits',                [PanierController::class, 'ajouterProduit']);
    Route::delete('/panier/produits/{produitId}',  [PanierController::class, 'supprimerProduit']);
    Route::delete('/panier',                       [PanierController::class, 'vider']);

    // Commandes
    Route::post('/commandes',              [CommandeController::class, 'store']);
    Route::get('/commandes/mes-commandes', [CommandeController::class, 'mesCommandes']);
    Route::get('/commandes/{commande}',    [CommandeController::class, 'show']);

    // Agriculteur
    Route::post('/produits',                      [ProduitController::class, 'store']);
    Route::put('/produits/{produit}',             [ProduitController::class, 'update']);
    Route::delete('/produits/{produit}',          [ProduitController::class, 'destroy']);
    Route::get('/mes-produits',                   [ProduitController::class, 'mesProduits']);
    Route::get('/commandes/recues',               [CommandeController::class, 'commandesRecues']);
    Route::patch('/commandes/{commande}/statut',  [CommandeController::class, 'updateStatut']);

    // Signalements
    Route::post('/signalements', [SignalementController::class, 'store']);

    // Admin
    Route::prefix('admin')->group(function () {
        Route::get('/utilisateurs',                         [AdminController::class, 'utilisateurs']);
        Route::put('/utilisateurs/{user}',                  [AdminController::class, 'updateUtilisateur']);
        Route::delete('/utilisateurs/{user}',               [AdminController::class, 'supprimerUtilisateur']);
        Route::get('/produits/en-attente',                  [AdminController::class, 'produitsEnAttente']);
        Route::patch('/produits/{produit}/moderer',         [AdminController::class, 'modererProduit']);
        Route::get('/statistiques',                         [AdminController::class, 'statistiques']);
        Route::get('/signalements',                         [SignalementController::class, 'index']);
        Route::patch('/signalements/{signalement}/statut',  [SignalementController::class, 'updateStatut']);
        Route::get('/commandes',                            [CommandeController::class, 'index']);
        Route::post('/categories',                          [CategorieController::class, 'store']);
        Route::put('/categories/{categorie}',               [CategorieController::class, 'update']);
        Route::delete('/categories/{categorie}',            [CategorieController::class, 'destroy']);
    });
});
