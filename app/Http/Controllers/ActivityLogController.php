<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ActivityLogController extends Controller
{
    /**
     * Affiche l'interface "Historique et Traçabilité" pour visualiser toutes les actions.
     * NB : Cette route sera sécurisée par le middleware pour n'être visible que par l'Administrateur (et potentiellement la Direction).
     */
    public function index(Request $request)
    {
        // On récupère les logs avec l'Eager Loading de la relation User et Document.
        // Important: on fait "withTrashed" sur document car une action peut cibler un document aujourd'hui supprimé (corbeille logicielle).
        $logs = ActivityLog::with(['user', 'document' => function($query) {
            $query->withTrashed(); 
        }])
        ->latest()
        ->paginate(20)
        ->withQueryString();

        return Inertia::render('Archives/ActivityLogs', [
            'logs' => $logs,
        ]);
    }

    // Remarque : 
    // Il n'y a intentionnellement pas de méthode store/update/destroy ici : 
    // l'historique des activités doit être inviolable et 100% automatisé. 
    // Seul le système (DocumentController) a le droit d'ajouter des lignes dans cette table, personne ne peut les effacer manuellement.
}
