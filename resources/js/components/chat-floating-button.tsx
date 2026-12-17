import { usePage, usePoll } from '@inertiajs/react';
import { MessageSquare } from 'lucide-react';

/**
 * Floating button linking to Chatify, badged with the logged-in user's
 * unread Chatify message count (polled via the shared Inertia prop).
 */
export default function ChatFloatingButton() {
    const page = usePage();

    usePoll(5000, {
        only: ['chatUnreadCount'],
    });

    const unreadCount = Number(page.props.chatUnreadCount ?? 0);

    return (
        <a
            href="/chatify"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
                unreadCount > 0
                    ? `Chat, ${unreadCount} unread messages`
                    : 'Chat'
            }
            title={
                unreadCount > 0
                    ? `Chat (${unreadCount} unread)`
                    : 'Chat'
            }
            className="fixed right-6 bottom-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none print:hidden"
        >
            <MessageSquare className="size-6" />
            {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-semibold text-destructive-foreground tabular-nums">
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            ) : null}
        </a>
    );
}
