<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Signalement extends Model
{
    protected $fillable = ['client_id', 'signale_id', 'produit_id', 'motif', 'description', 'statut'];

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function signale()
    {
        return $this->belongsTo(User::class, 'signale_id');
    }

    public function produit()
    {
        return $this->belongsTo(Produit::class);
    }
}
