<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        // ── Real Stats ──────────────────────────────────────────────────────────
        $totalUsers    = User::count();
        $activeUsers   = User::where('status', 'actif')->count();
        $pendingUsers  = User::where('status', 'en_attente')->count();
        $suspendedUsers = User::where('status', 'suspendu')->count();

        $userStats = [
            ['val' => (string) $totalUsers,    'label' => 'Total utilisateurs', 'delta' => 'Réel', 'icon' => '⬡',  'up' => true],
            ['val' => (string) $activeUsers,   'label' => 'Utilisateurs actifs', 'delta' => 'Réel', 'icon' => '◉',  'up' => true],
            ['val' => (string) $pendingUsers,  'label' => 'En attente',         'delta' => 'Réel', 'icon' => '◌',  'up' => false],
            ['val' => (string) $suspendedUsers,'label' => 'Suspendus',          'delta' => 'Réel', 'icon' => '▣',  'up' => false],
        ];

        // ── Users list ──────────────────────────────────────────────────────────
        $users = User::withCount('activityLogs as actions_count')
            ->get()
            ->map(function ($user) {
                return [
                    'id'           => (string) $user->id,
                    'firstName'    => $user->name,
                    'lastName'     => $user->last_name ?? '',
                    'email'        => $user->email,
                    'role'         => $this->mapRole($user->role ?? 'lecteur'),
                    'department'   => $user->department ?? 'N/A',
                    'status'       => $user->status ?? 'actif',
                    'lastLogin'    => $user->last_login_at
                                        ? Carbon::parse($user->last_login_at)->diffForHumans()
                                        : 'Jamais',
                    'createdAt'    => $user->created_at->translatedFormat('d M Y'),
                    'permissions'  => $this->getPermissions($user->role ?? 'lecteur'),
                    'actionsCount' => $user->actions_count ?? 0,
                    'twoFA'        => !is_null($user->two_factor_confirmed_at),
                ];
            });

        // ── Roles with permissions ──────────────────────────────────────────────
        $roles = Role::all()->map(function ($role) {
            return [
                'name' => $role->name,
                'display_name' => $role->display_name,
                'description' => $role->description,
                'permissions' => $role->permissions,
            ];
        });

        // ── Activity Logs ───────────────────────────────────────────────────────
        $activityLogs = ActivityLog::with(['user', 'document'])
            ->latest()
            ->take(50)
            ->get()
            ->map(function ($log) {
                return [
                    'userId'   => (string) ($log->user_id ?? ''),
                    'action'   => ucfirst($log->action),
                    'document' => $log->document ? $log->document->title : '—',
                    'date'     => $log->created_at->format('d M Y H:i'),
                    'ip'       => '—',
                ];
            });

        return Inertia::render('Users/Index', [
            'userStats'    => $userStats,
            'users'        => $users,
            'activityLogs' => $activityLogs,
            'roles'        => $roles,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'firstName' => 'sometimes|string|max:255',
            'lastName' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $user->id,
            'status' => 'sometimes|in:actif,inactif,suspendu,en_attente',
            'role'   => 'sometimes|string',
            'department' => 'sometimes|string|nullable',
        ]);

        $user->update([
            'name' => $request->input('firstName', $user->name),
            'last_name' => $request->input('lastName', $user->last_name),
            'email' => $request->input('email', $user->email),
            'status' => $request->input('status', $user->status),
            'role' => $request->input('role', $user->role),
            'department' => $request->input('department', $user->department),
        ]);

        return back()->with('success', 'Utilisateur mis à jour.');
    }

    public function store(Request $request)
    {
        $request->validate([
            'firstName' => 'required|string|max:255',
            'lastName' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|string|in:direction,administrateur,gestionnaire,employe,auditeur',
            'department' => 'sometimes|string|nullable',
            'status' => 'sometimes|in:actif,inactif,suspendu,en_attente',
        ]);

        User::create([
            'name' => $request->input('firstName'),
            'last_name' => $request->input('lastName'),
            'email' => $request->input('email'),
            'password' => $request->input('password'), // Le cast 'hashed' du modèle gère le hachage
            'role' => $request->input('role'),
            'department' => $request->input('department'),
            'status' => $request->input('status', 'en_attente'),
        ]);

        return back()->with('success', 'Utilisateur créé avec succès.');
    }

    public function destroy(User $user)
    {
        $user->delete();
        return back()->with('success', 'Utilisateur supprimé.');
    }

    /**
     * Active ou désactive le compte d'un utilisateur (super admin only).
     */
    public function toggleStatus(Request $request, User $user)
    {
        // Seul le super admin peut utiliser cette action
        if (!$request->user()?->isSuperAdmin()) {
            abort(403, 'Action réservée au super administrateur.');
        }

        // Le super admin ne peut pas se désactiver lui-même
        if ($user->isSuperAdmin()) {
            return back()->withErrors(['status' => 'Impossible de modifier le statut du super administrateur.']);
        }

        $newStatus = ($user->status === 'actif') ? 'inactif' : 'actif';
        $user->forceFill(['status' => $newStatus])->save();

        $msg = $newStatus === 'actif'
            ? "Le compte de {$user->name} {$user->last_name} a été activé."
            : "Le compte de {$user->name} {$user->last_name} a été désactivé.";

        return back()->with('success', $msg);
    }

    /**
     * Met à jour le statut d'un utilisateur (super admin only) — version explicite.
     */
    public function setStatus(Request $request, User $user)
    {
        if (!$request->user()?->isSuperAdmin()) {
            abort(403);
        }

        if ($user->isSuperAdmin()) {
            return back()->withErrors(['status' => 'Impossible de modifier le statut du super administrateur.']);
        }

        $request->validate([
            'status' => 'required|in:actif,inactif,en_attente,suspendu',
        ]);

        $user->forceFill(['status' => $request->status])->save();

        return back()->with('success', 'Statut mis à jour.');
    }


    // ── Helpers ─────────────────────────────────────────────────────────────────

    private function mapRole(string $role): string
    {
        $map = [
            'administrateur' => 'admin',
            'direction'      => 'super_admin',
            'gestionnaire'   => 'gestionnaire',
            'employé'        => 'lecteur',
            'employe'        => 'lecteur',
            'auditeur'       => 'auditeur',
        ];
        return $map[strtolower($role)] ?? 'lecteur';
    }

    private function getPermissions(string $role): array
    {
        $roleRecord = Role::where('name', strtolower($role))->first();
        
        if ($roleRecord) {
            return $roleRecord->permissions ?? [];
        }

        // Fallback to default if role not found
        $defaults = [
            'direction'      => ['lecture', 'écriture', 'export', 'audit', 'administration', 'paramètres_système', 'consultation_globale', 'recherche_avancee', 'export_documents', 'archives_strategiques'],
            'administrateur' => ['lecture', 'écriture', 'export', 'audit', 'administration'],
            'gestionnaire'   => ['lecture', 'écriture', 'export'],
            'employe'        => ['lecture'],
            'auditeur'       => ['lecture', 'audit'],
        ];
        return $defaults[strtolower($role)] ?? ['lecture'];
    }

    /**
     * Export du journal d'activité en CSV (Excel) ou HTML-Word.
     */
    public function exportLogs(Request $request)
    {
        // Admins uniquement
        abort_unless($request->user()?->isAdmin(), 403);

        $format = $request->get('format', 'csv'); // 'csv' ou 'word'

        $logs = ActivityLog::with(['user', 'document'])
            ->latest()
            ->get();

        $rows = $logs->map(fn($log) => [
            'Date'         => $log->created_at->format('d/m/Y H:i'),
            'Utilisateur'  => $log->user ? trim($log->user->name . ' ' . $log->user->last_name) : '—',
            'Email'        => $log->user?->email ?? '—',
            'Action'       => ucfirst($log->action),
            'Document'     => $log->document?->title ?? '—',
            'Adresse IP'   => '—',
        ]);

        if ($format === 'word') {
            return $this->exportAsWord($rows->toArray());
        }

        return $this->exportAsCsv($rows->toArray());
    }

    private function exportAsCsv(array $rows): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $filename = 'journal-activite-' . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM pour Excel
            fwrite($handle, "\xEF\xBB\xBF");

            if (!empty($rows)) {
                fputcsv($handle, array_keys($rows[0]), ';');
                foreach ($rows as $row) {
                    fputcsv($handle, array_values($row), ';');
                }
            }

            fclose($handle);
        }, $filename, [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    private function exportAsWord(array $rows): \Illuminate\Http\Response
    {
        $filename = 'journal-activite-' . now()->format('Y-m-d') . '.doc';
        $date     = now()->translatedFormat('d F Y');

        $headers = !empty($rows) ? array_keys($rows[0]) : [];

        $thHtml = implode('', array_map(
            fn($h) => "<th style=\"background:#1e1e1e;color:#C8A97E;padding:5px 8px;text-align:left;font-size:9px;letter-spacing:1px;border:1px solid #2a2a2a;white-space:nowrap\">" . htmlspecialchars($h) . "</th>",
            $headers
        ));

        $tbodyHtml = implode('', array_map(function ($row, $i) {
            $bg = $i % 2 === 0 ? '#111111' : '#0a0a0a';
            $tds = implode('', array_map(
                fn($v) => "<td style=\"padding:4px 8px;font-size:9px;color:#999;border:1px solid #1e1e1e;white-space:nowrap\">" . htmlspecialchars((string) $v) . "</td>",
                array_values($row)
            ));
            return "<tr style=\"background:{$bg}\">{$tds}</tr>";
        }, $rows, array_keys($rows)));

        $html = <<<HTML
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8">
<title>Journal d'activité — ARCHIVAL-X</title>
<!--[if gte mso 9]>
<xml>
  <w:WordDocument>
    <w:View>Print</w:View>
    <w:Zoom>100</w:Zoom>
    <w:DoNotOptimizeForBrowser/>
  </w:WordDocument>
</xml>
<![endif]-->
<style>
  @page {
    size: A4 landscape;
    margin: 1.5cm 1.5cm 1.5cm 1.5cm;
    mso-page-orientation: landscape;
  }
  body {
    font-family: 'Courier New', monospace;
    font-size: 9pt;
    background: #0e0e0e;
    color: #f5f5f0;
    margin: 0;
    padding: 0;
  }
  table { border-collapse: collapse; width: 100%; table-layout: fixed; }
  th, td { overflow: hidden; text-overflow: ellipsis; }
</style>
</head>
<body>
  <p style="font-size:16pt;color:#C8A97E;letter-spacing:3px;margin:0 0 2px 0;font-weight:bold">ARCHIVAL-X</p>
  <p style="font-size:8pt;color:#666;letter-spacing:1px;margin:0 0 12px 0">JOURNAL D'ACTIVITÉ — Exporté le {$date}</p>
  <table>
    <thead><tr>{$thHtml}</tr></thead>
    <tbody>{$tbodyHtml}</tbody>
  </table>
  <p style="font-size:7pt;color:#555;margin-top:16px;letter-spacing:1px">Document généré automatiquement — usage interne exclusivement</p>
</body>
</html>
HTML;

        return response($html, 200, [
            'Content-Type'        => 'application/msword; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }
}
