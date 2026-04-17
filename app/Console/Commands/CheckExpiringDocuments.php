<?php

namespace App\Console\Commands;

use App\Models\Document;
use App\Models\User;
use App\Notifications\DocumentExpiringNotification;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;

class CheckExpiringDocuments extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'documents:check-expiring';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Vérifier les documents expirant dans moins de 7 jours et notifier les administrateurs';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info("Début de la vérification des documents arrivant à expiration...");

        // Documents qui expirent entre "maintenant" et dans "7 jours"
        $limitDate = Carbon::now()->addDays(7);
        $documents = Document::whereNotNull('expires_at')
            ->where('expires_at', '>', Carbon::now())
            ->where('expires_at', '<=', $limitDate)
            ->get();

        if ($documents->isEmpty()) {
            $this->info("Aucun document n'expire dans les 7 prochains jours.");
            return;
        }

        // On notifie les Administrateurs/Direction
        $notifiables = User::whereIn('role', ['super_admin', 'admin', 'administrateur', 'direction'])->get();

        if ($notifiables->isEmpty()) {
            $this->warn("Aucun administrateur à notifier.");
            return;
        }

        /** @var \App\Models\Document $document */
        foreach ($documents as $document) {
            $daysRemaining = Carbon::now()->diffInDays($document->expires_at);
            
            // Pour être précis (s'il reste moins de 24h, diffInDays renvoie 0, affichons 1 jour minimum)
            if ($daysRemaining == 0) {
                $daysRemaining = 1;
            }

            Notification::send($notifiables, new DocumentExpiringNotification($document, (int) $daysRemaining));
            $this->info("Alerte envoyée pour le document : {$document->title} (Expire dans {$daysRemaining} jours)");
        }

        $this->info("Vérification terminée.");
    }
}
