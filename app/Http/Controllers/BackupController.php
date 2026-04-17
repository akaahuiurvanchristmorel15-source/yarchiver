<?php

namespace App\Http\Controllers;

use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BackupController extends Controller
{
    // ── Liste des sauvegardes ──────────────────────────────────────────────────

    public function index(Request $request)
    {
        abort_unless($request->user()?->isAdmin(), 403, 'Accès réservé aux administrateurs.');

        $dirs    = array_reverse(Storage::disk('local')->directories('backups'));
        $backups = [];

        foreach ($dirs as $dir) {
            $manifestPath = "{$dir}/manifest.json";
            $manifest     = Storage::disk('local')->exists($manifestPath)
                ? json_decode(Storage::disk('local')->get($manifestPath), true)
                : null;

            // Calcul taille totale du répertoire de backup
            $size = 0;
            foreach (Storage::disk('local')->files($dir) as $file) {
                $size += Storage::disk('local')->size($file);
            }

            $backups[] = [
                'id'         => basename($dir),
                'date'       => $manifest['date'] ?? null,
                'date_human' => isset($manifest['date'])
                    ? Carbon::parse($manifest['date'])->translatedFormat('d M Y à H:i')
                    : basename($dir),
                'type'       => $manifest['type'] ?? 'full',
                'size'       => $this->formatSize($size),
                'contents'   => $manifest['contents'] ?? [],
            ];
        }

        // Documents en corbeille (softDeletes) — restaurables
        $trashed = Document::onlyTrashed()
            ->with(['category', 'user'])
            ->latest('deleted_at')
            ->take(50)
            ->get()
            ->map(fn($doc) => [
                'id'         => $doc->id,
                'title'      => $doc->title,
                'file_type'  => $doc->file_type,
                'category'   => $doc->category?->name ?? 'N/A',
                'author'     => $doc->user?->name ?? 'N/A',
                'deleted_at' => $doc->deleted_at->translatedFormat('d M Y à H:i'),
            ]);

        // Documents en archivage longue durée
        $longTermArchived = Document::where('long_term_archive', true)
            ->with(['category', 'user'])
            ->latest('archived_at')
            ->take(50)
            ->get()
            ->map(fn($doc) => [
                'id'             => $doc->id,
                'title'          => $doc->title,
                'file_type'      => $doc->file_type,
                'category'       => $doc->category?->name ?? 'N/A',
                'author'         => $doc->user?->name ?? 'N/A',
                'archived_at'    => $doc->archived_at?->translatedFormat('d M Y à H:i') ?? 'N/A',
                'archive_reason' => $doc->archive_reason ?? '',
                'expires_at'     => $doc->expires_at?->translatedFormat('d M Y') ?? 'N/A',
            ]);

        return Inertia::render('Backups/Index', [
            'backups'          => $backups,
            'trashed'          => $trashed,
            'longTermArchived' => $longTermArchived,
        ]);
    }

    // ── Lancer une sauvegarde manuelle ────────────────────────────────────────

    public function create(Request $request)
    {
        abort_unless($request->user()?->isAdmin(), 403, 'Accès réservé aux administrateurs.');

        Artisan::call('backup:run');

        return back()->with('success', '✓ Sauvegarde lancée avec succès.');
    }

    // ── Supprimer une sauvegarde ───────────────────────────────────────────────

    public function destroy(Request $request, string $backupId)
    {
        abort_unless($request->user()?->isAdmin(), 403, 'Accès réservé aux administrateurs.');

        // Sécurité : le backupId ne doit contenir que des caractères de date
        if (! preg_match('/^\d{4}-\d{2}-\d{2}_\d{6}$/', $backupId)) {
            abort(422, 'Identifiant de sauvegarde invalide.');
        }

        $dir = "backups/{$backupId}";

        if (! Storage::disk('local')->exists($dir)) {
            abort(404, 'Sauvegarde introuvable.');
        }

        Storage::disk('local')->deleteDirectory($dir);

        return back()->with('success', "Sauvegarde {$backupId} supprimée.");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private function formatSize(int $bytes): string
    {
        if ($bytes === 0) return '0 o';
        $units = ['o', 'Ko', 'Mo', 'Go'];
        $i     = (int) floor(log($bytes, 1024));
        return round($bytes / (1024 ** $i), 1) . ' ' . $units[$i];
    }
}
