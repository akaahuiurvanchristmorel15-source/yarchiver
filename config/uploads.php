<?php

/*
|--------------------------------------------------------------------------
| Upload Configuration
|--------------------------------------------------------------------------
|
| Configuration centralisée pour les limites et paramètres d'upload.
| Permet de supporter les fichiers volumineux.
|
*/

return [

    /*
    |--------------------------------------------------------------------------
    | Maximum File Size (en kilobytes)
    |--------------------------------------------------------------------------
    |
    | Limite maximale de taille de fichier lors de l'upload.
    | Par défaut: 512 MB (512000 KB)
    | Pour augmenter: augmenter la valeur ou utiliser une variable d'environnement
    |
    */
    'max_file_size' => (int) env('UPLOAD_MAX_FILESIZE_KB', 512000),

    /*
    |--------------------------------------------------------------------------
    | Supported MIME Types & Extensions
    |--------------------------------------------------------------------------
    |
    | Liste des types MIME et extensions autorisées.
    |
    */
    'allowed_extensions' => [
        'pdf', 'doc', 'docx', 'xls', 'xlsx',
        'png', 'jpg', 'jpeg'
    ],

    'allowed_mimes' => [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/png',
        'image/jpeg',
    ],

    /*
    |--------------------------------------------------------------------------
    | Timeout for Upload (en secondes)
    |--------------------------------------------------------------------------
    |
    | Durée maximale autorisée pour télécharger un fichier.
    | Important pour les gros fichiers.
    |
    */
    'execution_timeout' => (int) env('UPLOAD_EXECUTION_TIMEOUT', 300),

    /*
    |--------------------------------------------------------------------------
    | Storage Disk
    |--------------------------------------------------------------------------
    |
    | Disque de stockage à utiliser pour les uploads chiffrés.
    |
    */
    'disk' => env('UPLOAD_DISK', 'local'),

    /*
    |--------------------------------------------------------------------------
    | Enable Chunked Uploads
    |--------------------------------------------------------------------------
    |
    | Permet les uploads par chunks pour les très gros fichiers.
    | Utile pour les fichiers > 500 MB.
    |
    */
    'chunk_uploads_enabled' => (bool) env('UPLOAD_CHUNKED_ENABLED', false),

    'chunk_size_bytes' => (int) env('UPLOAD_CHUNK_SIZE_BYTES', 10485760), // 10 MB par défaut

];
