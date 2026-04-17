<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Category;
use Tests\TestCase;

class DebugInertiaJsonTest extends TestCase
{
    public function test_inertia_json_response()
    {
        $user = User::factory()->create();

        // Make request with Inertia header to get JSON
        $response = $this->actingAs($user)
            ->withHeaders([
                'X-Inertia' => 'true',
                'X-Inertia-Version' => '1.0',
            ])
            ->get('/documents/create');

        echo "\n\n═══════════════════════════════════════════════════════════";
        echo "\n📊 INERTIA RESPONSE (JSON)";
        echo "\n═══════════════════════════════════════════════════════════\n";

        $content = $response->getContent();
        echo "Response headers:\n";
        echo "  Content-Type: " . $response->headers->get('Content-Type') . "\n";
        echo "  X-Inertia: " . $response->headers->get('X-Inertia') . "\n";
        echo "  X-Inertia-Component: " . $response->headers->get('X-Inertia-Component') . "\n\n";

        echo "Raw response body (first 1000 chars):\n";
        echo substr($content, 0, 1000) . "\n\n";

        // Try to parse as JSON
        $json = json_decode($content, true);
        if ($json) {
            echo "✅ Valid JSON response\n";
            echo "Top-level keys: " . implode(", ", array_keys($json)) . "\n\n";

            if (isset($json['props'])) {
                echo "Props keys: " . implode(", ", array_keys($json['props'])) . "\n\n";

                if (isset($json['props']['categories'])) {
                    echo "✅ 'categories' exists in props\n";
                    echo "Categories count: " . count($json['props']['categories']) . "\n";
                    echo "Categories structure:\n";
                    echo json_encode($json['props']['categories'], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
                } else {
                    echo "❌ 'categories' NOT in props\n";
                }
            }
        } else {
            echo "❌ Not valid JSON\n";
        }

        echo "\n═══════════════════════════════════════════════════════════\n\n";

        $this->assertTrue(true);
    }
}
