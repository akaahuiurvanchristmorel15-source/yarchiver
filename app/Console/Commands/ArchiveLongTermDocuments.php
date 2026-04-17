<?php

namespace App\Console\Commands;

use App\Models\Document;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class ArchiveLongTermDocuments extends Command
{
    protected $signature = 'documents:archive-longterm';
    protected $description = 'Marquer en archivage longue durée les documents expirés depuis plus de 90 jours';

    public function handle(): int
    {
        $cutoff = Carbon::now()->subDays(90);

        $documents = Document::whereNotNull('expires_at')
            ->where('expires_at', '<', $cutoff)
            ->where('long_term_archive', false)
            ->get();

        if ($documents->isEmpty()) {
            $this->info('Aucun document à archiver en longue durée.');
            return self::SUCCESS;
        }

        $count = 0;
        foreach ($documents as $doc) {
            $doc->update([
                'long_term_archive' => true,
                'archived_at'       => now(),
                'archive_reason'    => 'Archivage automatique — expiration dépassée de plus de 90 jours',
            ]);
            $this->line("  - Archivé : [{$doc->id}] {$doc->title}");
            $count++;
        }

        $this->info("✓ {$count} document(s) transféré(s) en archivage longue durée.");

        Log::channel('daily')->info("Archivage longue durée automatique", [
            'count'    => $count,
            'operator' => 'artisan:documents:archive-longterm',
        ]);

        return self::SUCCESS;
    }
}
