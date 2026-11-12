<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    //
    public function register(Request $request)
    {
        $data = $request->validate([
            'nom'       => 'required|string|max:100',
            'prenom'    => 'required|string|max:100',
            'telephone' => 'required|string|unique:users',//le numero telephone doit etre unique
            'adresse'   => 'nullable|string',
            'role'      => 'nullable|in:agriculteur,client',
            'password'  => 'required|string|min:6|confirmed',
        ]);

        //mettre par defaut le role a client
        $roleName = $data['role'] ?? 'client';
        //supprime le role vu que dans user il ya le champ role
        unset($data['role']);
        

        $data['password'] = Hash::make($data['password']);
        $data['role_id'] = Role::where('nom', $roleName)->value('id');

        $user = User::create($data);
       
        return response()->json([
            'user' => $user, 
            ],
             201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'telephone' => 'required|string',
            'password'  => 'required|string',
        ]);

        $user = User::where('telephone', $data['telephone'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Identifiants invalides'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnecté']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function updateMe(Request $request)
    {
        $data = $request->validate([
            'nom'     => 'required|string|max:100',
            'prenom'  => 'required|string|max:100',
            'adresse' => 'nullable|string|max:255',
        ]);

        $request->user()->update($data);

        return response()->json($request->user()->fresh());
    }
}
