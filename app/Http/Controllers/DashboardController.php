<?php

namespace App\Http\Controllers;

use App\Services\DashboardStatsService;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        protected DashboardStatsService $dashboardStatsService
    ) {}

    public function index()
    {
        return Inertia::render('dashboard', $this->dashboardStatsService->getDashboardData());
    }
}
