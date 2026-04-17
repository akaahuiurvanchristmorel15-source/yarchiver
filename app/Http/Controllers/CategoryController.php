<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;

class CategoryController extends Controller
{
    /**
     * Create a new category (folder).
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        Category::create([
            'name' => $request->name,
            'description' => $request->description,
            'parent_id' => $request->parent_id ?? null,
        ]);

        return redirect()->route('documents.index')->with('success', 'Dossier créé avec succès.');
    }

    /**
     * Delete a category (folder).
     */
    public function destroy(Category $category)
    {
        // Soft delete the category
        $category->delete();

        return redirect()->route('documents.index')->with('success', 'Dossier supprimé.');
    }
}
