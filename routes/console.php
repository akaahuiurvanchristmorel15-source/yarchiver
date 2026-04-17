<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// ── Planificateur de tâches automatiques ────────────────────────────────────────

// Sauvegarde complète du système chaque nuit à 02h00
Schedule::command('backup:run')->dailyAt('02:00')->withoutOverlapping();

// Vérification des documents expirant dans 7 jours — notification aux admins chaque matin
Schedule::command('documents:check-expiring')->dailyAt('08:00')->withoutOverlapping();

// Archivage longue durée des documents expirés depuis > 90 jours — chaque nuit à 03h00
Schedule::command('documents:archive-longterm')->dailyAt('03:00')->withoutOverlapping();
