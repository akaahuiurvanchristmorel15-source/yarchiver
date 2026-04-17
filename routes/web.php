<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\HealthCheckController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\SuperAdminLoginController;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::inertia('/demo', 'demo')->name('demo');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('search', [SearchController::class, 'index'])->name('search');
    
    // ── Users Management ────────────────────────────────────────────────────
    Route::get('users', [UserController::class, 'index'])->name('users');
    Route::post('users', [UserController::class, 'store'])->name('users.store');
    Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::get('activity-logs/export', [UserController::class, 'exportLogs'])->name('activity-logs.export');

    // ── Roles & Permissions Management ──────────────────────────────────────
    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
    Route::put('roles/{role}/permissions', [RoleController::class, 'updatePermissions'])->name('roles.updatePermissions');

    // ── Documents (Archives) ────────────────────────────────────────────────────
    // Compose routes AVANT resource pour éviter que {document} intercepte 'compose'
    Route::get('documents/compose', [DocumentController::class, 'compose'])->name('documents.compose');
    Route::post('documents/compose', [DocumentController::class, 'storeComposed'])->name('documents.compose.store');

    Route::resource('documents', DocumentController::class);

    // View/preview document in browser (instead of downloading)
    Route::get('documents/{document}/view', [DocumentController::class, 'view'])
        ->name('documents.view');

    // Full viewer page for documents
    Route::get('documents/{document}/viewer', [DocumentController::class, 'viewer'])
        ->name('documents.viewer');

    // Vérification du mot de passe d'un document protégé
    Route::post('documents/{document}/verify-password', [DocumentController::class, 'verifyPassword'])
        ->name('documents.verifyPassword');

    // Vérification d'intégrité d'un document (admin uniquement)
    Route::get('documents/{document}/integrity', [DocumentController::class, 'verifyIntegrity'])
        ->name('documents.integrity');

    // Restauration depuis la corbeille (admin uniquement)
    Route::post('documents/{document}/restore', [DocumentController::class, 'restore'])
        ->name('documents.restore')->withTrashed();

    // Suppression définitive (admin uniquement, après confirmation)
    Route::delete('documents/{document}/force', [DocumentController::class, 'forceDeleteDocument'])
        ->name('documents.force-delete')->withTrashed();

    // ── Sauvegardes & sécurité (admin uniquement) ────────────────────────────────
    Route::get('backups', [BackupController::class, 'index'])->name('backups.index');
    Route::post('backups', [BackupController::class, 'create'])->name('backups.create');
    Route::delete('backups/{backupId}', [BackupController::class, 'destroy'])->name('backups.destroy');

    // ── Categories (Folders) ────────────────────────────────────────────────────
    Route::post('categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    // ── Notifications ───────────────────────────────────────────────────────────
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.readAll');

});

// ── Super Admin Login ──────────────────────────────────────────────────────────
Route::get('/super-admin/login', [SuperAdminLoginController::class, 'show'])
    ->name('super-admin.login');
Route::post('/super-admin/login', [SuperAdminLoginController::class, 'store'])
    ->name('super-admin.login.store');
Route::post('/super-admin/logout', [SuperAdminLoginController::class, 'destroy'])
    ->middleware('auth')
    ->name('super-admin.logout');

// ── Super Admin — Gestion des statuts utilisateurs ────────────────────────────
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/super-admin/users', [\App\Http\Controllers\SuperAdminController::class, 'users'])
        ->name('super-admin.users');
    Route::post('users/{user}/toggle-status', [UserController::class, 'toggleStatus'])
        ->name('users.toggleStatus');
    Route::post('users/{user}/set-status', [UserController::class, 'setStatus'])
        ->name('users.setStatus');
});

// ── Health check endpoint ───────────────────────────────────────────────────────
Route::get('/api/ping', [HealthCheckController::class, 'ping']);
Route::get('/ping', fn() => response()->json(['ok' => true]));

require __DIR__ . '/settings.php';
