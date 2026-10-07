<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Panier extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'total',
    ];

    protected $casts = [
        'total' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function produits(): BelongsToMany
    {
        return $this->belongsToMany(Produit::class, 'panier_produit')
            ->withPivot('quantite')
            ->withTimestamps();
    }

    /**
     * Ajoute un produit au panier, ou incrémente la quantité s'il y est déjà.
     */
    public function ajouterProduit(Produit $produit, int $quantite = 1): void
    {
        $existant = $this->produits()->where('produit_id', $produit->id)->first();

        if ($existant) {
            $nouvelleQuantite = $existant->pivot->quantite + $quantite;
            $this->produits()->updateExistingPivot($produit->id, ['quantite' => $nouvelleQuantite]);
        } else {
            $this->produits()->attach($produit->id, ['quantite' => $quantite]);
        }

        $this->recalculerTotal();
    }

    /**
     * Retire un produit du panier (totalement).
     */
    public function retirerProduit(Produit $produit): void
    {
        $this->produits()->detach($produit->id);
        $this->recalculerTotal();
    }

    /**
     * Recalcule le total du panier à partir du prix actuel des produits.
     */
    public function recalculerTotal(): void
    {
        $total = $this->produits()
            ->get()
            ->sum(fn (Produit $produit) => $produit->prix * $produit->pivot->quantite);

        $this->update(['total' => $total]);
    }
}
