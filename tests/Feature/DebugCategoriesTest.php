<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Category;
use Tests\TestCase;

class DebugCategoriesTest extends TestCase
{
    public function test_debug_inertia_categories_prop()
    {
        // Create a user
        $user = User::factory()->create();

        // Get existing categories (created by seeder)
        $categories = Category::all();

        echo "\n\n═══════════════════════════════════════════════════════════";
        echo "\n📊 DEBUG: DATABASE CHECK";
        echo "\n═══════════════════════════════════════════════════════════\n";
        echo "Categories in DB: ";
        foreach ($categories as $cat) {
            echo "\n  - ID: {$cat->id}, Name: {$cat->name}";
        }
        echo "\nTotal: " . $categories->count() . "\n\n";

        // Make authenticated request
        $response = $this->actingAs($user)->get('/documents/create');

        echo "═══════════════════════════════════════════════════════════\n";
        echo "📊 DEBUG: HTML RESPONSE CHECK";
        echo "\n═══════════════════════════════════════════════════════════\n\n";

        $htmlContent = $response->getContent();
        
        // Count occurrences of category names in HTML
        foreach ($categories as $cat) {
            $count = substr_count($htmlContent, $cat->name);
            echo "Category '{$cat->name}' appears in HTML: " . ($count > 0 ? "✅ $count times" : "❌ NOT FOUND") . "\n";
        }

        // Check for select element
        if (strpos($htmlContent, '<select') !== false) {
            echo "\n✅ <select> element EXISTS in HTML\n";
            
            // Extract options count
            preg_match_all('/<option/', $htmlContent, $matches);
            echo "Total <option> elements: " . count($matches[0]) . "\n";
            
            // Try to extract option values
            preg_match_all('/<option[^>]*value=["\']([^"\']*)["\'][^>]*>([^<]*)<\/option>/', $htmlContent, $options);
            if (count($options[1]) > 0) {
                echo "\nExtracted options:\n";
                for ($i = 0; $i < count($options[1]); $i++) {
                    echo "  - value: '{$options[1][$i]}', text: '{$options[2][$i]}'\n";
                }
            }
        } else {
            echo "\n❌ <select> element NOT FOUND in HTML\n";
        }

        echo "\n═══════════════════════════════════════════════════════════\n";

        // Test that response is Inertia
        $response->assertInertia();

        $this->assertTrue(true);
    }
}
