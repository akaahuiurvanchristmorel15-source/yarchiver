<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->string('document_password')->nullable()->after('is_crypted');
            $table->string('sensitivity_level')->default('interne')->after('document_password'); // public, interne, confidentiel, secret
        });

        // Enrichir la table activity_logs avec plus de détails
        Schema::table('activity_logs', function (Blueprint $table) {
            $table->string('ip_address', 45)->nullable()->after('action');
            $table->string('user_agent')->nullable()->after('ip_address');
            $table->text('details')->nullable()->after('user_agent');
        });
    }

    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->dropColumn(['document_password', 'sensitivity_level']);
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropColumn(['ip_address', 'user_agent', 'details']);
        });
    }
};
