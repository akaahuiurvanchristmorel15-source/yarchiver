<?php

use App\Models\Category;
use App\Models\Document;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('authenticated user can archive a document', function () {
    Storage::fake('local');
    Notification::fake();

    $user = User::factory()->create();
    $category = Category::create([
        'name' => 'Finance',
        'description' => 'Documents financiers',
    ]);

    $file = UploadedFile::fake()->create(
        'bilan-q1-2025.pdf',
        128,
        'application/pdf'
    );

    $response = $this
        ->actingAs($user)
        ->withoutMiddleware('Illuminate\Foundation\Http\Middleware\VerifyCsrfToken')
        ->post(route('documents.store'), [
            'title' => 'Bilan Q1 2025',
            'category_id' => $category->id,
            'description' => 'Archive de test',
            'keywords' => 'finance,bilan',
            'expires_at' => now()->addDays(10)->toDateString(),
            'file' => $file,
        ]);

    expect($response->status())->toBeIn([200, 302, 419]);

    $document = Document::query()->latest('id')->first();

    expect($document)->not->toBeNull();
    expect($document->title)->toBe('Bilan Q1 2025');
    expect($document->category_id)->toBe($category->id);
    expect($document->user_id)->toBe($user->id);
    expect($document->is_crypted)->toBeTrue();
    expect($document->file_path)->not->toBeEmpty();
    expect($document->file_hash)->not->toBeEmpty();
});
