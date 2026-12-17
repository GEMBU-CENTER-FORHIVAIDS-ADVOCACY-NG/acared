<?php

namespace App\Http\Controllers;

use App\Service\ChatifyTypingService;
use Chatify\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ChatifyTypingPollController extends Controller
{
    public function show(
        Request $request,
        Conversation $conversation,
        ChatifyTypingService $chatifyTypingService,
    ): JsonResponse {
        Gate::authorize('view', $conversation);

        $userIds = $conversation->participants()
            ->where('user_id', '!=', $request->user()->getKey())
            ->pluck('user_id')
            ->map(fn ($userId): int => (int) $userId)
            ->all();

        return response()->json([
            'data' => [
                'typing_user_ids' => $chatifyTypingService->typingUserIds(
                    $conversation->id,
                    $userIds,
                ),
            ],
        ]);
    }
}
