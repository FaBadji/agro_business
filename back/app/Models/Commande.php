<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Commande extends Model
{
    protected $fillable = ['client_id', 'total', 'statut'];

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function produits()
    {
        return $this->belongsToMany(Produit::class, 'commande_produit')
            ->withPivot('quantite', 'prix_unitaire')
            ->withTimestamps();
    }

    public function ligneCommandes()
    {
        return $this->hasMany(LigneCommande::class);
    }
}
