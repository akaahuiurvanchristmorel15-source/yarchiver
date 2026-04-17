<?php

// Test that pages are accessible or redirect to login
test('dashboard redirects to login when not authenticated', function () {
    $response = $this->get('/dashboard');
    
    expect($response->status())->toBeIn([302, 401]);
});

test('users page redirects to login when not authenticated', function () {
    $response = $this->get('/users');
    
    expect($response->status())->toBeIn([302, 401]);
});

test('search page redirects to login when not authenticated', function () {
    $response = $this->get('/search?q=test');
    
    expect($response->status())->toBeIn([302, 401]);
});

test('login page is accessible', function () {
    $response = $this->get('/login');
    
    expect($response->status())->toBe(200);
});

test('welcome page is accessible', function () {
    $response = $this->get('/');
    
    expect($response->status())->toBeLessThan(500);
});

test('settings page redirects when not authenticated', function () {
    $response = $this->get('/settings/profile');
    
    expect($response->status())->toBeIn([302, 401]);
});

test('documents page redirects when not authenticated', function () {
    $response = $this->get('/documents');
    
    expect($response->status())->toBeIn([302, 401]);
});

test('documents create page redirects when not authenticated', function () {
    $response = $this->get('/documents/create');
    
    expect($response->status())->toBeIn([302, 401]);
});


