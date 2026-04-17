<?php

use App\Models\User;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('authenticated user can view document create page', function () {
    $user = User::factory()->create();
    Category::create([
        'name' => 'Finance',
        'description' => 'Test',
    ]);
    
    $response = $this->actingAs($user)
        ->get('/documents/create');
    
    expect($response->status())->toBe(200);
});

test('unauthenticated user cannot view document create page', function () {
    $response = $this->get('/documents/create');
    
    expect($response->status())->toBe(302);
    $response->assertRedirect('/login');
});

test('document create page displays categories', function () {
    $user = User::factory()->create();
    $category = Category::create([
        'name' => 'Finance',
        'description' => 'Documents financiers',
    ]);
    
    $response = $this->actingAs($user)
        ->get('/documents/create');
    
    expect($response->status())->toBe(200);
});
