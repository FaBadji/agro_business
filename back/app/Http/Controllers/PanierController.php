<?php

namespace App\Http\Controllers;

use App\Models\Panier;
use App\Models\Produit;
use Illuminate\Http\Request;

class PanierController extends Controller
{
    private function getPanier(Request $request): Panier
    {
        return Panier::firstOrCreate(['user_id' => $request->user()->id]);
    }

    public function show(Request $request)
    {
        $panier = $this->getPanier($request);
        $panier->load('produits.agriculteur');
        $fraisLivraison = $panier->produits->pluck('user_id')->unique()->count() * 500;
        return response()->json([
            'panier'  => $panier,
            'total'   => $panier->getTotal() + $fraisLivraison,
        ]);
    }

    public function ajouterProduit(Request $request)
    {
        $data = $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'quantite'   => 'required|integer|min:1',
        ]);

        $panier = $this->getPanier($request);
        $produit = Produit::findOrFail($data['produit_id']);
        $ligneExistante = $panier->produits()
            ->whereKey($produit->id)
            ->first();
        $nouvelleQuantite = $data['quantite'] + ($ligneExistante?->pivot->quantite ?? 0);

        if ($produit->quantite < $nouvelleQuantite) {
            return response()->json(['message' => 'La quantité demandée dépasse le stock disponible.'], 422);
        }

        if ($ligneExistante) {
            $panier->produits()->updateExistingPivot($produit->id, [
                'quantite' => $nouvelleQuantite,
            ]);
        } else {
            $panier->produits()->attach($produit->id, ['quantite' => $nouvelleQuantite]);
        }

        $panier->load('produits');
        return response()->json(['panier' => $panier, 'total' => $panier->getTotal()]);
    }

    public function updateQuantite(Request $request, int $produitId)
    {
        $data = $request->validate([
            'quantite' => 'required|integer|min:1',
        ]);

        $panier = $this->getPanier($request);

        if (!$panier->produits()->where('produit_id', $produitId)->exists()) {
            return response()->json(['message' => 'Produit non trouvé dans le panier'], 404);
        }

        $produit = Produit::findOrFail($produitId);
        if ($produit->quantite < $data['quantite']) {
            return response()->json(['message' => 'La quantité demandée dépasse le stock disponible.'], 422);
        }

        $panier->produits()->updateExistingPivot($produitId, [
            'quantite' => $data['quantite'],
        ]);

        $panier->load('produits');
        return response()->json(['panier' => $panier, 'total' => $panier->getTotal()]);
    }

    public function supprimerProduit(Request $request, int $produitId)
    {
        $panier = $this->getPanier($request);
        $panier->produits()->detach($produitId);
        $panier->load('produits');
        return response()->json(['panier' => $panier, 'total' => $panier->getTotal()]);
    }

    public function vider(Request $request)
    {
        $panier = $this->getPanier($request);
        $panier->produits()->detach();
        return response()->json(['message' => 'Panier vidé']);
    }
}
