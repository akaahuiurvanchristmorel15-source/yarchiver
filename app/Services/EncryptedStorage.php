<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * EncryptedStorage
 *
 * Service responsable du chiffrement/déchiffrement des fichiers physiques.
 *
 * — Chiffrement  : AES-256-CBC via la APP_KEY de Laravel (Crypt::encrypt).
 * — Stockage     : disque 'local' (storage/app) — jamais accessible publiquement.
 * — Déchiffrement: à la volée, streamé directement en réponse HTTP.
 *
 * Toutes les opérations sont loggées implicitement via DocumentController.
 */
class EncryptedStorage
{
    // Répertoire de stockage dans storage/app/
    private const DISK = 'local';
    private const DIR  = 'archives';

    /**
     * Chiffre le contenu d'un fichier uploadé et l'enregistre sur disque.
     *
     * @param  UploadedFile $file         Le fichier reçu du formulaire
     * @param  string|null  $subDir       Sous-dossier optionnel (ex: "2025/juridique")
     * @return array{path: string, hash: string}
     *         - path : chemin de stockage relatif (à sauvegarder en DB)
     *         - hash : SHA-256 du contenu original (pour vérifier l'intégrité)
     */
    public static function put(UploadedFile $file, ?string $subDir = null): array
    {
        // 1. Lire le contenu binaire original
        $content = file_get_contents($file->getRealPath());

        // 2. Calculer le hash SHA-256 AVANT chiffrement (pour vérification d'intégrité ultérieure)
        $hash = hash('sha256', $content);

        // 3. Chiffrer avec AES-256-CBC (clé = APP_KEY)
        $encrypted = Crypt::encrypt($content, false); // false = pas d'encodage en JSON, juste la chaîne

        // 4. Construire le chemin de destination
        $dir      = self::DIR . ($subDir ? "/{$subDir}" : '');
        $filename = bin2hex(random_bytes(16)) . '.enc'; // Nom opaque, extension .enc
        $path     = "{$dir}/{$filename}";

        // 5. Écrire sur disque (jamais servi directement par le web)
        Storage::disk(self::DISK)->put($path, $encrypted);

        return [
            'path' => $path,
            'hash' => $hash,
        ];
    }

    /**
     * Déchiffre un fichier stocké et le streame pour affichage (preview) dans le navigateur.
     *
     * @param  string $storagePath   Chemin relatif dans storage/app/ (tel que sauvegardé en DB)
     * @param  string $fileName      Nom du fichier pour l'affichage
     * @param  string $mimeType      Type MIME (ex: 'application/pdf')
     * @return StreamedResponse
     * @throws \RuntimeException si le fichier n'existe pas ou si le déchiffrement échoue
     */
    public static function view(string $storagePath, string $fileName, string $mimeType = 'application/octet-stream'): StreamedResponse
    {
        // 1. Vérifier l'existence physique
        if (!Storage::disk(self::DISK)->exists($storagePath)) {
            abort(404, 'Le fichier physique est introuvable sur le serveur.');
        }

        // 2. Lire le contenu chiffré
        $encrypted = Storage::disk(self::DISK)->get($storagePath);

        // 3. Déchiffrer (lancera une DecryptException si altéré ou clé incorrecte)
        try {
            $content = Crypt::decrypt($encrypted, false);
        } catch (\Illuminate\Contracts\Encryption\DecryptException $e) {
            abort(500, 'Impossible de déchiffrer le fichier. Intégrité compromise.');
        }

        // 4. Streamer la réponse avec headers pour affichage dans le navigateur (au lieu de téléchargement)
        return response()->streamDownload(
            function () use ($content) {
                echo $content;
            },
            $fileName,
            [
                'Content-Type'           => $mimeType,
                'Content-Length'         => strlen($content),
                'Content-Disposition'    => 'inline; filename="' . addslashes($fileName) . '"', // inline = affichage au lieu de download
                'Cache-Control'          => 'no-store, no-cache, must-revalidate',
                'Pragma'                 => 'no-cache',
                'X-Content-Type-Options' => 'nosniff',
                'X-Frame-Options'        => 'SAMEORIGIN', // Autorise l'affichage dans <object>/<embed> same-origin
            ]
        );
    }

    /**
     * Déchiffre un fichier stocké et le streame comme téléchargement HTTP.
     *
     * @param  string $storagePath   Chemin relatif dans storage/app/ (tel que sauvegardé en DB)
     * @param  string $downloadName  Nom du fichier tel qu'il apparaîtra pour l'utilisateur
     * @param  string $mimeType      Type MIME (ex: 'application/pdf')
     * @return StreamedResponse
     * @throws \RuntimeException si le fichier n'existe pas ou si le déchiffrement échoue
     */
    public static function download(string $storagePath, string $downloadName, string $mimeType = 'application/octet-stream'): StreamedResponse
    {
        // 1. Vérifier l'existence physique
        if (!Storage::disk(self::DISK)->exists($storagePath)) {
            abort(404, 'Le fichier physique est introuvable sur le serveur.');
        }

        // 2. Lire le contenu chiffré
        $encrypted = Storage::disk(self::DISK)->get($storagePath);

        // 3. Déchiffrer (lancera une DecryptException si altéré ou clé incorrecte)
        try {
            $content = Crypt::decrypt($encrypted, false);
        } catch (\Illuminate\Contracts\Encryption\DecryptException $e) {
            abort(500, 'Impossible de déchiffrer le fichier. Intégrité compromise.');
        }

        // 4. Streamer la réponse sans écrire sur disque intermédiaire
        return response()->streamDownload(
            function () use ($content) {
                echo $content;
            },
            $downloadName,
            [
                'Content-Type'        => $mimeType,
                'Content-Length'      => strlen($content),
                'Content-Disposition' => 'attachment; filename="' . addslashes($downloadName) . '"',
                'Cache-Control'       => 'no-store, no-cache, must-revalidate',
                'Pragma'              => 'no-cache',
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }

    /**
     * Vérifie l'intégrité d'un fichier chiffré en recalculant son hash.
     *
     * @param  string $storagePath  Chemin dans storage/app/
     * @param  string $expectedHash Hash SHA-256 espéré (stocké en DB)
     * @return bool
     */
    public static function verifyIntegrity(string $storagePath, string $expectedHash): bool
    {
        if (!Storage::disk(self::DISK)->exists($storagePath)) {
            return false;
        }

        try {
            $encrypted = Storage::disk(self::DISK)->get($storagePath);
            $content   = Crypt::decrypt($encrypted, false);
            return hash('sha256', $content) === $expectedHash;
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * Supprime un fichier chiffré du disque.
     *
     * @param  string $storagePath
     * @return bool
     */
    public static function delete(string $storagePath): bool
    {
        return Storage::disk(self::DISK)->delete($storagePath);
    }
}
