<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique(); // 'administrateur', 'direction', etc.
            $table->string('display_name'); // 'Admin', 'Super Admin', etc.
            $table->text('description')->nullable();
            $table->json('permissions')->default('[]'); // JSON array of permission keys
            $table->timestamps();
        });

        // Seed initial roles with their permissions
        \Illuminate\Support\Facades\DB::table('roles')->insert([
            [
                'name' => 'direction',
                'display_name' => 'Direction',
                'description' => 'Accès total à toutes les fonctionnalités',
                'permissions' => json_encode(['lecture', 'écriture', 'export', 'audit', 'administration', 'paramètres_système']),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'administrateur',
                'display_name' => 'Administrateur',
                'description' => 'Gestion complète sauf paramètres système',
                'permissions' => json_encode(['lecture', 'écriture', 'export', 'audit', 'administration']),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'gestionnaire',
                'display_name' => 'Gestionnaire',
                'description' => 'Création et modification de documents',
                'permissions' => json_encode(['lecture', 'écriture', 'export']),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'employe',
                'display_name' => 'Lecteur',
                'description' => 'Consultation uniquement',
                'permissions' => json_encode(['lecture']),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'auditeur',
                'display_name' => 'Auditeur',
                'description' => 'Lecture + accès aux journaux d\'audit',
                'permissions' => json_encode(['lecture', 'audit']),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('roles');
    }
};
