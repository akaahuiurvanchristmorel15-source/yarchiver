<?php

namespace App\Http\Controllers;

use App\Models\Role;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    /**
     * Get all roles with their permissions
     */
    public function index()
    {
        return Role::all();
    }

    /**
     * Update permissions for a role
     */
    public function updatePermissions(Request $request, Role $role)
    {
        $request->validate([
            'permissions' => 'required|array',
            'permissions.*' => 'string',
        ]);

        $role->update([
            'permissions' => $request->input('permissions', []),
        ]);

        return back()->with('success', "Permissions du rôle '{$role->display_name}' mises à jour.");
    }
}
