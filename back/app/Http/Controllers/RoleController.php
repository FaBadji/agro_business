<?php

namespace App\Http\Controllers;

use App\Models\Role;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    public function index()
    {
        return response()->json(Role::withCount('users')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:50|unique:roles',
            'description' => 'nullable|string',
        ]);

        $role = Role::create($data);

        return response()->json($role, 201);
    }

    public function update(Request $request, Role $role)
    {
        $data = $request->validate([
            'nom' => 'sometimes|string|max:50|unique:roles,nom,'.$role->id,
            'description' => 'nullable|string',
        ]);

        $estRoleSysteme = in_array($role->nom, ['admin', 'agriculteur', 'client']);
        if ($estRoleSysteme && isset($data['nom']) && $data['nom'] !== $role->nom) {
            return response()->json(['message' => 'Impossible de renommer un rôle système'], 403);
        }

        $role->update($data);

        return response()->json($role);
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
