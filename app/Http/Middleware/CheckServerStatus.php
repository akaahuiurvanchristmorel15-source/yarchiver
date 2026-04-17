<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CheckServerStatus
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Vérifier le statut de la connexion à la base de données
        try {
            DB::connection()->getPdo();
        } catch (\Exception $e) {
            // Si la BD est down, afficher la page 503
            if ($request->wantsJson()) {
                return response()->json([
                    'error' => 'Service Unavailable',
                    'message' => 'The database connection is unavailable.',
                ], 503);
            }

            return response(
                view('errors.503'),
                503
            )->header('Content-Type', 'text/html; charset=utf-8');
        }

        return $next($request);
    }
}
