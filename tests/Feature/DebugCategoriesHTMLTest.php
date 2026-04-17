<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Category;
use Tests\TestCase;

class DebugCategoriesHTMLTest extends TestCase
{
    public function test_check_html_rendering()
    {
        // Create a user
        $user = User::factory()->create();

        // Make authenticated request
        $response = $this->actingAs($user)->get('/documents/create');

        $content = $response->getContent();
        
        echo "\n\n═══════════════════════════════════════════════════════════";
        echo "\n📊 CHECKING JAVASCRIPT/REACT DATA IN HTML";
        echo "\n═══════════════════════════════════════════════════════════\n";

        // Look for Inertia data in HTML
        if (preg_match('/<div id="app"[^>]*data-page="([^"]*)"/', $content, $matches)) {
            echo "✅ Found Inertia data attribute\n";
            $jsonStr = html_entity_decode($matches[1]);
            
            // Try to locate the categories in the data
            if (stripos($jsonStr, 'categories') !== false) {
                echo "✅ 'categories' found in Inertia data\n";
                
                // Extract just a snippet
                $pos = stripos($jsonStr, 'categories');
                $snippet = substr($jsonStr, max(0, $pos - 50), 200);
                echo "Snippet: ...{$snippet}...\n";
            } else {
                echo "❌ 'categories' NOT found in Inertia data\n";
            }
        }

        // Look for the actual select with categories
        if (preg_match('/<select[^>]*>[\s\S]*?<\/select>/', $content, $matches)) {
            echo "\n✅ Found <select> element:\n";
            echo $matches[0] . "\n";
        } else {
            echo "\n❌ <select> element not found\n";
        }

        echo "\n═══════════════════════════════════════════════════════════\n";

        $this->assertTrue(true);
    }
}
