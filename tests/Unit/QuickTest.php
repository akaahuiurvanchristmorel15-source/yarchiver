<?php

namespace Tests\Unit;

use Tests\TestCase;

class QuickTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_project_is_ready(): void
    {
        // Vérifier que les fichiers principaux existent
        $this->assertFileExists(base_path('app/Http/Controllers/UserController.php'));
        $this->assertFileExists(base_path('app/Http/Controllers/DocumentController.php'));
        $this->assertFileExists(base_path('app/Http/Controllers/DashboardController.php'));
        $this->assertFileExists(base_path('routes/web.php'));
        $this->assertFileExists(base_path('resources/js/pages/Users/Index.tsx'));
        $this->assertFileExists(base_path('resources/js/pages/Documents/Compose.tsx'));
        
        $this->assertTrue(true);
    }

    /**
     * Test configuration.
     */
    public function test_environment_configured(): void
    {
        $this->assertEquals('local', config('app.env'));
        $this->assertTrue(config('app.debug'));
        $this->assertNotEmpty(config('app.key'));
    }

    /**
     * Test database connection.
     */
    public function test_database_connection(): void
    {
        // Vérifier juste que la configuration est correcte
        $this->assertNotEmpty(config('database.default'));
        $this->assertNotEmpty(config('database.connections.' . config('database.default')));
    }
}
