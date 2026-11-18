<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Produit extends Model
{
    protected $fillable = [
        'user_id', 'categorie_id', 'nom', 'description',
        'prix', 'prix_original', 'quantite', 'image', 'region', 'type_vente', 'statut',
    ];

    /** Attributs calculés ajoutés aux réponses JSON. */
    protected $appends = ['en_promotion', 'reduction_pourcentage'];

    protected function casts(): array
    {
        return [
            'prix' => 'decimal:2',
            'prix_original' => 'decimal:2',
        ];
    }

    public function agriculteur()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function categorie()
    {
        return $this->belongsTo(Categorie::class);
    }

    /**
     * Le produit est en promotion quand son prix a été baissé :
     * prix_original est renseigné et le prix courant est strictement inférieur.
     */
    public function getEnPromotionAttribute(): bool
    {
        return $this->prix_original !== null && (float) $this->prix < (float) $this->prix_original;
    }

    /** Pourcentage de baisse arrondi (0 si pas de promotion). */
    public function getReductionPourcentageAttribute(): int
    {
        if (! $this->en_promotion) {
            return 0;
        }

        return (int) round((1 - ((float) $this->prix / (float) $this->prix_original)) * 100);
    }

    /**
     * Applique un changement de prix côté vendeur :
     * - une baisse crée (ou continue) une promotion, en gardant le prix d'origine le plus élevé ;
     * - une remontée au prix initial (ou au-delà) met fin à la promotion ;
     * - une remontée intermédiaire reste une promotion, avec un prix courant mis à jour.
     */
    public function changerPrix(float $nouveauPrix): void
    {
        if ($nouveauPrix < (float) $this->prix) {
            $this->prix_original = $this->prix_original ?? $this->prix;
        } elseif ($this->prix_original !== null && $nouveauPrix >= (float) $this->prix_original) {
            $this->prix_original = null;
        }

        $this->prix = $nouveauPrix;
        $this->save();
    }
}
