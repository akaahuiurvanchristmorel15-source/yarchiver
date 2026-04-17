<?php

namespace Database\Factories;

use App\Models\Document;
use App\Models\User;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class DocumentFactory extends Factory
{
    protected $model = Document::class;

    public function definition(): array
    {
        // Create a real test file and encrypt it
        $fileContent = 'Test document content: ' . $this->faker->text(100);
        $fileName = $this->faker->word() . '.pdf';

        // Create a temporary file for testing
        $tempPath = tempnam(sys_get_temp_dir(), 'doc');
        file_put_contents($tempPath, $fileContent);

        // Use EncryptedStorage to encrypt the file
        $uploadedFile = new \Illuminate\Http\UploadedFile(
            $tempPath,
            $fileName,
            'application/pdf',
            null,
            true
        );

        $stored = \App\Services\EncryptedStorage::put($uploadedFile);

        return [
            'title' => $this->faker->sentence(3),
            'description' => $this->faker->optional()->sentence(10),
            'keywords' => implode(',', $this->faker->words(3)),
            'category_id' => Category::inRandomOrder()->first()?->id ?? Category::factory(),
            'user_id' => User::inRandomOrder()->first()?->id ?? User::factory(),
            'file_path' => $stored['path'],
            'file_hash' => $stored['hash'],
            'file_type' => 'pdf',
            'file_size' => strlen($fileContent),
            'is_crypted' => true,
            'download_count' => 0,
            'expires_at' => $this->faker->optional()->dateTimeBetween('+1 day', '+1 year'),
        ];
    }
}
