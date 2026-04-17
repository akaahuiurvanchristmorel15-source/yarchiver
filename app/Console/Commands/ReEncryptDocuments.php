<?php

namespace App\Console\Commands;

use App\Models\Document;
use App\Services\EncryptedStorage;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;

/**
 * php artisan documents:re-encrypt
 *
 * Migre tous les documents legacy (is_crypted = false) vers le nouveau système de chiffrement.
 *
 * Ce que fait la commande :
 *   1. Itère tous les documents non chiffrés
 *   2. Lit le fichier original en clair
 *   3. Chiffre et réécrit sous un nouveau nom *.enc
 *   4. Supprime l'ancien fichier en clair
 *   5. Met à jour file_path, file_hash, is_crypted en DB
 *
 * Usage :
 *   php artisan documents:re-encrypt
 *   php artisan documents:re-encrypt --dry-run   (prévisualisation sans modification)
 */
class ReEncryptDocuments extends Command
{
    protected $signature = 'documents:re-encrypt
                            {--dry-run : Affiche ce qui serait fait sans rien modifier}
                            {--force : Sauter la confirmation interactive}';

    protected $description = 'Migre les documents legacy (en clair) vers le chiffrement AES-256.';

    public function handle(): int
    {
        $isDryRun = $this->option('dry-run');

        $documents = Document::withTrashed() // Inclut les documents soft-deleted
            ->where('is_crypted', false)
            ->get();

        if ($documents->isEmpty()) {
            $this->info('✓ Aucun document non chiffré trouvé. Base déjà à jour.');
            return Command::SUCCESS;
        }

        $this->warn("⚑ {$documents->count()} document(s) à migrer vers le chiffrement.");

        if ($isDryRun) {
            $this->table(
                ['ID', 'Titre', 'file_path actuel', 'Taille'],
                $documents->map(fn($d) => [$d->id, $d->title, $d->file_path, number_format($d->file_size / 1024, 1) . ' Ko'])
            );
            $this->info('[DRY RUN] — Aucune modification effectuée.');
            return Command::SUCCESS;
        }

        if (!$this->option('force')) {
            if (!$this->confirm("Continuer avec le re-chiffrement de {$documents->count()} document(s) ?")) {
                $this->info('Opération annulée.');
                return Command::SUCCESS;
            }
        }

        $bar = $this->output->createProgressBar($documents->count());
        $bar->start();

        $success = 0;
        $errors  = [];

        foreach ($documents as $document) {
            try {
                // 1. Vérifier que le fichier physique existe
                if (!Storage::disk('local')->exists($document->file_path)) {
                    $errors[] = "[#{$document->id}] Fichier introuvable : {$document->file_path}";
                    $bar->advance();
                    continue;
                }

                // 2. Lire le contenu original en clair
                $originalContent = Storage::disk('local')->get($document->file_path);

                // 3. Calculer le hash AVANT chiffrement
                $hash = hash('sha256', $originalContent);

                // 4. Chiffrer
                $encrypted = Crypt::encrypt($originalContent, false);

                // 5. Écrire le fichier chiffré sous un nouveau nom opaque
                $newPath = 'archives/' . bin2hex(random_bytes(16)) . '.enc';
                Storage::disk('local')->put($newPath, $encrypted);

                // 6. Supprimer l'ancien fichier en clair
                Storage::disk('local')->delete($document->file_path);

                // 7. Mettre à jour la DB sans modifier updated_at
                \Illuminate\Support\Facades\DB::table('documents')
                    ->where('id', $document->id)
                    ->update([
                        'file_path'  => encrypt($newPath),  // Chiffrement manuel (cast Eloquent ignoré par DB::)
                        'file_hash'  => $hash,
                        'is_crypted' => true,
                    ]);

                $success++;
            } catch (\Throwable $e) {
                $errors[] = "[#{$document->id}] Erreur : " . $e->getMessage();
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        // Rapport final
        $this->info("✓ {$success} document(s) chiffré(s) avec succès.");

        if (!empty($errors)) {
            $this->error(count($errors) . ' erreur(s) :');
            foreach ($errors as $err) {
                $this->line("  — {$err}");
            }
            return Command::FAILURE;
        }

        return Command::SUCCESS;
    }
}
