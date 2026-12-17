<?php

namespace App\Service;

use Illuminate\Support\Facades\Cache;

class ChatifyTypingService
{
    private const TTL_SECONDS = 8;

    public function setTyping(string $conversationId, int $userId, bool $isTyping): void
    {
        $key = $this->key($conversationId, $userId);

        if (! $isTyping) {
            Cache::forget($key);

            return;
        }

        Cache::put($key, now()->timestamp, self::TTL_SECONDS);
    }

    /**
     * @param  list<int>  $userIds
     * @return list<int>
     */
    public function typingUserIds(string $conversationId, array $userIds): array
    {
        return array_values(array_filter(
            $userIds,
            fn (int $userId): bool => Cache::has($this->key($conversationId, $userId)),
        ));
    }

    private function key(string $conversationId, int $userId): string
    {
        return "chatify:typing:{$conversationId}:{$userId}";
    }
}
