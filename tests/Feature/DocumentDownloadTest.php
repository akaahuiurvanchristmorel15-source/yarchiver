<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Document;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DocumentDownloadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_admin_can_download_document()
    {
        // Create admin user
        $admin = User::factory()->create(['role' => 'administrateur']);

        // Create a test document
        $category = Category::first();
        $document = Document::factory()->create([
            'category_id' => $category->id,
            'user_id' => $admin->id,
            'is_crypted' => true,
        ]);

        // Admin should be able to access the show endpoint
        $response = $this->actingAs($admin)->get(sprintf('/documents/%d', $document->id));

        // Should return 200 and download response
        $response->assertStatus(200);
        $response->assertHeader('Content-Disposition');
    }

    public function test_unauthenticated_user_cannot_download()
    {
        $document = Document::factory()->create(['is_crypted' => true]);

        $response = $this->get(sprintf('/documents/%d', $document->id));

        $response->assertRedirect('/login');
    }

    public function test_download_logs_activity()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);
        $category = Category::first();
        $document = Document::factory()->create([
            'category_id' => $category->id,
            'user_id' => $admin->id,
            'is_crypted' => true,
        ]);

        $this->actingAs($admin)->get(sprintf('/documents/%d', $document->id));

        // Check activity log
        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $admin->id,
            'document_id' => $document->id,
            'action' => 'telechargement',
        ]);
    }

    public function test_download_increments_count()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);
        $category = Category::first();
        $document = Document::factory()->create([
            'category_id' => $category->id,
            'user_id' => $admin->id,
            'is_crypted' => true,
            'download_count' => 0,
        ]);

        $this->actingAs($admin)->get(sprintf('/documents/%d', $document->id));

        $document->refresh();
        $this->assertEquals(1, $document->download_count);
    }

    public function test_document_filename_includes_title()
    {
        $admin = User::factory()->create(['role' => 'administrateur']);
        $category = Category::first();
        $document = Document::factory()->create([
            'category_id' => $category->id,
            'user_id' => $admin->id,
            'title' => 'Important Contract',
            'file_type' => 'pdf',
            'is_crypted' => true,
        ]);

        $response = $this->actingAs($admin)->get(sprintf('/documents/%d', $document->id));

        $response->assertHeader('Content-Disposition', 'attachment; filename="Important Contract.pdf"');
    }
}
