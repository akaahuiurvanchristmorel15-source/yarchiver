<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::table('roles')
            ->where('name', 'direction')
            ->update([
                'description' => 'Accès complet aux archives stratégiques avec consultation globale, recherche avancée et export de documents.',
                'permissions' => json_encode([
                    'lecture',
                    'écriture',
                    'export',
                    'audit',
                    'administration',
                    'paramètres_système',
                    'consultation_globale',
                    'recherche_avancee',
                    'export_documents',
                    'archives_strategiques',
                ]),
                'updated_at' => now(),
            ]);
    }

    public function down(): void
    {
        DB::table('roles')
            ->where('name', 'direction')
            ->update([
                'description' => 'Accès total à toutes les fonctionnalités',
                'permissions' => json_encode([
                    'lecture',
                    'écriture',
                    'export',
                    'audit',
                    'administration',
                    'paramètres_système',
                ]),
                'updated_at' => now(),
            ]);
    }
};