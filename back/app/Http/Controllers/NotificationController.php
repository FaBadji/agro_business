<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Notification::where('user_id', $request->user()->id)
                ->latest()
                ->paginate(20)
        );
    }

    public function marquerLue(Request $request, Notification $notification)
    {
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $notification->update(['lu' => true]);
        return response()->json($notification);
    }

    public function envoiMasse(Request $request)
    {
        $data = $request->validate([
            'titre'   => 'required|string|max:200',
            'message' => 'required|string',
            'type'    => 'nullable|string|max:50',
            'role_id' => 'nullable|exists:roles,id',
        ]);

        $query = User::query();
        if ($data['role_id'] ?? null) {
            $query->where('role_id', $data['role_id']);
        }

        $userIds = $query->pluck('id');

        $notifications = $userIds->map(fn ($userId) => [
            'user_id'    => $userId,
            'titre'      => $data['titre'],
            'message'    => $data['message'],
            'lu'         => false,
            'type'       => $data['type'] ?? 'general',
            'created_at' => now(),
            'updated_at' => now(),
        ])->toArray();

        Notification::insert($notifications);

        return response()->json([
            'message' => count($notifications) . ' notifications envoyées',
        ]);
    }
}
