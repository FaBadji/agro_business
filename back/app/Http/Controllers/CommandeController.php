<?php

namespace App\Http\Controllers;

use App\Models\Commande;
use App\Models\Panier;
use Illuminate\Http\Request;

class CommandeController extends Controller
{
    // Client : passer une commande depuis le panier
    public function store(Request $request)
    {
        $panier = Panier::where('user_id', $request->user()->id)
            ->with('produits')
            ->first();

        if (!$panier || $panier->produits->isEmpty()) {
            return response()->json(['message' => 'Panier vide'], 422);
        }

        $total = $panier->getTotal();

        $commande = Commande::create([
            'client_id' => $request->user()->id,
            'total'     => $total,
            'statut'    => 'en_attente',
        ]);

        $lignes = $panier->produits->mapWithKeys(fn($p) => [
            $p->id => ['quantite' => $p->pivot->quantite, 'prix_unitaire' => $p->prix],
        ]);

        $commande->produits()->attach($lignes);
        $panier->produits()->detach();

        return response()->json($commande->load('produits'), 201);
    }

    // Client : mes commandes
    public function mesCommandes(Request $request)
    {
        return response()->json(
            Commande::with('produits')
                ->where('client_id', $request->user()->id)
                ->latest()
                ->get()
        );
    }

    // Agriculteur : commandes reçues
    public function commandesRecues(Request $request)
    {
        $produitIds = $request->user()->produits->pluck('id');

        $commandes = Commande::with('produits', 'client:id,nom,prenom,telephone')
            ->whereHas('produits', fn($q) => $q->whereIn('produits.id', $produitIds))
            ->latest()
            ->get();

        return response()->json($commandes);
    }

    // Agriculteur : accepter ou refuser
    public function updateStatut(Request $request, Commande $commande)
    {
        $data = $request->validate([
            'statut' => 'required|in:acceptee,refusee,livree',
        ]);

        $commande->update($data);
        return response()->json($commande);
    }

    // Admin : toutes les commandes
    public function index()
    {
        return response()->json(
            Commande::with('client:id,nom,prenom', 'produits')->latest()->paginate(20)
        );
    }

    public function show(Commande $commande)
    {
        return response()->json($commande->load('produits', 'client:id,nom,prenom,telephone'));
    }
}
