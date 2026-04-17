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
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title'); // titre du document
            $table->text('description')->nullable(); // description
            $table->string('keywords')->nullable(); // mot-clé (séparés par des virgules)
            $table->string('file_path'); // Emplacement physique du fichier
            $table->string('file_type')->nullable(); // Extension (pdf, docx, etc.)
            $table->unsignedBigInteger('file_size')->nullable(); // Taille en octets
            $table->boolean('is_crypted')->default(false); // Indique si le fichier est crypté

            // Clés étrangères
            $table->foreignId('category_id')->constrained('categories')->onDelete('restrict');
            $table->foreignId('user_id')->constrained('users')->onDelete('restrict'); // auteur

            $table->timestamps(); // Gère la "date d'archivage"
            $table->softDeletes(); // Pour ne pas supprimer un document définitivement par erreur (corbeille)
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
