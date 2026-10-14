<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('nom', 'admin')->first();

        User::create([
            'nom'       => 'Admin',
            'prenom'    => 'Super',
            'telephone' => '700000000',
            'role_id'   => $adminRole->id,
            'password'  => Hash::make('admin123'),
        ]);
    }
}
