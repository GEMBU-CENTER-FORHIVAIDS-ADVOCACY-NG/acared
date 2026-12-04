<?php

use App\Models\Billing;
use App\Models\Method;
use App\Models\Patient;
use App\Models\User;
use App\Models\WalletHistory;
use Inertia\Testing\AssertableInertia as Assert;

test('the wallet history defaults to today when no date filter is provided', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $method = Method::factory()->create(['team_id' => $team->getKey()]);
    $patient = Patient::factory()->create(['team_id' => $team->getKey()]);

    WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->id,
        'method_id' => $method->id,
        'credit' => 1000,
        'debit' => 0,
        'created_at' => now()->subDays(20),
    ]);

    WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->id,
        'method_id' => $method->id,
        'credit' => 500,
        'debit' => 0,
        'created_at' => now(),
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('histories.data', 1)
            ->where('filters.from', now()->toDateString())
            ->where('filters.to', now()->toDateString())
        );
});

test('the wallet history filters by date range', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $method = Method::factory()->create(['team_id' => $team->getKey()]);
    $patient = Patient::factory()->create(['team_id' => $team->getKey()]);

    $oldDate = now()->subDays(10)->toDateString();
    $recentDate = now()->toDateString();

    WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->id,
        'method_id' => $method->id,
        'credit' => 1000,
        'debit' => 0,
        'created_at' => now()->subDays(10),
    ]);

    WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->id,
        'method_id' => $method->id,
        'credit' => 500,
        'debit' => 0,
        'created_at' => now(),
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history?from='.$oldDate.'&to='.$oldDate)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('histories.data', 1)
            ->where('histories.data.0.credit', 1000)
        );

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history?from='.$recentDate.'&to='.$recentDate)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('histories.data', 1)
            ->where('histories.data.0.credit', 500)
        );
});

test('the wallet history filters return date only strings', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.from', now()->toDateString())
            ->where('filters.to', now()->toDateString())
        );
});

test('a wallet transaction records multiple payment methods on one history', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $cash = Method::factory()->create(['team_id' => $team->getKey(), 'name' => 'Cash']);
    $transfer = Method::factory()->create(['team_id' => $team->getKey(), 'name' => 'Transfer']);
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 0]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history', [
            'patient_id' => $patient->slug,
            'payments' => [
                ['method_id' => $cash->getKey(), 'amount' => 1500],
                ['method_id' => $transfer->getKey(), 'amount' => 2500],
            ],
        ])
        ->assertRedirect();

    $history = WalletHistory::query()
        ->where('patient_id', $patient->slug)
        ->sole();

    expect((float) $history->credit)->toBe(4000.0)
        ->and((float) $history->debit)->toBe(0.0)
        ->and((float) $patient->fresh()->wallet)->toBe(4000.0);

    $billing = Billing::query()
        ->where('billable_type', WalletHistory::class)
        ->where('billable_id', $history->getKey())
        ->sole();

    expect((float) $billing->total)->toBe(4000.0)
        ->and($billing->payments()->count())->toBe(2)
        ->and($billing->payments()->orderBy('id')->pluck('method_id')->all())
        ->toBe([$cash->getKey(), $transfer->getKey()]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history/'.$history->getKey())
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('finance/wallet-history/show')
            ->has('history.payments', 2)
            ->where('history.payments.0.methodName', 'Cash')
            ->where('history.payments.0.credit', 1500)
            ->where('history.payments.1.methodName', 'Transfer')
            ->where('history.payments.1.credit', 2500)
            ->where('history.creditTotal', 4000)
            ->where('history.debitTotal', 0)
        );
});

test('a wallet withdrawal billing records the wallet payment method', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $wallet = Method::factory()->create(['team_id' => $team->getKey(), 'name' => 'Wallet']);
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history', [
            'patient_id' => $patient->slug,
            'payments' => [
                ['method_id' => $wallet->getKey(), 'wallet_debit' => 400],
            ],
        ])
        ->assertRedirect();

    $history = WalletHistory::query()
        ->where('patient_id', $patient->slug)
        ->sole();

    $billing = Billing::query()
        ->where('billable_type', WalletHistory::class)
        ->where('billable_id', $history->getKey())
        ->sole();

    expect((float) $history->debit)->toBe(400.0)
        ->and((float) $patient->fresh()->wallet)->toBe(600.0)
        ->and((float) $billing->total)->toBe(400.0)
        ->and($billing->payments()->count())->toBe(1)
        ->and($billing->payments()->first()?->method_id)->toBe($wallet->getKey())
        ->and((float) $billing->payments()->first()?->wallet)->toBe(400.0);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history/'.$history->getKey())
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('history.payments', 1)
            ->where('history.payments.0.methodName', 'Wallet')
            ->where('history.payments.0.debit', 400)
            ->where('history.creditTotal', 0)
            ->where('history.debitTotal', 400)
        );
});

test('a wallet transaction still accepts the legacy single payment payload', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $cash = Method::factory()->create(['team_id' => $team->getKey(), 'name' => 'Cash']);
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 0]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history', [
            'patient_id' => $patient->slug,
            'method_id' => $cash->getKey(),
            'credit' => 750,
        ])
        ->assertRedirect();

    $history = WalletHistory::query()
        ->where('patient_id', $patient->slug)
        ->firstOrFail();

    expect((float) $history->credit)->toBe(750.0)
        ->and((float) $patient->fresh()->wallet)->toBe(750.0);
});

test('a legacy wallet billing shows its method without linked payments', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $transfer = Method::factory()->create(['team_id' => $team->getKey(), 'name' => 'Transfer']);
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 0]);

    $history = WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'method_id' => $transfer->getKey(),
        'credit' => 500,
    ]);

    $billing = Billing::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'billable_type' => WalletHistory::class,
        'billable_id' => $history->getKey(),
        'total' => 500,
        'status' => 'paid',
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/billings/'.$billing->getKey())
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('finance/billings/show')
            ->where('billing.method', 'Transfer')
            ->has('billing.payments', 0)
        );
});
