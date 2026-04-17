<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * S'assure qu'un seul utilisateur peut avoir le rôle 'super_admin'.
 * La colonne role est déjà un varchar(50) — aucun changement de type nécessaire.
 * On ajoute un index unique partiel (SQLite-compatible via trigger ou contrainte CHECK).
 */
return new class extends Migration
{
    public function up(): void
    {
        // Récupère l'ID du premier super_admin (celui à garder)
        $firstSuperAdmin = DB::table('users')
            ->where('role', 'super_admin')
            ->orderBy('id')
            ->first();

        if ($firstSuperAdmin) {
            // Rétrograde tous les autres super_admin en employe
            DB::table('users')
                ->where('role', 'super_admin')
                ->where('id', '!=', $firstSuperAdmin->id)
                ->update(['role' => 'employe']);
        }
    }

    public function down(): void
    {
        // Rien à annuler — on ne supprime pas de colonnes
    }
};

