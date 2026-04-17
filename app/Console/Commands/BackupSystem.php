<?php

namespace App\Console\Commands;

use App\Models\Document;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use ZipArchive;

class BackupSystem extends Command
{
    protected $signature = 'backup:run';
    protected $description = 'Sauvegarde automatique du système (métadonnées + fichiers archivés)';

    public function handle(): int
    {
        $now       = Carbon::now();
        $timestamp = $now->format('Y-m-d_His');
        $backupDir = "backups/{$timestamp}";

        $this->info("Début de la sauvegarde — {$now->toDateTimeString()}");

        Storage::disk('local')->makeDirectory($backupDir);

        $this->exportMetadata($backupDir, $now);
        $this->backupDatabase($backupDir);
        $this->backupFiles($backupDir, $timestamp);
        $this->writeManifest($backupDir, $timestamp, $now);
        $this->cleanupOldBackups();

        $this->info("Sauvegarde terminée → storage/backups/{$timestamp}");

        Log::channel('daily')->info("Backup système réussi", [
            'timestamp' => $timestamp,
            'operator'  => 'artisan:backup:run',
        ]);

        return self::SUCCESS;
    }

    // ── Métadonnées ────────────────────────────────────────────────────────────

    private function exportMetadata(string $backupDir, Carbon $now): void
    {
        $documents = Document::withTrashed()->with(['category', 'user'])->get()->map(fn($doc) => [
            'id'                => $doc->id,
            'title'             => $doc->title,
            'description'       => $doc->description,
            'file_type'         => $doc->file_type,
            'file_size'         => $doc->file_size,
            'file_hash'         => $doc->file_hash,
            'sensitivity_level' => $doc->sensitivity_level,
            'long_term_archive' => $doc->long_term_archive ?? false,
            'archive_reason'    => $doc->archive_reason,
            'archived_at'       => $doc->archived_at?->toIso8601String(),
            'category'          => $doc->category?->name,
            'author'            => $doc->user?->name,
            'created_at'        => $doc->created_at?->toIso8601String(),
            'updated_at'        => $doc->updated_at?->toIso8601String(),
            'deleted_at'        => $doc->deleted_at?->toIso8601String(),
            'expires_at'        => $doc->expires_at?->toIso8601String(),
        ]);

        Storage::disk('local')->put(
            "{$backupDir}/documents_metadata.json",
            json_encode([
                'backup_date' => $now->toIso8601String(),
                'total'       => $documents->count(),
                'documents'   => $documents->toArray(),
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
        );

        $this->line("  - Métadonnées : {$documents->count()} document(s) exporté(s)");
    }

    // ── Base de données ────────────────────────────────────────────────────────

    private function backupDatabase(string $backupDir): void
    {
        $connection = config('database.default');

        if ($connection === 'sqlite') {
            $dbPath = config('database.connections.sqlite.database');

            if ($dbPath && file_exists($dbPath)) {
                $content = file_get_contents($dbPath);
                Storage::disk('local')->put("{$backupDir}/database.sqlite", $content);
                $sizeKo = round(filesize($dbPath) / 1024, 1);
                $this->line("  - Base SQLite : {$sizeKo} Ko sauvegardés");
            } else {
                $this->warn("  - Base SQLite introuvable : {$dbPath}");
            }
        } else {
            // MySQL / PostgreSQL : exporter les métadonnées JSON suffit comme filet de sécurité.
            // Pour mysqldump, configurer une tâche cron externe.
            $this->line("  - Base {$connection} : export JSON des métadonnées effectué. Configurer mysqldump en externe.");
        }
    }

    // ── Fichiers archivés ──────────────────────────────────────────────────────

    private function backupFiles(string $backupDir, string $timestamp): void
    {
        $archivesPath = Storage::disk('local')->path('archives');

        if (! is_dir($archivesPath)) {
            $this->line("  - Aucun fichier physique trouvé dans archives/");
            return;
        }

        $zipPath = Storage::disk('local')->path("{$backupDir}/archives.zip");

        $zip = new ZipArchive();
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            $this->warn("  - Impossible de créer le ZIP des archives");
            return;
        }

        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($archivesPath, \RecursiveDirectoryIterator::SKIP_DOTS)
        );

        $count = 0;
        foreach ($iterator as $file) {
            if ($file->isFile()) {
                $relativePath = substr($file->getRealPath(), strlen($archivesPath) + 1);
                $zip->addFile($file->getRealPath(), str_replace('\\', '/', $relativePath));
                $count++;
            }
        }

        $zip->close();
        $this->line("  - Archives physiques : {$count} fichier(s) compressé(s) → archives.zip");
    }

    // ── Manifest ───────────────────────────────────────────────────────────────

    private function writeManifest(string $backupDir, string $timestamp, Carbon $now): void
    {
        $manifest = [
            'version'     => '1.0',
            'timestamp'   => $timestamp,
            'date'        => $now->toIso8601String(),
            'type'        => 'full',
            'app'         => config('app.name'),
            'environment' => app()->environment(),
            'contents'    => ['documents_metadata.json', 'database.sqlite', 'archives.zip'],
        ];

        Storage::disk('local')->put(
            "{$backupDir}/manifest.json",
            json_encode($manifest, JSON_PRETTY_PRINT)
        );
    }

    // ── Nettoyage ──────────────────────────────────────────────────────────────

    private function cleanupOldBackups(): void
    {
        $cutoff  = Carbon::now()->subDays(30);
        $dirs    = Storage::disk('local')->directories('backups');
        $deleted = 0;

        foreach ($dirs as $dir) {
            $datePart = basename($dir);
            try {
                $date = Carbon::createFromFormat('Y-m-d_His', $datePart);
                if ($date && $date->lt($cutoff)) {
                    Storage::disk('local')->deleteDirectory($dir);
                    $deleted++;
                }
            } catch (\Throwable) {
                // Dossier au format inattendu — on ignore
            }
        }

        if ($deleted > 0) {
            $this->line("  - Nettoyage : {$deleted} ancienne(s) sauvegarde(s) supprimée(s) (> 30 jours)");
        }
    }
}
