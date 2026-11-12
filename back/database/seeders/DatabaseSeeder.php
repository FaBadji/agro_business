<?php

namespace Database\Seeders;

use App\Models\Categorie;
use App\Models\Produit;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Jeu de données de démonstration :
 * - 1 administrateur
 * - 2 agriculteurs avec leurs produits
 * - 1 client de test
 *
 * Commande : php artisan db:seed
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ---------- Comptes de démonstration ----------
        $admin = User::firstOrCreate(
            ['telephone' => '700000000'],
            [
                'nom'       => 'Admin',
                'prenom'    => 'Super',
                'role_id'   => Role::where('nom', 'admin')->value('id'),
                'password'  => Hash::make('admin123'),
            ],
        );

        $agriculteur = User::firstOrCreate(
            ['telephone' => '771112233'],
            [
                'nom'       => 'Diallo',
                'prenom'    => 'Mamadou',
                'role_id'   => Role::where('nom', 'agriculteur')->value('id'),
                'password'  => Hash::make('agri123'),
            ],
        );

        $client = User::firstOrCreate(
            ['telephone' => '776667788'],
            [
                'nom'       => 'Fall',
                'prenom'    => 'Awa',
                'adresse'   => 'Thiès',
                'role_id'   => Role::where('nom', 'client')->value('id'),
                'password'  => Hash::make('client123'),
            ],
        );

        // ---------- Produits de démonstration ----------
        $categorieFruits = Categorie::where('nom', 'Fruits')->first()
            ?? Categorie::where('nom', 'Fruits tropicaux')->first();
        $categorieLegumes = Categorie::where('nom', 'Légumes')->first();

        if ($categorieFruits) {
            Produit::firstOrCreate(
                ['nom' => 'Mangues Kent'],
                [
                    'user_id'       => $agriculteur->id,
                    'categorie_id'  => $categorieFruits->id,
                    'description'   => 'Mangues fraîches de Casamance',
                    'prix'          => 2000,
                    'quantite'      => 100,
                    'region'        => 'Casamance',
                    'type_vente'    => 'les_deux',
                    'statut'        => 'mure',
                ],
            );
        }

        if ($categorieLegumes) {
            Produit::firstOrCreate(
                ['nom' => 'Tomates fraîches'],
                [
                    'user_id'       => $agriculteur->id,
                    'categorie_id'  => $categorieLegumes->id,
                    'description'   => 'Tomates récoltées le jour même',
                    'prix'          => 1000,
                    'quantite'      => 50,
                    'region'        => 'Thiès',
                    'type_vente'    => 'les_deux',
                    'statut'        => 'mure',
                ],
            );
        }

        // ---------- Catégories de l'accueil ----------
        $this->call(CategorieSeeder::class);
    }
}
