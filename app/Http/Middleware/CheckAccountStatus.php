<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Bloque l'accès aux utilisateurs dont le statut n'est pas 'actif'.
 * S'applique à toutes les routes protégées par 'auth'.
 */
class CheckAccountStatus
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        if (!$user) {
            return $next($request);
        }

        // Le super admin a toujours accès
        if ($user->isSuperAdmin()) {
            return $next($request);
        }

        $status = $user->status ?? 'en_attente';

        if ($status === 'en_attente') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => 'Votre compte est en attente d\'activation par le super administrateur.',
            ]);
        }

        if (in_array($status, ['inactif', 'suspendu'])) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => 'Votre compte a été désactivé. Contactez l\'administrateur.',
            ]);
        }

        return $next($request);
    }
}
