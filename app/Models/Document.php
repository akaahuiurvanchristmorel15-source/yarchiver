<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Document extends Model
{
    use SoftDeletes, HasFactory;

    protected $fillable = [
        'title',
        'description',
        'keywords',
        'file_path',
        'file_type',
        'file_size',
        'download_count',
        'file_hash',
        'is_crypted',
        'document_password',
        'sensitivity_level',
        'long_term_archive', // Archivage longue durée
        'archived_at',       // Date de passage en longue durée
        'archive_reason',    // Motif d'archivage longue durée
        'expires_at',
        'category_id',
        'user_id',
    ];

    /**
     * Casts : chiffrement automatique des colonnes sensibles en DB.
     * Laravel utilise AES-256-CBC via APP_KEY pour encrypt/decrypt.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_crypted'        => 'boolean',
        'long_term_archive' => 'boolean',
        'file_path'         => 'encrypted',
        'keywords'          => 'encrypted',
        'expires_at'        => 'datetime',
        'archived_at'       => 'datetime',
    ];

    /**
     * Obtenir l'auteur (utilisateur) de ce document.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Obtenir la catégorie du document.
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Obtenir l'historique des actions de ce document.
     */
    public function activityLogs()
    {
        return $this->hasMany(ActivityLog::class);
    }
}
