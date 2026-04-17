<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreateDocumentPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_authenticated_user_sees_categories_on_create_page()
    {
        // Créer et se connecter comme un utilisateur
        $user = User::factory()->create();
        
        $response = $this->actingAs($user)->get('/documents/create');
        
        // Vérifier que la page 200 OK
        $response->assertStatus(200);
        
        // Récupérer le contenu HTML
        $content = $response->getContent();
        
        // Vérifier que les catégories sont ici
        $this->assertStringContainsString('Administratif', $content);
        $this->assertStringContainsString('Comptabilité', $content);
        $this->assertStringContainsString('Clients', $content);
        $this->assertStringContainsString('Projets', $content);
        $this->assertStringContainsString('Ressources humaines', $content);
        $this->assertStringContainsString('Juridique', $content);
        
        echo "\n✅ CATÉGORIES TROUVÉES EN RÉPONSE!\n";
        echo "Les 6 catégories sont bien disponibles sur la page Create.\n";
    }

    public function test_categories_in_inertia_props()
    {
        $user = User::factory()->create();
        
        $response = $this->actingAs($user)
            ->withHeaders(['Accept' => 'application/json'])
            ->get('/documents/create');
        
        $response->assertStatus(200);
        
        // Vérifier que la réponse contient les catégories
        $content = $response->getContent();
        $this->assertStringContainsString('categories', $content, 'Les catégories devraient être dans les props Inertia');
        
        echo "\n✅ PROPS INERTIA VÉRIFIÉES!\n";
    }
}
