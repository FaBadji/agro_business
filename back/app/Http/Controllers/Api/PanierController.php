<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AjouterProduitPanierRequest;
use App\Http\Resources\PanierResource;
use App\Models\Panier;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PanierController extends Controller
{
    /**
     * GET /api/panier — voir mon panier
     */
    public function index(Request $request): PanierResource
    {
        $panier = $this->panierDeLUtilisateur($request);

        return new PanierResource($panier->load('produits'));
    }

    /**
     * POST /api/panier/produits — ajouter un produit au panier
     */
    public function ajouterProduit(AjouterProduitPanierRequest $request): PanierResource
    {
        $panier = $this->panierDeLUtilisateur($request);
        $produit = Produit::findOrFail($request->validated()['produit_id']);
        $quantite = $request->validated()['quantite'] ?? 1;

        $panier->ajouterProduit($produit, $quantite);

        return new PanierResource($panier->fresh('produits'));
    }

    /**
     * DELETE /api/panier/produits/{produit} — retirer un produit du panier
     */
    public function retirerProduit(Request $request, Produit $produit): PanierResource
    {
        $panier = $this->panierDeLUtilisateur($request);

        $panier->retirerProduit($produit);

        return new PanierResource($panier->fresh('produits'));
    }

    /**
     * Récupère le panier de l'utilisateur connecté, ou le crée s'il n'existe pas encore
     * (relation hasOne définie côté modèle User).
     */
    private function panierDeLUtilisateur(Request $request): Panier
    {
        $user = $request->user();

        return $user->panier ?? $user->panier()->create(['total' => 0]);
    }
}
