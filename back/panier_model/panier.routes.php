<?php

// À coller dans routes/api.php, à l'intérieur du groupe protégé par le
// middleware d'authentification (ex. ->middleware('auth:api') pour Passport)

use App\Http\Controllers\Api\PanierController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:api')->group(function () {
    Route::get('/panier', [PanierController::class, 'index']);
    Route::post('/panier/produits', [PanierController::class, 'ajouterProduit']);
    Route::delete('/panier/produits/{produit}', [PanierController::class, 'retirerProduit']);
});
