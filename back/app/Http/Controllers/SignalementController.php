<?php

namespace App\Http\Controllers;

use App\Models\Signalement;
use Illuminate\Http\Request;

class SignalementController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'produit_id'  => 'nullable|exists:produits,id',
            'motif'       => 'required|string|max:200',
            'description' => 'nullable|string',
        ]);

        $data['client_id'] = $request->user()->id;

        $signalement = Signalement::create($data);
        return response()->json($signalement, 201);
    }

    public function index()
    {
        return response()->json(
            Signalement::with('client:id,nom,prenom', 'produit:id,nom')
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
}
