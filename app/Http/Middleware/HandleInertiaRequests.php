<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'permissions' => $user ? $user->permissions() : [],
                'capabilities' => [
                    'can_access_strategic_archives' => $user ? $user->canAccessStrategicArchives() : false,
                    'can_use_advanced_search' => $user ? $user->canUseAdvancedSearch() : false,
                    'can_export_documents' => $user ? $user->canExportDocuments() : false,
                ],
                'notifications' => $user
                    ? $user->unreadNotifications()->latest()->take(5)->get()
                    : [],
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Ajout du nombre d'utilisateurs en attente pour la sidebar
            'pending_users_count' => \App\Models\User::where('status', 'en_attente')->count(),
        ];
    }
}
