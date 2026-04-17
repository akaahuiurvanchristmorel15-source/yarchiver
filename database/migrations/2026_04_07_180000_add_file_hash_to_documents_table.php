<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ajoute les colonnes de sécurité additionnelles pour le système de chiffrement Phase 4.
 *
 * Colonnes ajoutées :
 *  - file_hash (string|null) : SHA-256 du contenu original pour vérification d'intégrité
 *
 * Note : is_crypted (boolean) a été ajouté directement dans create_documents_table.php
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            // Hash SHA-256 du fichier original (avant chiffrement) — pour vérification d'intégrité
            $table->string('file_hash', 64)->nullable()->after('file_size')
                ->comment('SHA-256 du contenu original, calculé avant chiffrement');
        });
    }

    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->dropColumn('file_hash');
        });
    }
};
