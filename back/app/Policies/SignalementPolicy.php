<?php

namespace App\Policies;

use App\Models\Signalement;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class SignalementPolicy
{
    /**
     * Determine whether the user can view any models.
     */
        public function view(User $user, Signalement $signalement): bool
    {
        return $user->id === $signalement->client_id || $user->role->nom === 'admin';
    }  
}
