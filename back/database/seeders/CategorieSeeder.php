<?php

namespace Database\Seeders;

use App\Models\Categorie;
use Illuminate\Database\Seeder;

/** Catégories de base affichées sur la page d'accueil. */
class CategorieSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['nom' => 'Légumes', 'description' => 'Produits maraîchers frais de saison'],
            ['nom' => 'Fruits', 'description' => 'Fruits locaux mûrs et frais'],
            ['nom' => 'Céréales', 'description' => 'Mil, riz, maïs et autres céréales'],
            ['nom' => 'Tubercules', 'description' => 'Manioc, patate douce, igname'],
            ['nom' => 'Élevage', 'description' => 'Produits issus de l’élevage local'],
            ['nom' => 'Autres', 'description' => 'Autres produits agricoles'],
        ];

        foreach ($categories as $categorie) {
            Categorie::firstOrCreate(
                ['nom' => $categorie['nom']],
                ['description' => $categorie['description']],
            );
        }
    }
}
