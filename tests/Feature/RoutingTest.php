<?php

namespace Tests\Feature;

test('home page loads successfully', function () {
    $response = $this->get('/');
    $response->assertStatus(200);
});

test('login page renders properly', function () {
    $response = $this->get('/login');
    $response->assertStatus(200);
});

test('dashboard redirects unauthenticated users', function () {
    $response = $this->get('/dashboard');
    $response->assertStatus(302);
    $response->assertRedirect('/login');
});

test('users page redirects unauthenticated users', function () {
    $response = $this->get('/users');
    $response->assertStatus(302);
    $response->assertRedirect('/login');
});

test('search page redirects unauthenticated users', function () {
    $response = $this->get('/search');
    $response->assertStatus(302);
    $response->assertRedirect('/login');
});

test('documents page redirects unauthenticated users', function () {
    $response = $this->get('/documents');
    $response->assertStatus(302);
    $response->assertRedirect('/login');
});

test('settings page redirects unauthenticated users', function () {
    $response = $this->get('/settings/profile');
    $response->assertStatus(302);
    $response->assertRedirect('/login');
});
