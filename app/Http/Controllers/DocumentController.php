<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Category;
use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class DocumentController extends Controller
{
    private const MIME_MAP = [
        'pdf'  => 'application/pdf',
        'doc'  => 'application/msword',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls'  => 'application/vnd.ms-excel',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'png'  => 'image/png',
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
    ];

    /**
     * Créer une entrée enrichie dans le journal d'accès.
     */
    private function logActivity(Request $request, int $documentId, string $action, ?string $details = null): void
    {
        ActivityLog::create([
            'user_id'     => auth()->id(),
            'document_id' => $documentId,
            'action'      => $action,
            'ip_address'  => $request->ip(),
            'user_agent'  => substr($request->userAgent() ?? '', 0, 255),
            'details'     => $details,
        ]);
    }

    /**
     * Vérifier le mot de passe d'un document protégé.
     */
    private function checkDocumentPassword(Document $document, ?string $password): bool
    {
        if (!$document->document_password) {
            return true; // Pas de mot de passe requis
        }

        if (!$password) {
            return false;
        }

        return Hash::check($password, $document->document_password);
    }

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

    private function ensureStrategicAccess(Request $request, Document $document): void
    {
        if (! in_array($document->sensitivity_level, $this->strategicSensitivityLevels(), true)) {
            return;
        }

        if ($request->user()?->canAccessStrategicArchives()) {
            return;
        }

        abort(403, 'Accès réservé à la Direction pour les archives stratégiques.');
    }

    /**
     * Display a listing of all archives with real stats and folders.
     */
    public function index(Request $request)
    {
        // ── Real Stats ──────────────────────────────────────────────────────────
        $visibleDocuments = Document::query();
        $this->applyVisibilityScope($visibleDocuments, $request);

        $totalDocs   = (clone $visibleDocuments)->count();
        $totalSize   = (clone $visibleDocuments)->sum('file_size');
        $sizeInGb    = $totalSize > 0 ? round($totalSize / 1073741824, 1) . ' Go' : '0 Go';
        $expiredThisMonth = (clone $visibleDocuments)
            ->whereNotNull('expires_at')
            ->whereYear('expires_at', Carbon::now()->year)
            ->whereMonth('expires_at', Carbon::now()->month)
            ->count();
        $accessToday = ActivityLog::whereDate('created_at', Carbon::today())->count();

        $archiveStats = [
            ['val' => (string) $totalDocs,       'label' => 'Documents total',   'delta' => 'Réel',  'icon' => '◈', 'up' => true],
            ['val' => $sizeInGb,                 'label' => 'Stockage utilisé',  'delta' => 'Réel',  'icon' => '⬡', 'up' => true],
            ['val' => (string) $expiredThisMonth,'label' => 'Expirés ce mois',   'delta' => 'Réel',  'icon' => '◉', 'up' => false],
            ['val' => (string) $accessToday,     'label' => "Accès aujourd'hui", 'delta' => 'Réel',  'icon' => '▣', 'up' => true],
        ];

        // ── Folders (categories with real counts) ───────────────────────────────
        $folderIcons  = ['📋', '📊', '📝', '✉️', '🏛', '🧾', '📌', '👥', '📁'];
        $folderColors = ['#C8A97E', '#7E9BC8', '#C87E9B', '#9BC87E', '#C8A97E', '#7E9BC8', '#C87E9B', '#9BC87E'];

        // ── Charger TOUTES les catégories à plat (une seule requête) ────────────
        $allCats = Category::withCount([
                'documents' => function (Builder $query) use ($request) {
                    $this->applyVisibilityScope($query, $request);
                },
            ])
            ->withSum([
                'documents' => function (Builder $query) use ($request) {
                    $this->applyVisibilityScope($query, $request);
                },
            ], 'file_size')
            ->get();

        // ── Construire l'arborescence récursivement ──────────────────────────────
        $buildFolderData = function ($cat, $i) use ($folderIcons, $folderColors, $allCats, &$buildFolderData) {
            $sizeBytes = $cat->documents_sum_file_size ?? 0;
            $sizeLabel = $sizeBytes > 1073741824
                ? round($sizeBytes / 1073741824, 1) . ' Go'
                : round($sizeBytes / 1048576, 0) . ' Mo';

            $children = $allCats->where('parent_id', $cat->id)->values();

            return [
                'id'           => (string) $cat->id,
                'name'         => $cat->name,
                'count'        => $cat->documents_count,
                'size'         => $sizeLabel,
                'color'        => $folderColors[$i % count($folderColors)],
                'icon'         => $folderIcons[$i % count($folderIcons)],
                'lastModified' => $cat->updated_at->diffForHumans(),
                'parent_id'    => $cat->parent_id ? (string) $cat->parent_id : null,
                'children'     => $children->map(fn ($sub, $j) => $buildFolderData($sub, $i + $j + 1))->values()->toArray(),
            ];
        };

        // Uniquement les dossiers racine (sans parent)
        $folders = $allCats
            ->filter(fn ($cat) => is_null($cat->parent_id))
            ->values()
            ->map(fn ($cat, $i) => $buildFolderData($cat, $i));

        // ── Documents list ───────────────────────────────────────────────────────
        $query = Document::with(['category', 'user'])->latest();
        $this->applyVisibilityScope($query, $request);

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }
        if ($request->filled('category')) {
            $query->where('category_id', $request->category);
        }

        $documents = $query->paginate(50)->through(function ($doc) {
            $sizeBytes = $doc->file_size ?? 0;
            $sizeLabel = $sizeBytes > 1048576
                ? round($sizeBytes / 1048576, 1) . ' Mo'
                : round($sizeBytes / 1024, 0) . ' Ko';

            return [
                'id'          => (string) $doc->id,
                'reference'   => 'ARC-' . $doc->created_at->format('Y') . '-' . str_pad($doc->id, 5, '0', STR_PAD_LEFT),
                'title'       => $doc->title,
                'description' => $doc->description,
                'category'    => $doc->category ? $doc->category->name : 'Non classé',
                'department'  => $doc->user ? ($doc->user->department ?? 'N/A') : 'N/A',
                'author'      => $doc->user ? $doc->user->name : 'Inconnu',
                'createdAt'   => $doc->created_at->translatedFormat('d M Y'),
                'updatedAt'   => $doc->updated_at->translatedFormat('d M Y'),
                'expiresAt'   => $doc->expires_at ? $doc->expires_at->translatedFormat('d M Y') : null,
                'status'      => in_array($doc->sensitivity_level, $this->strategicSensitivityLevels(), true) ? 'confidentiel' : 'actif',
                'format'      => strtoupper($doc->file_type ?? 'DOC'),
                'size'        => $sizeLabel,
                'version'     => 1,
                'tags'        => $doc->keywords ? explode(',', $doc->keywords) : [],
                'accessLevel' => $doc->sensitivity_level ?? 'interne',
                'isProtected' => !empty($doc->document_password),
                'downloads'   => $doc->download_count ?? 0,
                'views'       => $doc->view_count ?? 0,
            ];
        });

        $categories = Category::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('Archives/Index', [
            'archiveStats' => $archiveStats,
            'folders'      => $folders,
            'documents'    => $documents,
            'categories'   => $categories,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = Category::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Documents/Create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Affiche l'éditeur de document Word intégré.
     */
    public function compose()
    {
        $categories = Category::orderBy('name')->get(['id', 'name']);
        return Inertia::render('Documents/Compose', [
            'categories' => $categories,
        ]);
    }

    /**
     * Archive un document composé dans l'éditeur (HTML → .doc chiffré).
     */
    public function storeComposed(Request $request)
    {
        $request->validate([
            'title'             => 'required|string|max:255',
            'category_id'       => 'required|exists:categories,id',
            'description'       => 'nullable|string',
            'keywords'          => 'nullable|string',
            'sensitivity_level' => 'nullable|in:public,interne,confidentiel,secret',
            'content'           => 'required|string',
        ]);

        $date    = now()->translatedFormat('d F Y');
        $title   = htmlspecialchars($request->title, ENT_QUOTES, 'UTF-8');
        $body    = $request->content; // HTML from the editor

        $docHtml = <<<HTML
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8">
<title>{$title}</title>
<!--[if gte mso 9]><xml>
  <w:WordDocument>
    <w:View>Print</w:View>
    <w:Zoom>100</w:Zoom>
  </w:WordDocument>
</xml><![endif]-->
<style>
  @page { size: A4 portrait; margin: 2.5cm 2cm; }
  body { font-family: 'Times New Roman', serif; font-size: 12pt; color: #111; margin: 0; line-height: 1.6; }
  h1 { font-size: 20pt; margin: 0 0 16pt; }
  h2 { font-size: 16pt; margin: 12pt 0 8pt; }
  h3 { font-size: 13pt; margin: 10pt 0 6pt; }
  p  { margin: 0 0 8pt; }
  ul, ol { margin: 0 0 8pt; padding-left: 20pt; }
</style>
</head>
<body>
  <p style="font-size:8pt;color:#999;margin:0 0 4pt;font-family:monospace">ARCHIVAL-X — Rédigé le {$date}</p>
  <h1 style="border-bottom:1pt solid #ccc;padding-bottom:6pt">{$title}</h1>
  {$body}
</body>
</html>
HTML;

        // Chiffrer et stocker
        $encrypted = Crypt::encrypt($docHtml, false);
        $filename  = bin2hex(random_bytes(16)) . '.enc';
        $path      = 'archives/' . $filename;
        Storage::disk('local')->put($path, $encrypted);
        $hash      = hash('sha256', $docHtml);

        $document = Document::create([
            'title'             => $request->title,
            'description'       => $request->description,
            'keywords'          => $request->keywords,
            'category_id'       => $request->category_id,
            'file_path'         => $path,
            'file_hash'         => $hash,
            'file_type'         => 'doc',
            'file_size'         => strlen($docHtml),
            'is_crypted'        => true,
            'sensitivity_level' => $request->sensitivity_level ?? 'interne',
            'user_id'           => auth()->id(),
        ]);

        $this->logActivity($request, $document->id, 'création', 'Document rédigé dans l\'application');

        return redirect()->route('documents.index')->with('success', 'Document Word archivé avec succès.');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Récupérer la limite maximale de la configuration
        $maxFileSize = config('uploads.max_file_size', 512000); // 500 MB par défaut
        
        $request->validate([
            'title'       => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'description' => 'nullable|string',
            'keywords'    => 'nullable|string',
            'expires_at'  => 'nullable|date|after:today',
            'document_password' => 'nullable|string|min:4',
            'sensitivity_level' => 'nullable|in:public,interne,confidentiel,secret',
            'file'        => "required|file|mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg|max:{$maxFileSize}",
        ]);

        $file = $request->file('file');

        // Chiffrement et stockage sécurisé
        $stored = \App\Services\EncryptedStorage::put($file);

        $document = Document::create([
            'title'       => $request->title,
            'description' => $request->description,
            'keywords'    => $request->keywords,
            'category_id' => $request->category_id,
            'file_path'   => $stored['path'],
            'file_hash'   => $stored['hash'],
            'file_type'   => $file->getClientOriginalExtension(),
            'file_size'   => $file->getSize(),
            'is_crypted'  => true,
            'document_password' => $request->document_password ? Hash::make($request->document_password) : null,
            'sensitivity_level' => $request->sensitivity_level ?? 'interne',
            'expires_at'  => $request->expires_at,
            'user_id'     => auth()->id(),
        ]);

        $this->logActivity($request, $document->id, 'ajout', 'Document archivé — Niveau: ' . ($request->sensitivity_level ?? 'interne'));

        // Notifications aux admins
        $notifiables = \App\Models\User::whereIn('role', ['super_admin', 'admin', 'administrateur', 'direction'])->get();
        $notifiables = $notifiables->reject(fn($u) => $u->id === auth()->id());
        if ($notifiables->isNotEmpty()) {
            \Illuminate\Support\Facades\Notification::send(
                $notifiables,
                new \App\Notifications\DocumentArchivedNotification($document, auth()->user()->name)
            );
        }

        return redirect()->route('documents.index')->with('success', 'Document archivé avec succès.');
    }

    /**
     * Download a document.
     */
    public function show(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        if (! $request->user()?->canExportDocuments()) {
            abort(403, 'Ce rôle ne peut pas exporter de documents.');
        }

        // Vérification mot de passe si protégé
        if ($document->document_password) {
            $password = $request->query('dp');
            if (!$this->checkDocumentPassword($document, $password)) {
                return response()->json(['error' => 'Mot de passe requis', 'password_required' => true], 403);
            }
        }

        $this->logActivity($request, $document->id, 'telechargement', 'Téléchargement du document');

        $document->increment('download_count');

        $fileName = $document->title . '.' . $document->file_type;
        $mime = self::MIME_MAP[$document->file_type] ?? 'application/octet-stream';

        if ($document->is_crypted) {
            return \App\Services\EncryptedStorage::download($document->file_path, $fileName, $mime);
        }

        $absPath = \Illuminate\Support\Facades\Storage::disk('local')->path($document->file_path);
        return response()->download($absPath, $fileName);
    }

    /**
     * View/Preview the document in browser (instead of downloading).
     */
    public function view(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        // Vérification mot de passe si protégé
        // Deux chemins : query param 'dp' (legacy) OU vérification préalable stockée en session.
        if ($document->document_password) {
            $sessionKey      = 'doc_' . $document->id . '_pw_verified';
            $sessionVerified = $request->session()->get($sessionKey, false);
            $dpParam         = $request->query('dp');

            if (! $sessionVerified && ! $this->checkDocumentPassword($document, $dpParam)) {
                return response()->json(['error' => 'Mot de passe requis', 'password_required' => true], 403);
            }
        }

        $this->logActivity($request, $document->id, 'consultation', 'Consultation en ligne');

        $document->increment('view_count');

        $fileName = $document->title . '.' . $document->file_type;
        $mime = self::MIME_MAP[$document->file_type] ?? 'application/octet-stream';

        if ($document->is_crypted) {
            return \App\Services\EncryptedStorage::view($document->file_path, $fileName, $mime);
        }

        $absPath = \Illuminate\Support\Facades\Storage::disk('local')->path($document->file_path);
        return response()->file($absPath, [
            'Content-Type'        => $mime,
            'Content-Disposition' => 'inline; filename="' . addslashes($fileName) . '"',
            'X-Frame-Options'     => 'SAMEORIGIN',
        ]);
    }

    /**
     * Render a full viewer page for a document (Inertia page).
     */
    public function viewer(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        $document->load(['user', 'category']);

        $this->logActivity($request, $document->id, 'consultation', 'Ouverture du visualiseur');

        $document->increment('view_count');

        $mime = self::MIME_MAP[$document->file_type] ?? 'application/octet-stream';

        // Journal d'accès récent pour ce document (30 dernières entrées)
        $accessLogs = ActivityLog::with('user')
            ->where('document_id', $document->id)
            ->latest()
            ->take(30)
            ->get()
            ->map(function ($log) {
                return [
                    'id'         => $log->id,
                    'action'     => $log->action,
                    'user'       => $log->user ? $log->user->name : 'Inconnu',
                    'ip_address' => $log->ip_address,
                    'details'    => $log->details,
                    'date'       => $log->created_at->translatedFormat('d M Y à H:i'),
                    'ago'        => $log->created_at->diffForHumans(),
                ];
            });

        return Inertia::render('Archives/Viewer', [
            'document' => [
                'id'          => $document->id,
                'title'       => $document->title,
                'description' => $document->description,
                'reference'   => 'ARCH-' . str_pad($document->id, 6, '0', STR_PAD_LEFT),
                'file_type'   => $document->file_type,
                'file_size'   => $document->file_size,
                'mime'        => $mime,
                'is_crypted'  => $document->is_crypted,
                'is_protected' => !empty($document->document_password),
                'sensitivity_level' => $document->sensitivity_level ?? 'interne',
                'keywords'    => $document->keywords,
                'created_at'  => $document->created_at->translatedFormat('d M Y à H:i'),
                'updated_at'  => $document->updated_at->translatedFormat('d M Y à H:i'),
                'expires_at'  => $document->expires_at?->translatedFormat('d M Y'),
                'download_count' => $document->download_count ?? 0,
                'view_count'     => $document->view_count ?? 0,
                'category'    => $document->category?->name ?? 'N/A',
                'author'      => $document->user ? ($document->user->name . ' ' . ($document->user->last_name ?? '')) : 'N/A',
                'department'  => $document->user?->department ?? 'N/A',
                'viewUrl'     => route('documents.view', $document),
                'downloadUrl' => route('documents.show', $document),
            ],
            'accessLogs' => $accessLogs,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        $categories = Category::all();
        return Inertia::render('Archives/Edit', [
            'document'   => $document,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        $request->validate([
            'title'       => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'description' => 'nullable|string',
            'keywords'    => 'nullable|string',
            'expires_at'  => 'nullable|date|after:today',
            'document_password' => 'nullable|string|min:4',
            'sensitivity_level' => 'nullable|in:public,interne,confidentiel,secret',
            'file'        => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg|max:' . config('uploads.max_file_size', 512000),
        ]);

        $data = [
            'title'       => $request->title,
            'description' => $request->description,
            'keywords'    => $request->keywords,
            'category_id' => $request->category_id,
            'expires_at'  => $request->expires_at,
        ];

        if ($request->has('sensitivity_level')) {
            $data['sensitivity_level'] = $request->sensitivity_level;
        }

        // Gestion du mot de passe document
        if ($request->has('document_password')) {
            $data['document_password'] = $request->document_password ? Hash::make($request->document_password) : null;
        }

        if ($request->hasFile('file')) {
            $file   = $request->file('file');
            $stored = \App\Services\EncryptedStorage::put($file);
            $data['file_path'] = $stored['path'];
            $data['file_hash'] = $stored['hash'];
            $data['file_type'] = $file->getClientOriginalExtension();
            $data['file_size'] = $file->getSize();
        }

        $document->update($data);

        $this->logActivity($request, $document->id, 'modification', 'Mise à jour du document');

        return redirect()->route('documents.index')->with('success', 'Document mis à jour.');
    }

    /**
     * Remove the specified resource from storage (soft delete).
     */
    public function destroy(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        $this->logActivity($request, $document->id, 'suppression', 'Déplacement en corbeille (soft delete)');

        // Soft delete uniquement — le document reste récupérable par un admin
        $document->delete();

        return redirect()->route('documents.index')->with('success', 'Document déplacé en corbeille. Un administrateur peut le restaurer depuis la page Sauvegardes.');
    }

    /**
     * Restaurer un document depuis la corbeille (admin uniquement).
     */
    public function restore(Request $request, int $id)
    {
        abort_unless($request->user()?->isAdmin(), 403, 'Accès réservé aux administrateurs.');

        $document = Document::onlyTrashed()->findOrFail($id);
        $document->restore();

        $this->logActivity($request, $document->id, 'restauration', 'Restauration depuis la corbeille');

        return back()->with('success', "Document « {$document->title} » restauré avec succès.");
    }

    /**
     * Suppression définitive d'un document (admin uniquement, irréversible).
     */
    public function forceDeleteDocument(Request $request, int $id)
    {
        abort_unless($request->user()?->isAdmin(), 403, 'Accès réservé aux administrateurs.');

        $request->validate([
            'confirm' => 'required|in:SUPPRIMER',
        ], [
            'confirm.required' => 'Vous devez taper SUPPRIMER pour confirmer.',
            'confirm.in'       => 'La confirmation doit être exactement "SUPPRIMER".',
        ]);

        $document = Document::onlyTrashed()->findOrFail($id);

        $title = $document->title;

        // Supprimer le fichier physique si présent
        if ($document->file_path) {
            try {
                \Illuminate\Support\Facades\Storage::disk('local')->delete($document->file_path);
            } catch (\Throwable) {
                // Fichier déjà absent — on continue
            }
        }

        $this->logActivity($request, $document->id, 'suppression_definitive', "Suppression définitive de « {$title} »");

        $document->forceDelete();

        return back()->with('success', "Document « {$title} » définitivement supprimé.");
    }

    /**
     * Verify file integrity (SHA-256 hash check).
     */
    public function verifyIntegrity(Document $document)
    {
        $request = request();
        if ($request instanceof Request) {
            $this->ensureStrategicAccess($request, $document);
        }

        if (!$document->file_hash || !$document->is_crypted) {
            return back()->with('info', 'Ce document n\'a pas de hash de référence.');
        }

        $isValid = \App\Services\EncryptedStorage::verifyIntegrity($document->file_path, $document->file_hash);

        if (!$isValid) {
            return back()->with('error', '⚠ Intégrité compromise ! Le fichier a été modifié après archivage.');
        }

        return back()->with('success', '✓ Intégrité vérifiée. Le fichier est intact.');
    }

    /**
     * Verify document password (AJAX endpoint).
     */
    public function verifyPassword(Request $request, Document $document)
    {
        $this->ensureStrategicAccess($request, $document);

        $request->validate([
            'password' => 'required|string',
        ]);

        if (!$document->document_password) {
            return response()->json(['valid' => true]);
        }

        $valid = Hash::check($request->password, $document->document_password);

        if ($valid) {
            // Mémoriser la vérification en session pour permettre la prévisualisation inline
            $request->session()->put('doc_' . $document->id . '_pw_verified', true);
            $this->logActivity($request, $document->id, 'consultation', 'Accès autorisé via mot de passe');
        } else {
            $this->logActivity($request, $document->id, 'consultation', 'Tentative d\'accès échouée — mot de passe incorrect');
        }

        return response()->json(['valid' => $valid]);
    }
}
