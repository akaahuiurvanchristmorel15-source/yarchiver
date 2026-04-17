<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class SuperAdminController extends Controller
{
    /**
     * Tableau de bord super admin — gestion des accès utilisateurs.
     */
    public function users(Request $request)
    {
        // Seul le super admin peut accéder à cette page
        if (!$request->user()?->isSuperAdmin()) {
            abort(403, 'Accès réservé au super administrateur.');
        }

        $users = User::where('email', '!=', (string) config('superadmin.email'))
            ->orderByRaw("FIELD(status, 'en_attente', 'inactif', 'suspendu', 'actif')")
            ->get()
            ->map(fn($u) => [
                'id'         => (string) $u->id,
                'firstName'  => $u->name,
                'lastName'   => $u->last_name ?? '',
                'email'      => $u->email,
                'role'       => $u->role ?? 'employe',
                'department' => $u->department ?? '',
                'status'     => $u->status ?? 'en_attente',
                'lastLogin'  => $u->last_login_at
                    ? Carbon::parse($u->last_login_at)->diffForHumans()
                    : 'Jamais',
                'createdAt'  => $u->created_at->translatedFormat('d M Y'),
            ]);

        $stats = [
            'total'    => $users->count(),
            'active'   => $users->where('status', 'actif')->count(),
            'pending'  => $users->whereIn('status', ['en_attente'])->count(),
            'inactive' => $users->whereIn('status', ['inactif', 'suspendu'])->count(),
        ];

        return Inertia::render('super-admin/users', [
            'users' => $users->values(),
            'stats' => $stats,
            'flash' => [
                'success' => session('success'),
            ],
        ]);
    }
}
