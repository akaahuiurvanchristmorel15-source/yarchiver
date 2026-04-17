<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

#[Fillable([
    'name', 'last_name', 'email', 'password', 'role',
    'status', 'department', 'last_login_at',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable, SoftDeletes;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at'     => 'datetime',
            'password'              => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'last_login_at'         => 'datetime',
        ];
    }

    /**
     * Obtenir tous les documents archivés par l'utilisateur.
     */
    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    /**
     * Obtenir l'historique des actions (logs) de cet utilisateur.
     */
    public function activityLogs()
    {
        return $this->hasMany(ActivityLog::class);
    }

    /**
     * Helper pour vérifier si c'est le super admin.
     */
    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    /**
     * Helper pour vérifier le rôle.
     */
    public function isAdmin()
    {
        return in_array($this->role, ['super_admin', 'admin', 'administrateur', 'direction'], true);
    }

    public function permissions(): array
    {
        $role = strtolower((string) $this->role);

        $defaults = [
            'super_admin' => [
                'lecture', 'écriture', 'export', 'audit', 'administration',
                'paramètres_système', 'consultation_globale', 'recherche_avancee',
                'export_documents', 'archives_strategiques', 'super_administration',
            ],
            'direction' => [
                'lecture', 'écriture', 'export', 'audit', 'administration',
                'paramètres_système', 'consultation_globale', 'recherche_avancee',
                'export_documents', 'archives_strategiques',
            ],
            'admin' => ['lecture', 'écriture', 'export', 'audit', 'administration'],
            'administrateur' => ['lecture', 'écriture', 'export', 'audit', 'administration'],
            'gestionnaire' => ['lecture', 'écriture', 'export'],
            'employe' => ['lecture'],
            'auditeur' => ['lecture', 'audit'],
        ];

        if ($this->isSuperAdmin()) {
            return $defaults['super_admin'];
        }

        $roleRecord = \App\Models\Role::query()->where('name', $role)->first();

        if ($roleRecord && is_array($roleRecord->permissions)) {
            return $roleRecord->permissions;
        }

        return $defaults[$role] ?? ['lecture'];
    }

    public function hasPermission(string $permission): bool
    {
        if ($this->isSuperAdmin()) {
            return true;
        }

        return in_array($permission, $this->permissions(), true);
    }

    public function canAccessStrategicArchives(): bool
    {
        return $this->isSuperAdmin() || $this->hasPermission('archives_strategiques');
    }

    public function canUseAdvancedSearch(): bool
    {
        return $this->isAdmin() || $this->hasPermission('recherche_avancee');
    }

    public function canExportDocuments(): bool
    {
        return $this->isAdmin()
            || $this->hasPermission('export_documents')
            || $this->hasPermission('export');
    }
}
