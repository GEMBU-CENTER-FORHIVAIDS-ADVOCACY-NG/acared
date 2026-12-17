<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to login from the messenger', function () {
    $this->get('/chatify')->assertRedirect('/login');
});

test('authenticated users can load the messenger', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/chatify')
        ->assertOk()
        ->assertSee('id="chatify-app"', false)
        ->assertSee('/vendor/chatify/chatify.js', false);
});

test('a participant can send a message in a direct conversation', function () {
    $sender = User::factory()->create();
    $recipient = User::factory()->create();
    $conversation = $sender->conversationWith($recipient);

    $this->actingAs($sender)
        ->post("/api/chatify/v1/conversations/{$conversation->id}/messages", ['body' => 'Hello there'])
        ->assertCreated()
        ->assertJsonPath('data.attributes.body', 'Hello there');

    $this->assertDatabaseHas('ch_messages', [
        'conversation_id' => $conversation->id,
        'user_id' => $sender->getKey(),
        'body' => 'Hello there',
    ]);
});

test('a non participant cannot view a conversation', function () {
    $sender = User::factory()->create();
    $recipient = User::factory()->create();
    $conversation = $sender->conversationWith($recipient);
    $outsider = User::factory()->create();

    $this->actingAs($outsider)
        ->get("/api/chatify/v1/conversations/{$conversation->id}")
        ->assertNotFound();
});

test('the messenger boot config enables polling without broadcasting', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/chatify')->assertOk();

    preg_match("/data-config='([^']*)'/", $response->getContent(), $matches);
    $config = json_decode($matches[1] ?? '', true, 512, JSON_THROW_ON_ERROR);

    expect($config['polling'])->toBe([
        'enabled' => true,
        'intervalMs' => 4000,
    ]);
    expect($config['broadcast']['driver'])->toBe('null');
});

test('participants can poll who is typing in a conversation', function () {
    $sender = User::factory()->create();
    $recipient = User::factory()->create();
    $conversation = $sender->conversationWith($recipient);

    $this->actingAs($sender)
        ->postJson("/api/chatify/v1/conversations/{$conversation->id}/typing", ['is_typing' => true])
        ->assertOk();

    $this->actingAs($recipient)
        ->getJson("/api/chatify/v1/conversations/{$conversation->id}/typing")
        ->assertOk()
        ->assertJsonPath('data.typing_user_ids', [$sender->getKey()]);

    $this->actingAs($sender)
        ->postJson("/api/chatify/v1/conversations/{$conversation->id}/typing", ['is_typing' => false])
        ->assertOk();

    $this->actingAs($recipient)
        ->getJson("/api/chatify/v1/conversations/{$conversation->id}/typing")
        ->assertOk()
        ->assertJsonPath('data.typing_user_ids', []);
});

function chatifyConversationRow(string $type, int $createdBy): string
{
    $id = (string) Str::uuid();

    DB::table('ch_conversations')->insert([
        'id' => $id,
        'type' => $type,
        'created_by' => $createdBy,
        'created_at' => now()->subDays(3),
        'updated_at' => now()->subDays(3),
    ]);

    return $id;
}

function chatifyParticipantRow(string $conversationId, int $userId, $lastReadAt = null): void
{
    DB::table('ch_conversation_participants')->insert([
        'id' => (string) Str::uuid(),
        'conversation_id' => $conversationId,
        'user_id' => $userId,
        'role' => 'member',
        'last_read_at' => $lastReadAt,
        'created_at' => now()->subDays(3),
        'updated_at' => $lastReadAt,
    ]);
}

function chatifyMessageRow(string $conversationId, int $userId, $createdAt, $deletedAt = null): void
{
    DB::table('ch_messages')->insert([
        'id' => (string) Str::uuid(),
        'conversation_id' => $conversationId,
        'user_id' => $userId,
        'kind' => 'user',
        'body' => 'Message',
        'created_at' => $createdAt,
        'updated_at' => $createdAt,
        'deleted_at' => $deletedAt,
    ]);
}

test('the shared chat unread count only includes unread messages from others', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();
    $third = User::factory()->create();
    $team = $user->currentTeam;

    $direct = chatifyConversationRow('direct', $other->id);
    chatifyParticipantRow($direct, $user->id, now()->subDay());
    chatifyParticipantRow($direct, $other->id);
    chatifyMessageRow($direct, $other->id, now()->subDays(2)); // already read
    chatifyMessageRow($direct, $other->id, now()); // unread
    chatifyMessageRow($direct, $other->id, now()); // unread
    chatifyMessageRow($direct, $user->id, now()); // own message
    chatifyMessageRow($direct, $other->id, now(), now()); // soft-deleted

    $saved = chatifyConversationRow('saved', $user->id);
    chatifyParticipantRow($saved, $user->id);
    chatifyMessageRow($saved, $other->id, now()); // saved-messages conversation is excluded

    $group = chatifyConversationRow('group', $third->id);
    chatifyParticipantRow($group, $user->id);
    chatifyParticipantRow($group, $third->id);
    chatifyMessageRow($group, $third->id, now()); // unread

    $this->actingAs($user)
        ->get('/'.$team->slug.'/laboratories')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('chatUnreadCount', 3),
        );

    // A new incoming message is picked up on the next (poll) request.
    chatifyMessageRow($group, $third->id, now()->addMinute());

    $this->actingAs($user)
        ->get('/'.$team->slug.'/laboratories')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('chatUnreadCount', 4),
        );
});
