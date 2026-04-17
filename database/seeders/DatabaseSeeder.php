<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Création du compte Super Admin
        $admin = User::withTrashed()->updateOrCreate(
            ['email' => 'admin@yaconsulting.com'],
            [
                'name' => 'Super',
                'last_name' => 'Admin',
                'password' => Hash::make('password123'),
                'role' => 'administrateur',
                'status' => 'actif',
                'deleted_at' => null,
            ]
        );
        $admin->forceFill(['email_verified_at' => now()])->save();

        // Création d'un employé de test
        $employe = User::withTrashed()->updateOrCreate(
            ['email' => 'employe@yaconsulting.com'],
            [
                'name' => 'Jean',
                'last_name' => 'Dupont',
                'password' => Hash::make('password123'),
                'role' => 'employe',
                'status' => 'actif',
                'deleted_at' => null,
            ]
        );
        $employe->forceFill(['email_verified_at' => now()])->save();

        // Création d'un compte direction de test
        $direction = User::withTrashed()->updateOrCreate(
            ['email' => 'direction@yaconsulting.com'],
            [
                'name' => 'Marie',
                'last_name' => 'Directrice',
                'password' => Hash::make('password123'),
                'role' => 'direction',
                'status' => 'actif',
                'deleted_at' => null,
            ]
        );
        $direction->forceFill(['email_verified_at' => now()])->save();

        // 2. Création des catégories par défaut
        $categories = [
            ['name' => 'Administratif', 'description' => 'Documents administratifs de l\'entreprise'],
            ['name' => 'Comptabilité', 'description' => 'Factures, bilans, fiches de paie'],
            ['name' => 'Clients', 'description' => 'Dossiers clients et contrats'],
            ['name' => 'Projets', 'description' => 'Documents techniques liés aux projets'],
            ['name' => 'Ressources humaines', 'description' => 'CV, contrats de travail, congés'],
            ['name' => 'Juridique', 'description' => 'Statuts, litiges, documents légaux'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['name' => $category['name']],
                ['description' => $category['description']]
            );
        }
    }
}
