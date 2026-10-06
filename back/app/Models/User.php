<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'nom', 'prenom', 'email', 'telephone', 'adresse', 'role', 'password',
    ];

    protected $hidden = ['password', 'remember_token'];

    public function produits()
    {
        return $this->hasMany(Produit::class);
    }

    public function panier()
    {
        return $this->hasOne(Panier::class);
    }

    public function commandes()
    {
        return $this->hasMany(Commande::class, 'client_id');
    }

    public function signalements()
    {
        return $this->hasMany(Signalement::class, 'client_id');
    }
}
