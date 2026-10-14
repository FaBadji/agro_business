<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'nom', 'prenom', 'telephone', 'adresse', 'role_id', 'password', 'banni_jusqu_au',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $with = ['role'];

    protected function casts(): array
    {
        return [
            'banni_jusqu_au' => 'datetime',
        ];
    }

    public function estBanni(): bool
    {
        return $this->banni_jusqu_au && $this->banni_jusqu_au->isFuture();
    }

    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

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

    public function signalementsEnvoyes()
    {
        return $this->hasMany(Signalement::class, 'client_id');
    }

    public function signalementsRecus()
    {
        return $this->hasMany(Signalement::class, 'signale_id');
    }
}
