<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->is('_connection-badge/ping')) {
            return $next($request);
        }

        return parent::handle($request, $next);
    }

    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'permissions' => fn () => $user ? $user->getAllPermissions()->pluck('name')->toArray() : [],
                'roles' => fn () => $user ? $user->getRoleNames()->toArray() : [],
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'currentTeam' => fn () => $user?->currentTeam ? $user->toUserTeam($user->currentTeam) : null,
            'teams' => fn () => $user?->toUserTeams(includeCurrent: true) ?? [],
            'chatUnreadCount' => fn () => $user ? $this->chatUnreadCount($user) : 0,
        ];
    }

    /**
     * Total unread Chatify messages for the user, across conversations.
     *
     * Mirrors Chatify's MessageService::unreadCount: messages from other
     * users after the participant's last_read_at, excluding the saved
     * messages conversation and soft-deleted messages. Polled by the
     * sidebar to badge the Chat link.
     */
    private function chatUnreadCount(User $user): int
    {
        $conversationsTable = config('chatify.tables.conversations', 'ch_conversations');
        $participantsTable = config('chatify.tables.participants', 'ch_conversation_participants');
        $messagesTable = config('chatify.tables.messages', 'ch_messages');

        return DB::table("{$messagesTable} as messages")
            ->join("{$participantsTable} as participants", 'participants.conversation_id', '=', 'messages.conversation_id')
            ->join("{$conversationsTable} as conversations", 'conversations.id', '=', 'messages.conversation_id')
            ->where('participants.user_id', $user->getKey())
            ->where('messages.user_id', '!=', $user->getKey())
            ->where('conversations.type', '!=', 'saved')
            ->whereNull('messages.deleted_at')
            ->where(fn ($query) => $query
                ->whereNull('participants.last_read_at')
                ->orWhereColumn('messages.created_at', '>', 'participants.last_read_at'))
            ->count('messages.id');
    }
}
