<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        // 1. Vérification si l'utilisateur est connecté
        if (!auth()->check()) {
            return redirect()->route('login'); // Redirige les non-connectés
        }

        $user = auth()->user();

        // 2. Le Super Admin et les profils d'administration ont les droits
        if ($user->isAdmin()) {
            return $next($request);
        }

        // 3. Vérification si le rôle de l'utilisateur fait partie de ceux autorisés par la route
        if (in_array($user->role, $roles)) {
            return $next($request);
        }

        // 4. Si aucun rôle ne correspond, on bloque avec une erreur 403
        abort(403, "Accès refusé. Cette ressource nécessite un niveau d'accès supérieur.");
    }
}
