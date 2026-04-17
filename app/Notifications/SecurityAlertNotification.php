<?php

namespace App\Notifications;

use App\Models\Document;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class SecurityAlertNotification extends Notification implements ShouldQueue
{
    use Queueable;

    private Document $document;
    private string $context;

    /**
     * Create a new notification instance.
     */
    public function __construct(Document $document, string $context = 'Altération de fichier détectée')
    {
        $this->document = $document;
        $this->context = $context;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database']; // Notification "in-app" uniquement
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'document_id' => $this->document->id,
            'title'       => $this->document->title,
            'context'     => $this->context,
            'message'     => "ALERTE SÉCURITÉ : {$this->context} pour le document '{$this->document->title}'. Intégrité du hash compromise.",
            'type'        => 'security_alert'
        ];
    }
}
