<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Produit;
use App\Models\Signalement;
use Illuminate\Http\Request;

class SignalementController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'motif' => 'required|string|max:200',
            'description' => 'nullable|string',
        ]);

        $produit = Produit::findOrFail($data['produit_id']);

        if ($produit->user_id === $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas signaler votre propre produit'], 422);
        }

        $data['client_id'] = $request->user()->id;
        $data['signale_id'] = $produit->user_id;

        $signalement = Signalement::create($data);

        $signaleUser = $produit->agriculteur;

        $nbSignaleurs = Signalement::where('signale_id', $signaleUser->id)
            ->distinct()
            ->count('client_id');

        Notification::create([
            'user_id' => $signaleUser->id,
            'titre' => 'Avertissement : signalement reçu',
            'message' => "Votre produit \"{$produit->nom}\" a été signalé pour : {$data['motif']}. "
                ."Vous avez {$nbSignaleurs}/3 signalement(s). "
                .'Au 3ème signalement votre compte sera suspendu pour 3 mois.',
            'type' => 'avertissement',
        ]);

        if ($nbSignaleurs >= 3 && ! $signaleUser->estBanni()) {
            $signaleUser->update([
                'banni_jusqu_au' => now()->addMonths(3),
            ]);

            Notification::create([
                'user_id' => $signaleUser->id,
                'titre' => 'Compte suspendu',
                'message' => 'Votre compte a été suspendu pour 3 mois suite à 3 signalements de différents utilisateurs.',
                'type' => 'ban',
            ]);
        }

        return response()->json($signalement, 201);
    }

    public function index()
    {
        return response()->json(
            Signalement::with('client:id,nom,prenom', 'signale:id,nom,prenom', 'produit:id,nom')
                ->latest()
                ->paginate(20)
        );
    }

    public function updateStatut(Request $request, Signalement $signalement)
    {
        $data = $request->validate([
            'statut' => 'required|in:ouvert,traite,ferme',
        ]);

        $signalement->update($data);

        return response()->json($signalement);
    }

    public function show(Signalement $signalement)
    {
        $this->authorize('view', $signalement);

        return response()->json($signalement->load('client:id,nom,prenom', 'signale:id,nom,prenom', 'produit:id,nom'));
    }

    // Admin : supprimer un signalement
    public function destroy(Signalement $signalement)
    {
        $signalement->delete();

        return response()->json(['message' => 'Signalement supprimé']);
    }
}
