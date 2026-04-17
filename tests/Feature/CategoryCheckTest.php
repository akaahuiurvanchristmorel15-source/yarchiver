<?php

namespace Tests\Feature;

use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryCheckTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_categories_are_seeded()
    {
        $count = Category::count();
        $this->assertGreaterThan(0, $count, 'Les catégories devraient être créées par le seeder');
        
        $categories = Category::all();
        echo "\n=== Catégories seeded ===\n";
        foreach ($categories as $cat) {
            echo "- ID: {$cat->id}, Name: {$cat->name}\n";
        }
    }

    public function test_create_page_has_categories()
    {
        // Créer un utilisateur et s'authentifier
        $user = \App\Models\User::factory()->create();
        
        $response = $this->actingAs($user)->get('/documents/create');
        
        $response->assertStatus(200);
        
        // Vérifier que les données des catégories sont passées à la page
        // Pour Inertia, les props seront dans le HTML en tant que JSON
        $this->assertStringContainsString('categor', $response->getContent(), 'Les catégories devraient être dans la réponse');
    }
}
