<?php

namespace App\Http\Controllers;

use App\Models\Panier;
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
        $panier->load('produits');
        return response()->json([
            'panier'  => $panier,
            'total'   => $panier->getTotal(),
        ]);
    }

    public function ajouterProduit(Request $request)
    {
        $data = $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'quantite'   => 'required|integer|min:1',
        ]);

        $panier = $this->getPanier($request);

        if ($panier->produits()->where('produit_id', $data['produit_id'])->exists()) {
            $panier->produits()->updateExistingPivot($data['produit_id'], [
                'quantite' => $data['quantite'],
            ]);
        } else {
            $panier->produits()->attach($data['produit_id'], ['quantite' => $data['quantite']]);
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
