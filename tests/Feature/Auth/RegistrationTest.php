<?php

use App\Enums\TeamRole;
use App\Models\Team;
use App\Models\TeamInvitation;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Inertia\Testing\AssertableInertia as Assert;

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('auth/register')
        ->where('passwordRules', fn ($rules) => is_string($rules) && str_contains($rules, 'minlength:')),
    );
});

test('registration screen includes team invitation context', function () {
    $owner = User::factory()->create();
    $team = Team::factory()->create(['name' => 'Laravel Team']);
    $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);

    $invitation = TeamInvitation::factory()->create([
        'team_id' => $team->id,
        'email' => 'invited@example.com',
        'invited_by' => $owner->id,
    ]);

    $response = $this->get(route('register', ['invitation' => $invitation->code]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('auth/register')
        ->where('teamInvitation.code', $invitation->code)
        ->where('teamInvitation.teamName', 'Laravel Team'),
    );
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();

    $user = User::where('email', 'test@example.com')->first();
    $response->assertRedirect(route('dashboard'));
});

test('production registration rejects a password shorter than seven characters', function () {
    // Flipping the environment away from "testing" also disables the CSRF
    // bypass tests normally rely on, so the check is skipped explicitly.
    $this->withoutMiddleware(PreventRequestForgery::class);
    app()['env'] = 'production';

    $response = $this->post(route('register.store'), [
        'name' => 'Short Password',
        'email' => 'short-password@example.com',
        'password' => 'short1',
        'password_confirmation' => 'short1',
    ]);

    $response->assertSessionHasErrors('password');
    $this->assertGuest();
    expect(User::where('email', 'short-password@example.com')->exists())->toBeFalse();
});

test('production registration accepts a seven character password', function () {
    $this->withoutMiddleware(PreventRequestForgery::class);
    app()['env'] = 'production';

    $response = $this->post(route('register.store'), [
        'name' => 'Seven Chars',
        'email' => 'seven-chars@example.com',
        'password' => 'abcdefg',
        'password_confirmation' => 'abcdefg',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard'));
});
