<?php

namespace App\Http\Controllers;

use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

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
            $query->where('nom', 'like', '%'.$request->search.'%');
        }

        if ($request->statut) {
            $query->where('statut', $request->statut);
        }

        // ?promotions=1 — uniquement les produits dont le prix a été baissé
        if ($request->boolean('promotions')) {
            $query->whereNotNull('prix_original')
                ->whereColumn('prix', '<', 'prix_original');
        }

        return response()->json($query->paginate(12));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'categorie_id' => 'required|exists:categories,id',
            'nom' => 'required|string|max:150',
            'description' => 'nullable|string',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:1',
            'image' => 'nullable|image|mimes:jpeg,png,webp|max:5120',
            'region' => 'nullable|string',
            'type_vente' => 'nullable|in:gros,detail,les_deux',
            'statut' => 'nullable|in:mure,pas mure',
        ]);

        $data['user_id'] = $request->user()->id;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('produits', 'public');
            if (! $imagePath) {
                return response()->json(['message' => 'Le serveur n’a pas pu enregistrer la photo.'], 500);
            }
            $data['image'] = $imagePath;
        }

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
            'nom' => 'sometimes|string|max:150',
            'description' => 'nullable|string',
            'prix' => 'sometimes|numeric|min:0',
            'quantite' => 'sometimes|integer|min:0',
            'image' => 'sometimes|nullable|image|mimes:jpeg,png,webp|max:5120',
            'region' => 'nullable|string',
            'type_vente' => 'nullable|in:gros,detail,les_deux',
            'statut' => 'nullable|in:mure,pas mure',
            'supprimer_image' => 'sometimes|boolean',
        ]);

        $supprimerImage = (bool) ($data['supprimer_image'] ?? false);
        unset($data['supprimer_image']);
        // Le prix passe par changerPrix() : une baisse crée une promotion.
        $nouveauPrix = isset($data['prix']) ? (float) $data['prix'] : null;
        unset($data['prix']);
        $ancienneImage = $produit->image;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('produits', 'public');
            if (! $imagePath) {
                return response()->json(['message' => 'Le serveur n’a pas pu enregistrer la photo.'], 500);
            }
            $data['image'] = $imagePath;
        } elseif ($supprimerImage) {
            $data['image'] = null;
        }

        $produit->update($data);
        if ($nouveauPrix !== null) {
            $produit->changerPrix($nouveauPrix);
        }
        if (($request->hasFile('image') || $supprimerImage) && $ancienneImage) {
            Storage::disk('public')->delete($ancienneImage);
        }

        return response()->json($produit);
    }

    public function destroy(Request $request, Produit $produit)
    {
        $this->authorize('delete', $produit);
        if ($produit->image) {
            Storage::disk('public')->delete($produit->image);
        }
        $produit->delete();

        return response()->json(['message' => 'Produit supprimé'], 204);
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

    public function monProduit(Request $request, Produit $produit)
    {
        abort_unless($produit->user_id === $request->user()->id, 404);

        return response()->json($produit->load('categorie'));
    }
}
