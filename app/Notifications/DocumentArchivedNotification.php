<?php

namespace App\Notifications;

use App\Models\Document;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class DocumentArchivedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    private Document $document;
    private string $authorName;

    /**
     * Create a new notification instance.
     */
    public function __construct(Document $document, string $authorName)
    {
        $this->document = $document;
        $this->authorName = $authorName;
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
    public function toMail(object $notifiable): \Illuminate\Notifications\Messages\MailMessage
    {
        return (new \Illuminate\Notifications\Messages\MailMessage)
            ->subject('Nouveau document archivé : ' . $this->document->title)
            ->greeting('Bonjour ' . $notifiable->name . ',')
            ->line("Un nouveau document vient d'être déposé dans les archives de YA Consulting.")
            ->line('**Titre :** ' . $this->document->title)
            ->line('**Déposé par :** ' . $this->authorName)
            ->action('Consulter le document', url('/documents'))
            ->line('Merci d\'utiliser notre système d\'archivage sécurisé.');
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
            'author_name' => $this->authorName,
            'message'     => "Un nouveau document a été archivé : {$this->document->title} par {$this->authorName}",
            'type'        => 'archive'
        ];
    }
}
