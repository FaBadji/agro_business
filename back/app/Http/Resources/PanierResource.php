<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PanierResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'total' => (float) $this->total,
            'produits' => $this->produits->map(fn ($produit) => [
                'id' => $produit->id,
                'nom' => $produit->nom,
                'prix' => (float) $produit->prix,
                'quantite' => $produit->pivot->quantite,
                'sous_total' => (float) $produit->prix * $produit->pivot->quantite,
            ]),
        ];
    }
}
