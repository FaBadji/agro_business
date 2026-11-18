<?php

namespace App\Http\Controllers;

use App\Models\Commande;
use App\Models\Produit;
use App\Models\Role;
use App\Models\Signalement;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class AdminController extends Controller
{
    public function utilisateurs()
    {
        return response()->json(User::latest()->paginate(20));
    }

    public function updateUtilisateur(Request $request, User $user)
    {
        $data = $request->validate([
            'role_id' => 'sometimes|exists:roles,id',
            'nom' => 'sometimes|string',
            'prenom' => 'sometimes|string',
        ]);

        $user->update($data);

        return response()->json($user);
    }

    public function supprimerUtilisateur(User $user)
    {
        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé']);
    }

    public function statistiques()
    {
        return response()->json([
            'total_utilisateurs' => User::count(),
            // 'total_agriculteurs' => User::whereHas('role', fn ($q) => $q->where('nom', 'agriculteur'))->count(),
            'total_agriculteurs' => User::whereHas('role', fn ($q) => $q->where('nom', 'agriculteur'))->count(),
            'total_clients' => User::whereHas('role', fn ($q) => $q->where('nom', 'client'))->count(),
            'total_produits' => Produit::count(),
            'total_commandes' => Commande::count(),
            'revenu_total' => Commande::where('statut', '!=', 'refusee')->sum('total'),
            'signalements_en_attente' => Signalement::where('statut', 'ouvert')->count(),
        ]);
    }

    public function creerUtilisateur(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'telephone' => 'required|string|unique:users',
            'adresse' => 'nullable|string|max:255',
            'role_id' => 'required|exists:roles,id',
            'password' => 'required|string|min:6',
        ]);

        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);

        return response()->json($user, 201);
    }

    // Admin : liste complète des produits
    public function produits()
    {
        return response()->json(
            Produit::with(['categorie', 'agriculteur:id,nom,prenom'])->latest()->paginate(20)
        );
    }

    public function creerProduit(Request $request)
    {
        $data = $this->validerProduit($request);

        $data['user_id'] = $request->user()->id;
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('produits', 'public');
        }

        $produit = Produit::create($data);

        return response()->json($produit->load(['categorie', 'agriculteur:id,nom,prenom']), 201);
    }

    public function modifierProduit(Request $request, Produit $produit)
    {
        $data = $this->validerProduit($request);

        // Le prix passe par changerPrix() : une baisse crée une promotion.
        $nouveauPrix = isset($data['prix']) ? (float) $data['prix'] : null;
        unset($data['prix']);

        if ($request->hasFile('image')) {
            $ancienneImage = $produit->image;
            $data['image'] = $request->file('image')->store('produits', 'public');
            $produit->update($data);
            if ($ancienneImage) {
                Storage::disk('public')->delete($ancienneImage);
            }
        } else {
            $produit->update($data);
        }

        if ($nouveauPrix !== null) {
            $produit->changerPrix($nouveauPrix);
        }

        return response()->json($produit->load(['categorie', 'agriculteur:id,nom,prenom']));
    }

    public function supprimerProduit(Produit $produit)
    {
        if ($produit->image) {
            Storage::disk('public')->delete($produit->image);
        }
        $produit->delete();

        return response()->json(['message' => 'Produit supprimé']);
    }

    private function validerProduit(Request $request): array
    {
        return $request->validate([
            'categorie_id' => 'required|exists:categories,id',
            'nom' => 'required|string|max:150',
            'description' => 'nullable|string',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
            'image' => 'nullable|image|mimes:jpeg,png,webp|max:5120',
            'region' => 'nullable|string',
            'type_vente' => 'nullable|in:gros,detail,les_deux',
            'statut' => 'nullable|in:mure,pas mure',
        ]);
    }
}
