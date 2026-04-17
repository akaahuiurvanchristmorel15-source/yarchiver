<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->boolean('long_term_archive')->default(false)->after('sensitivity_level');
            $table->timestamp('archived_at')->nullable()->after('long_term_archive');
            $table->string('archive_reason')->nullable()->after('archived_at');
        });
    }

    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->dropColumn(['long_term_archive', 'archived_at', 'archive_reason']);
        });
    }
};
