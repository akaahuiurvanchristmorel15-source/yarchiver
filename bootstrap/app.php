<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\CheckServerStatus;
use App\Http\Middleware\CheckAccountStatus;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Symfony\Component\HttpKernel\Exception\HttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(prepend: [
            CheckServerStatus::class,
        ], append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Déclaration de l'alias de middleware pour les rôles
        $middleware->alias([
            'role'           => \App\Http\Middleware\RoleMiddleware::class,
            'account.active' => CheckAccountStatus::class,
        ]);

        // Vérification du statut du compte sur toutes les routes 'auth'
        $middleware->appendToGroup('web', CheckAccountStatus::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Pour les requêtes Inertia (XHR), renvoyer la vue blade d'erreur 403
        // directement plutôt qu'une réponse JSON ou un modal d'erreur Inertia.
        $exceptions->render(function (HttpException $e, \Illuminate\Http\Request $request) {
            if ($e->getStatusCode() === 403 && $request->header('X-Inertia')) {
                return response()->view('errors.403', ['exception' => $e], 403);
            }
        });
    })->create();
