<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('produits', function (Blueprint $table) {
            // Prix avant la promotion. Renseigné dès qu'un agriculteur baisse son prix,
            // remis à null quand le prix remonte à ce niveau initial ou au-delà.
            $table->decimal('prix_original', 10, 2)->nullable()->after('prix');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('produits', function (Blueprint $table) {
            $table->dropColumn('prix_original');
        });
    }
};
