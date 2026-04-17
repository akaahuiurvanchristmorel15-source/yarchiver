<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // La colonne parent_id et ses index existent déjà dans cette base.
        // On s'assure juste que le schéma est en ordre.
        if (!Schema::hasColumn('categories', 'parent_id')) {
            Schema::table('categories', function (Blueprint $table) {
                // Supprimer la contrainte unique globale sur le nom si elle existe
                if (collect(DB::select("SHOW INDEX FROM categories WHERE Key_name = 'categories_name_unique'"))->isNotEmpty()) {
                    $table->dropUnique('categories_name_unique');
                }

                // Ajouter la colonne parent_id (null = dossier racine)
                $table->foreignId('parent_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('categories')
                    ->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);
            $table->dropColumn('parent_id');
            $table->unique('name');
        });
    }
};
