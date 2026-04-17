<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Statut du compte
            $table->enum('status', ['actif', 'inactif', 'suspendu', 'en_attente'])
                  ->default('en_attente')
                  ->after('role');

            // Département / service
            $table->string('department', 100)
                  ->nullable()
                  ->after('status');

            // Dernière connexion
            $table->timestamp('last_login_at')
                  ->nullable()
                  ->after('department');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['status', 'department', 'last_login_at']);
        });
    }
};
