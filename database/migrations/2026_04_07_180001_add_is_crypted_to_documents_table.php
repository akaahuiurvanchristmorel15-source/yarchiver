<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ajoute les colonnes de chiffrement (Phase 4) sur la table documents existante.
 *
 * - is_crypted : booléen indiquant si le fichier physique est chiffré (AES-256)
 *   Note : déjà présente dans le fichier create_documents_table.php mais la migration
 *   étant déjà exécutée, cette colonne n'a pas été créée en base.
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            if (!Schema::hasColumn('documents', 'is_crypted')) {
                $table->boolean('is_crypted')->default(false)->after('file_size')
                    ->comment('Indique si le fichier physique est chiffré (AES-256)');
            }
        });
    }

    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            if (Schema::hasColumn('documents', 'is_crypted')) {
                $table->dropColumn('is_crypted');
            }
        });
    }
};
