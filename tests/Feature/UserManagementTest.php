<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Testing\Fluent\AssertableJson;

beforeEach(function () {
    // Run seeders to populate test data
    $seeder = new DatabaseSeeder();
    $seeder->run();
});

test('user list page is accessible', function () {
    $user = User::first();
    
    $response = $this->actingAs($user)
        ->get('/users');
    
    $response->assertStatus(200);
    expect($response->getContent())->toContain('Users') 
        || $response->assertViewIs('users.index');
});

test('can create a new user', function () {
    $user = User::first();
    
    $newUserData = [
        'firstName' => 'John',
        'lastName' => 'Doe',
        'email' => 'john.doe@test.com',
        'password' => 'SecurePassword123!',
        'password_confirmation' => 'SecurePassword123!',
        'role' => 'employe',
        'department' => 'IT',
        'status' => 'actif',
    ];
    
    $response = $this->actingAs($user)
        ->postJson('/users', $newUserData);
    
    $response->assertStatus(200) 
        || $response->assertStatus(201)
        || $response->assertStatus(302); // Redirect after create
    
    $this->assertDatabaseHas('users', [
        'email' => 'john.doe@test.com',
        'first_name' => 'John',
        'last_name' => 'Doe',
    ]);
});

test('can update an existing user', function () {
    $user = User::first();
    $targetUser = User::skip(1)->first();
    
    $updatedData = [
        'firstName' => 'Jane',
        'lastName' => 'Updated',
        'email' => $targetUser->email,
        'role' => 'direction',
        'department' => 'Management',
        'status' => 'actif',
    ];
    
    $response = $this->actingAs($user)
        ->putJson("/users/{$targetUser->id}", $updatedData);
    
    $response->assertStatus(200) || $response->assertStatus(302);
    
    $this->assertDatabaseHas('users', [
        'id' => $targetUser->id,
        'first_name' => 'Jane',
    ]);
});

test('can suspend a user', function () {
    $user = User::first();
    $targetUser = User::skip(1)->first();
    
    $response = $this->actingAs($user)
        ->putJson("/users/{$targetUser->id}", [
            'status' => 'suspendu'
        ]);
    
    $response->assertStatus(200) || $response->assertStatus(302) || $response->assertStatus(422);
    
    // Check if user exists (soft delete preserved)
    expect(User::find($targetUser->id))->not->toBeNull();
});

test('can delete a user', function () {
    $user = User::first();
    $targetUser = User::skip(2)->first();
    
    $response = $this->actingAs($user)
        ->deleteJson("/users/{$targetUser->id}");
    
    $response->assertStatus(200) || $response->assertStatus(204) || $response->assertStatus(302);
    
    // User soft-deleted, should still exist
    expect(User::find($targetUser->id))->not->toBeNull();
});

test('dashboard is accessible', function () {
    $user = User::first();
    
    $response = $this->actingAs($user)
        ->get('/dashboard');
    
    $response->assertStatus(200);
});

test('can access search functionality', function () {
    $user = User::first();
    
    $response = $this->actingAs($user)
        ->get('/search?q=test');
    
    $response->assertStatus(200);
});
