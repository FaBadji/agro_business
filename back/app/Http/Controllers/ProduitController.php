<?php

namespace App\Http\Controllers;

use App\Models\Produit;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index(Request $request)
    {
        $query = Produit::with(['agriculteur:id,nom,prenom', 'categorie']);

        if ($request->categorie_id) {
            $query->where('categorie_id', $request->categorie_id);
        }
        if ($request->region) {
            $query->where('region', $request->region);
        }
        if ($request->prix_min) {
            $query->where('prix', '>=', $request->prix_min);
        }
        if ($request->prix_max) {
            $query->where('prix', '<=', $request->prix_max);
        }
        if ($request->search) {
            $query->where('nom', 'ilike', '%' . $request->search . '%');
        }

        if ($request->statut) {
            $query->where('statut', $request->statut);
        }

        return response()->json($query->paginate(12));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'categorie_id' => 'required|exists:categories,id',
            'nom'          => 'required|string|max:150',
            'description'  => 'nullable|string',
            'prix'         => 'required|numeric|min:0',
            'quantite'     => 'required|integer|min:1',
            'image'        => 'nullable|string',
            'region'       => 'nullable|string',
            'type_vente'   => 'nullable|in:gros,detail,les_deux',
            'statut'       => 'nullable|in:mure,pas mure',
        ]);

        $data['user_id'] = $request->user()->id;

        $produit = Produit::create($data);
        return response()->json($produit->load('categorie'), 201);
    }

    public function show(Produit $produit)
    {
        return response()->json($produit->load(['agriculteur:id,nom,prenom,telephone', 'categorie']));
    }

    public function update(Request $request, Produit $produit)
    {
        $this->authorize('update', $produit);

        $data = $request->validate([
            'categorie_id' => 'sometimes|exists:categories,id',
            'nom'          => 'sometimes|string|max:150',
            'description'  => 'nullable|string',
            'prix'         => 'sometimes|numeric|min:0',
            'quantite'     => 'sometimes|integer|min:0',
            'image'        => 'nullable|string',
            'region'       => 'nullable|string',
            'type_vente'   => 'nullable|in:gros,detail,les_deux',
            'statut'       => 'nullable|in:mure,pas mure',
        ]);

        $produit->update($data);
        return response()->json($produit);
    }

    public function destroy(Request $request, Produit $produit)
    {
        $this->authorize('delete', $produit);
        $produit->delete();
        return response()->json(['message' => 'Produit supprimé'],204);
    }

    // Mes produits (agriculteur)
    public function mesProduits(Request $request)
    {
        return response()->json(
            Produit::with('categorie')
                ->where('user_id', $request->user()->id)
                ->get()
        );
    }
}
