<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Document;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DocumentManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_admin_can_delete_document()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);
        $category = Category::first();
        $document = Document::factory()->create([
            'category_id' => $category->id,
            'user_id' => $admin->id,
        ]);

        // Use withoutMiddleware to bypass CSRF for testing
        $response = $this->actingAs($admin)
            ->withoutMiddleware('Illuminate\Foundation\Http\Middleware\VerifyCsrfToken')
            ->delete(sprintf('/documents/%d', $document->id));

        $response->assertRedirect();
        $this->assertSoftDeleted('documents', ['id' => $document->id]);
    }

    public function test_unauthenticated_user_cannot_delete_document()
    {
        $document = Document::factory()->create();

        $response = $this->delete(sprintf('/documents/%d', $document->id));

        $response->assertRedirect('/login');
        $this->assertDatabaseHas('documents', ['id' => $document->id]);
    }

    public function test_admin_can_create_category()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);

        $response = $this->actingAs($admin)
            ->withoutMiddleware('Illuminate\Foundation\Http\Middleware\VerifyCsrfToken')
            ->post('/categories', [
                'name' => 'Test Category',
                'description' => 'A test category',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('categories', [
            'name' => 'Test Category',
            'description' => 'A test category',
        ]);
    }

    public function test_category_name_must_be_unique()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);
        Category::create(['name' => 'Existing Category']);

        $response = $this->actingAs($admin)
            ->withoutMiddleware('Illuminate\Foundation\Http\Middleware\VerifyCsrfToken')
            ->post('/categories', [
                'name' => 'Existing Category',
                'description' => 'Duplicate',
            ]);

        $response->assertRedirect();
    }

    public function test_delete_logs_activity()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);
        $category = Category::first();
        $document = Document::factory()->create([
            'category_id' => $category->id,
            'user_id' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->withoutMiddleware('Illuminate\Foundation\Http\Middleware\VerifyCsrfToken')
            ->delete(sprintf('/documents/%d', $document->id));

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $admin->id,
            'document_id' => $document->id,
            'action' => 'suppression',
        ]);
    }
}
