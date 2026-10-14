<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckBan
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->estBanni()) {
            return response()->json([
                'message' => 'Votre compte est suspendu jusqu\'au ' . $user->banni_jusqu_au->format('d/m/Y') . '.',
            ], 403);
        }

        return $next($request);
    }
}
