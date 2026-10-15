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
            'role_id' => 'sometimes|exists:roles,id',
            'nom'     => 'sometimes|string',
            'prenom'  => 'sometimes|string',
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
            'total_agriculteurs'=> User::whereHas('role', fn($q) => $q->where('nom','agriculteur'))->count(),
            'total_clients'      => User::whereHas('role', fn ($q) => $q->where('nom', 'client'))->count(),
            'total_produits'     => Produit::count(),
            'total_commandes'    => Commande::count(),
        ]);
    }
}
