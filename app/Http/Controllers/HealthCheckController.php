<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Response;

class HealthCheckController extends Controller
{
    /**
     * Vérifie l'état de santé de l'application
     */
    public function ping()
    {
        try {
            // Test de la connexion à la base de données
            DB::connection()->getPdo();

            return response()->json([
                'status' => 'ok',
                'timestamp' => now(),
                'db' => 'connected',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'timestamp' => now(),
                'db' => 'disconnected',
                'error' => $e->getMessage(),
            ], 503);
        }
    }

    /**
     * Vérifie uniquement la BD
     */
    public function database()
    {
        try {
            DB::connection()->getPdo();
            return response()->json(['db' => 'connected'], 200);
        } catch (\Exception $e) {
            return response()->json(['db' => 'disconnected', 'error' => $e->getMessage()], 503);
        }
    }
}
