<?php

namespace App\Http\Controllers;

use App\Models\Commande;
use App\Models\Produit;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function utilisateurs()
    {
        return response()->json(User::latest()->paginate(20));
    }

    public function updateUtilisateur(Request $request, User $user)
    {
        $data = $request->validate([
            'role'   => 'sometimes|in:admin,agriculteur,client',
            'nom'    => 'sometimes|string',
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

    public function produitsEnAttente()
    {
        return response()->json(
            Produit::with('agriculteur:id,nom,prenom', 'categorie')
                ->where('statut', 'en_attente')
                ->get()
        );
    }

    public function modererProduit(Request $request, Produit $produit)
    {
        $data = $request->validate([
            'statut' => 'required|in:approuve,rejete',
        ]);

        $produit->update($data);
        return response()->json($produit);
    }

    public function statistiques()
    {
        return response()->json([
            'total_utilisateurs' => User::count(),
            'total_agriculteurs' => User::where('role', 'agriculteur')->count(),
            'total_clients'      => User::where('role', 'client')->count(),
            'total_produits'     => Produit::count(),
            'produits_approuves' => Produit::where('statut', 'approuve')->count(),
            'total_commandes'    => Commande::count(),
        ]);
    }
}
