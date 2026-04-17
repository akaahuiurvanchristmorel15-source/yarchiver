<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Super Admin Credentials
    |--------------------------------------------------------------------------
    | Ces valeurs sont lues depuis le fichier .env.
    | SUPER_ADMIN_EMAIL     : email de connexion du compte super admin en BDD
    | SUPER_ADMIN_SECRET_KEY: clé secrète (identifiant) pour la page dédiée
    | SUPER_ADMIN_PASSWORD  : mot de passe pour la page dédiée
    |
    | Ces credentials ne peuvent être modifiés que depuis le .env côté serveur.
    | Il ne peut exister qu'un seul super admin.
    */

    'email'      => env('SUPER_ADMIN_EMAIL',      'superadmin@archival-x.local'),
    'secret_key' => env('SUPER_ADMIN_SECRET_KEY', 'ARCHIVAL-SUPER-KEY'),
    'password'   => env('SUPER_ADMIN_PASSWORD',   'ChangeMe2026!'),
];
