<?php
require_once __DIR__ . '/bootstrap/app.php';

use Illuminate\Foundation\Application;
use App\Models\User;
use App\Models\Category;
use App\Models\Document;

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== USERS ===\n";
echo "Total: " . User::count() . " users\n";
$user = User::first();
if ($user) {
    echo "First user: " . $user->email . "\n";
    echo "  - Name: " . $user->name . " " . $user->last_name . "\n";
    echo "  - Role: " . $user->role . "\n";
} else {
    echo "No users found\n";
}
echo "\n";

echo "=== CATEGORIES ===\n";
echo "Total: " . Category::count() . " categories\n";
$cat = Category::first();
if ($cat) {
    echo "First category: " . $cat->name . "\n";
    echo "  - Documents: " . $cat->documents()->count() . "\n";
} else {
    echo "No categories found\n";
}
echo "\n";

echo "=== DOCUMENTS ===\n";
echo "Total: " . Document::count() . " documents\n";
$doc = Document::first();
if ($doc) {
    echo "First document: " . $doc->title . "\n";
    echo "  - File type: " . $doc->file_type . "\n";
    echo "  - Size: " . ($doc->file_size ? round($doc->file_size / 1024) . " KB" : "unknown") . "\n";
} else {
    echo "No documents found\n";
}
echo "\n";

echo "✅ Database check complete!\n";
