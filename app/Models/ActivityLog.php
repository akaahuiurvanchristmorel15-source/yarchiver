<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    protected $fillable = [
        'user_id',
        'document_id',
        'action',
        'ip_address',
        'user_agent',
        'details',
    ];

    /**
     * Obtenir l'utilisateur responsable de cette action.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Obtenir le document sur lequel l'action a été effectuée.
     */
    public function document()
    {
        return $this->belongsTo(Document::class);
    }
}
