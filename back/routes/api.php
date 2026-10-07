<?php

use App\Http\Controllers\Api\PanierController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/panier', [PanierController::class, 'index']);
    Route::post('/panier/produits', [PanierController::class, 'ajouterProduit']);
    Route::delete('/panier/produits/{produit}', [PanierController::class, 'retirerProduit']);
});