<?php

namespace App\Http\Controllers;

use App\Models\Role;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    public function index()
    {
        return response()->json(Role::all());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom'         => 'required|string|max:50|unique:roles',
            'description' => 'nullable|string',
        ]);

        $role = Role::create($data);
        return response()->json($role, 201);
    }

    public function destroy(Role $role)
    {
        if (in_array($role->nom, ['admin', 'agriculteur', 'client'])) {
            return response()->json(['message' => 'Impossible de supprimer un rôle système'], 403);
        }

        $role->delete();
        return response()->json(['message' => 'Rôle supprimé']);
    }
}
