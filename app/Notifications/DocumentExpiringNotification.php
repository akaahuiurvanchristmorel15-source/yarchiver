<?php

namespace App\Notifications;

use App\Models\Document;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class DocumentExpiringNotification extends Notification implements ShouldQueue
{
    use Queueable;

    private Document $document;
    private int $daysRemaining;

    /**
     * Create a new notification instance.
     */
    public function __construct(Document $document, int $daysRemaining)
    {
        $this->document = $document;
        $this->daysRemaining = $daysRemaining;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $dayStr = $this->daysRemaining === 1 ? '1 jour' : "{$this->daysRemaining} jours";

        return (new MailMessage)
            ->subject('Alerte : Document expirant prochainement')
            ->greeting('Bonjour ' . $notifiable->name . ',')
            ->line('Le document "' . $this->document->title . '" arrivera à expiration dans ' . $dayStr . '.')
            ->line('Veuillez prendre les mesures nécessaires (destruction ou prolongation légale).')
            ->action('Consulter le document', url('/documents'))
            ->error() // Stylise le bouton/email en rouge pour marquer l'urgence
            ->line('Ceci est une alerte automatique générée par le système Archival-X.');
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
            'message'     => "Le document '{$this->document->title}' expire dans {$this->daysRemaining} jour(s).",
            'type'        => 'expiration'
        ];
    }
}
