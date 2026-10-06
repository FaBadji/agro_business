<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Produit extends Model
{
    protected $fillable = [
        'user_id', 'categorie_id', 'nom', 'description',
        'prix', 'quantite', 'image', 'region', 'type_vente', 'statut',
    ];

    public function agriculteur()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function categorie()
    {
        return $this->belongsTo(Categorie::class);
    }
}
