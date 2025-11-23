<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        return $user->notifications()
            ->latest()
            ->limit($request->query('limit', 20))
            ->get()
            ->map(fn ($notification) => [
                'id' => $notification->id,
                'type' => $notification->data['type'] ?? $notification->type,
                'payload' => $notification->data['payload'] ?? [],
                'readAt' => optional($notification->read_at)->toIso8601String(),
                'createdAt' => $notification->created_at?->toIso8601String(),
            ]);
    }

    public function markAsRead(Request $request, string $notification)
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        $record = $user->notifications()->findOrFail($notification);
        $record->markAsRead();

        return response()->json([
            'id' => $record->id,
            'readAt' => $record->read_at?->toIso8601String(),
        ]);
    }
}
