<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Panier extends Model
{
    protected $fillable = ['user_id'];

    public function produits()
    {
        return $this->belongsToMany(Produit::class, 'panier_produit')
            ->withPivot('quantite')
            ->withTimestamps();
    }

    public function getTotal()
    {
        return $this->produits->sum(fn($p) => $p->prix * $p->pivot->quantite);
    }
}
