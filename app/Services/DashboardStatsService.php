<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Document;

class DashboardStatsService
{
    public function getDashboardData(): array
    {
        $totalArchives = Document::count();
        $totalDownloads = Document::sum('download_count');
        $activeCategories = Category::has('documents')->count();
        $totalSize = Document::sum('file_size');
        $sizeInMb = round($totalSize / 1048576, 2);

        $stats = [
            [
                'label' => 'Total Documents',
                'value' => (string) $totalArchives,
                'delta' => 'Réel',
                'up' => true,
                'icon' => '◈',
            ],
            [
                'label' => 'Téléchargements',
                'value' => (string) $totalDownloads,
                'delta' => 'Réel',
                'up' => true,
                'icon' => '⬡',
            ],
            [
                'label' => 'Catégories actives',
                'value' => (string) $activeCategories,
                'delta' => 'Réel',
                'up' => true,
                'icon' => '◉',
            ],
            [
                'label' => 'Stockage Utilisé',
                'value' => $sizeInMb . ' MB',
                'delta' => 'Réel',
                'up' => true,
                'icon' => '▣',
            ],
        ];

        $recentDocuments = Document::with(['category', 'user'])
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($doc) => [
                'id' => $doc->id,
                'name' => $doc->title . '.' . $doc->file_type,
                'category' => $doc->category?->name ?? 'Non classé',
                'date' => $doc->created_at->translatedFormat('d M Y'),
                'author' => $doc->user?->name ?? 'Inconnu',
                'downloads' => $doc->download_count,
                'sensitivity' => $doc->sensitivity_level ?? 'public',
            ])
            ->values()
            ->toArray();

        $mostViewed = Document::with(['category'])
            ->where('download_count', '>', 0)
            ->orderByDesc('download_count')
            ->take(5)
            ->get()
            ->map(fn ($doc) => [
                'id' => $doc->id,
                'name' => $doc->title,
                'type' => strtoupper($doc->file_type),
                'category' => $doc->category?->name ?? 'Non classé',
                'downloads' => $doc->download_count,
                'sensitivity' => $doc->sensitivity_level ?? 'public',
            ])
            ->values()
            ->toArray();

        $sensitivityCounts = Document::selectRaw('sensitivity_level, COUNT(*) as count')
            ->groupBy('sensitivity_level')
            ->pluck('count', 'sensitivity_level')
            ->toArray();

        $sensitivityLevels = [
            ['key' => 'public', 'label' => 'Public', 'color' => '#4ade80'],
            ['key' => 'interne', 'label' => 'Interne', 'color' => '#60a5fa'],
            ['key' => 'confidentiel', 'label' => 'Confidentiel', 'color' => '#fbbf24'],
            ['key' => 'secret', 'label' => 'Secret', 'color' => '#f87171'],
        ];

        $bySensitivity = array_map(fn ($level) => [
            'key' => $level['key'],
            'label' => $level['label'],
            'color' => $level['color'],
            'count' => $sensitivityCounts[$level['key']] ?? 0,
        ], $sensitivityLevels);

        $byMonth = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $count = Document::whereYear('created_at', $month->year)
                ->whereMonth('created_at', $month->month)
                ->count();

            $byMonth[] = [
                'month' => $month->translatedFormat('M'),
                'count' => $count,
            ];
        }

        $topCategories = Category::withCount('documents')
            ->has('documents')
            ->orderByDesc('documents_count')
            ->take(5)
            ->get()
            ->map(fn ($category) => [
                'name' => $category->name,
                'count' => $category->documents_count,
            ])
            ->values()
            ->toArray();

        $archivingStats = [
            'bySensitivity' => $bySensitivity,
            'byMonth' => $byMonth,
            'topCategories' => $topCategories,
        ];

        $activity = ActivityLog::with('document')
            ->latest()
            ->take(6)
            ->get()
            ->map(function ($log) {
                $icon = '◈';
                if ($log->action === 'telechargement') {
                    $icon = '↓';
                }
                if ($log->action === 'suppression') {
                    $icon = '⬡';
                }

                return [
                    'action' => ucfirst($log->action),
                    'item' => $log->document?->title ?? 'Document introuvable',
                    'time' => $log->created_at->diffForHumans(),
                    'icon' => $icon,
                ];
            })
            ->values()
            ->toArray();

        return [
            'stats' => $stats,
            'recentDocuments' => $recentDocuments,
            'mostViewed' => $mostViewed,
            'archivingStats' => $archivingStats,
            'activity' => $activity,
        ];
    }
}
