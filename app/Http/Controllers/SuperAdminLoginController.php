<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use App\Models\User;

class SuperAdminLoginController extends Controller
{
    /**
     * Affiche la page de connexion Super Admin.
     */
    public function show()
    {
        if (Auth::check() && Auth::user()?->isSuperAdmin()) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('auth/super-admin-login');
    }

    /**
     * Traite la tentative de connexion Super Admin.
     * Il n'existe qu'un seul super admin défini dans le .env.
     */
    public function store(Request $request)
    {
        $request->validate([
            'secret_key' => ['required', 'string'],
            'password'   => ['required', 'string'],
        ], [
            'secret_key.required' => 'La clé secrète est requise.',
            'password.required'   => 'Le mot de passe est requis.',
        ]);

        // Throttle : 5 tentatives / 60 secondes par IP
        $throttleKey = 'super-admin-login:' . $request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()->withErrors([
                'secret_key' => "Trop de tentatives. Réessayez dans {$seconds} secondes.",
            ]);
        }

        // Vérification de la clé secrète et du mot de passe via .env
        $validKey      = config('superadmin.secret_key');
        $validPassword = config('superadmin.password');

        if (
            !hash_equals($validKey, $request->secret_key) ||
            !hash_equals($validPassword, $request->password)
        ) {
            RateLimiter::hit($throttleKey, 60);

            return back()->withErrors([
                'secret_key' => 'Clé secrète ou mot de passe incorrect.',
            ]);
        }

        RateLimiter::clear($throttleKey);

        // Trouver ou créer l'unique utilisateur super_admin
        $superAdmin = User::withTrashed()->firstOrCreate(
            ['email' => config('superadmin.email')],
            [
                'name'              => 'Super',
                'last_name'         => 'Admin',
                'email'             => config('superadmin.email'),
                'password'          => bcrypt(Str::random(64)), // mot de passe aléatoire – connexion via secret key uniquement
                'role'              => 'super_admin',
                'email_verified_at' => now(),
                'status'            => 'actif',
            ]
        );

        // Réactiver si soft-deleted
        if ($superAdmin->trashed()) {
            $superAdmin->restore();
        }

        // S'assurer que le super admin conserve le rôle super_admin
        $superAdmin->forceFill(['role' => 'super_admin'])->save();

        Auth::login($superAdmin, false);
        $request->session()->regenerate();

        return redirect()->route('dashboard');
    }

    /**
     * Déconnexion.
     */
    public function destroy(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
