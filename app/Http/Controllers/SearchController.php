<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class SearchController extends Controller
{
    private function strategicSensitivityLevels(): array
    {
        return ['confidentiel', 'secret'];
    }

    private function applyVisibilityScope(Builder $query, Request $request): void
    {
        if ($request->user()?->canAccessStrategicArchives()) {
            return;
        }

        $query->where(function (Builder $visibleQuery) {
            $visibleQuery
                ->whereNull('sensitivity_level')
                ->orWhereNotIn('sensitivity_level', $this->strategicSensitivityLevels());
        });
    }

    public function index(Request $request)
    {
        $query         = trim($request->get('q', ''));
        $filterCat     = $request->get('category', '');
        $filterDept    = $request->get('department', '');
        $filterFormat  = $request->get('format', '');
        $filterStatus  = $request->get('status', '');
        $dateFrom      = $request->get('date_from', '');
        $dateTo        = $request->get('date_to', '');
        $canUseAdvancedSearch = $request->user()?->canUseAdvancedSearch() ?? false;

        if (! $canUseAdvancedSearch) {
            $filterCat = '';
            $filterDept = '';
            $filterFormat = '';
            $filterStatus = '';
            $dateFrom = '';
            $dateTo = '';
        }

        // ── Categories for filter sidebar ─────────────────────────────────────
        $categories = Category::orderBy('name')->pluck('name');

        // ── Total docs indexed ─────────────────────────────────────────────────
        $totalIndexedQuery = Document::query();
        $this->applyVisibilityScope($totalIndexedQuery, $request);
        $totalIndexed = $totalIndexedQuery->count();

        $results = [];

        if ($query !== '') {
            // Note : le champ `keywords` est chiffré (cast 'encrypted') — un
            // LIKE SQL ne peut pas opérer sur du texte chiffré. On filtre par
            // titre et description en SQL, puis on affine sur keywords en PHP.
            $dbQuery = Document::with(['category', 'user'])
                ->where(function ($q) use ($query) {
                    $q->where('title', 'like', "%{$query}%")
                      ->orWhere('description', 'like', "%{$query}%");
                });

            $this->applyVisibilityScope($dbQuery, $request);

            if ($canUseAdvancedSearch && $filterCat) {
                $dbQuery->whereHas('category', fn($q) => $q->where('name', $filterCat));
            }
            if ($canUseAdvancedSearch && $filterDept) {
                $dbQuery->whereHas('user', fn($q) => $q->where('department', $filterDept));
            }
            if ($canUseAdvancedSearch && $filterFormat) {
                $dbQuery->where('file_type', strtolower($filterFormat));
            }
            if ($canUseAdvancedSearch && $filterStatus === 'confidentiel') {
                $dbQuery->whereIn('sensitivity_level', $this->strategicSensitivityLevels());
            } elseif ($canUseAdvancedSearch && $filterStatus === 'archivé') {
                $dbQuery->where('long_term_archive', true);
            } elseif ($canUseAdvancedSearch && $filterStatus === 'actif') {
                $dbQuery->where('long_term_archive', false)
                        ->where(function (Builder $statusQuery) {
                            $statusQuery
                                ->whereNull('sensitivity_level')
                                ->orWhereNotIn('sensitivity_level', $this->strategicSensitivityLevels());
                        });
            }
            if ($canUseAdvancedSearch && $dateFrom) {
                $dbQuery->whereDate('created_at', '>=', $dateFrom);
            }
            if ($canUseAdvancedSearch && $dateTo) {
                $dbQuery->whereDate('created_at', '<=', $dateTo);
            }

            $queryLower = mb_strtolower($query);

            $results = $dbQuery->latest()->take(200)->get()
                // Affiner en PHP sur le champ keywords (chiffré, non requêtable en SQL)
                ->filter(function ($doc) use ($queryLower) {
                    if ($doc->keywords && mb_strpos(mb_strtolower($doc->keywords), $queryLower) !== false) {
                        return true;
                    }
                    // Déjà filtré par SQL sur title/description — on garde tout
                    return true;
                })
                ->take(50)
                ->map(function ($doc) {
                    $sizeBytes = $doc->file_size ?? 0;
                    $sizeLabel = $sizeBytes > 1048576
                        ? round($sizeBytes / 1048576, 1) . ' Mo'
                        : round($sizeBytes / 1024, 0) . ' Ko';

                    // Dériver le statut affiché
                    if (in_array($doc->sensitivity_level, $this->strategicSensitivityLevels(), true)) {
                        $status = 'confidentiel';
                    } elseif ($doc->long_term_archive) {
                        $status = 'archivé';
                    } else {
                        $status = 'actif';
                    }

                    return [
                        'id'          => (string) $doc->id,
                        'title'       => $doc->title,
                        'reference'   => 'ARC-' . $doc->created_at->format('Y') . '-' . str_pad($doc->id, 5, '0', STR_PAD_LEFT),
                        'category'    => $doc->category ? $doc->category->name : 'Non classé',
                        'subCategory' => '',
                        'date'        => $doc->created_at->translatedFormat('d M Y'),
                        'author'      => $doc->user ? $doc->user->name : 'Inconnu',
                        'department'  => $doc->user ? ($doc->user->department ?? 'N/A') : 'N/A',
                        'status'      => $status,
                        'size'        => $sizeLabel,
                        'format'      => strtoupper($doc->file_type ?? 'DOC'),
                        'tags'        => $doc->keywords ? array_map('trim', explode(',', $doc->keywords)) : [],
                        'excerpt'     => $doc->description
                                            ? mb_substr($doc->description, 0, 200) . (mb_strlen($doc->description) > 200 ? '…' : '')
                                            : '',
                        'lastAccess'  => $doc->updated_at->diffForHumans(),
                    ];
                })->values()->toArray();
        }

        return Inertia::render('Archives/Search', [
            'query'        => $query,
            'results'      => $results,
            'categories'   => $categories,
            'totalIndexed' => $totalIndexed,
            'filters'      => compact('filterCat', 'filterDept', 'filterFormat', 'filterStatus', 'dateFrom', 'dateTo'),
        ]);
    }
}
