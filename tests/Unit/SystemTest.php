<?php

// Verify essential system components
test('env file exists', function () {
    $path = __DIR__ . '/../..';
    expect(file_exists($path . '/.env'))->toBeTrue();
});

test('public build directory exists', function () {
    $path = __DIR__ . '/../..';
    expect(is_dir($path . '/public/build'))->toBeTrue();
    expect(file_exists($path . '/public/build/manifest.json'))->toBeTrue();
});

test('migrations directory exists', function () {
    $path = __DIR__ . '/../..';
    expect(is_dir($path . '/database/migrations'))->toBeTrue();
});

// Verify controllers
test('essential controllers exist', function () {
    expect(class_exists('App\Http\Controllers\UserController'))->toBeTrue();
    expect(class_exists('App\Http\Controllers\DocumentController'))->toBeTrue();
    expect(class_exists('App\Http\Controllers\DashboardController'))->toBeTrue();
    expect(class_exists('App\Http\Controllers\SearchController'))->toBeTrue();
});

// Verify models
test('essential models exist', function () {
    expect(class_exists('App\Models\User'))->toBeTrue();
    expect(class_exists('App\Models\Document'))->toBeTrue();
    expect(class_exists('App\Models\Category'))->toBeTrue();
    expect(class_exists('App\Models\ActivityLog'))->toBeTrue();
});

// Verify frontend pages
test('essential pages exist', function () {
    $path = __DIR__ . '/../..';
    $pages = [
        '/resources/js/pages/Users/Index.tsx',
        '/resources/js/pages/Documents/Compose.tsx',
        '/resources/js/pages/Archives/Index.tsx',
        '/resources/js/pages/dashboard.tsx',
        '/resources/js/pages/auth/login.tsx',
        '/resources/js/pages/auth/register.tsx',
    ];

    foreach ($pages as $page) {
        expect(file_exists($path . $page))
            ->toBeTrue("Page {$page} should exist");
    }
});

// Verify routes file
test('routes are properly configured', function () {
    $path = __DIR__ . '/../..';
    expect(file_exists($path . '/routes/web.php'))->toBeTrue();
    
    $content = file_get_contents($path . '/routes/web.php');
    expect($content)->toContain('dashboard');
    expect($content)->toContain('documents');
    expect($content)->toContain('users');
});

// Verify HTML build
test('html compiled successfully', function () {
    $path = __DIR__ . '/../..';
    expect(file_exists($path . '/public/index.php'))->toBeTrue();
    expect(is_dir($path . '/public/build'))->toBeTrue();
    expect(file_exists($path . '/public/build/manifest.json'))->toBeTrue();
});
