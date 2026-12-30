<?php

use App\Models\Billing;
use App\Models\Line;
use App\Models\Method;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\PriceList;
use App\Models\User;
use App\Models\WalletHistory;
use App\Support\PermissionRegistrar;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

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

function walletAdminUser(): User
{
    $user = User::factory()->create();
    $role = Role::firstOrCreate(['name' => 'Administrator']);
    $role->givePermissionTo([
        Permission::firstOrCreate(['name' => 'view finance']),
        Permission::firstOrCreate(['name' => 'adjust wallet']),
    ]);
    $user->assignRole($role);

    return $user;
}

test('an administrator can set the exact wallet balance', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('canSetWalletBalance', true),
        );

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance', [
            'patient_id' => $patient->slug,
            'wallet' => 2500,
        ])
        ->assertRedirect('/'.$team->slug.'/finance/wallet-history');

    $history = WalletHistory::query()
        ->where('patient_id', $patient->slug)
        ->sole();

    expect((float) $patient->fresh()->wallet)->toBe(2500.0)
        ->and((float) $history->credit)->toBe(1500.0)
        ->and((float) $history->debit)->toBe(0.0)
        ->and($history->method->name)->toBe('Adjustment');
});

test('an administrator can set a negative exact wallet balance', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance', [
            'patient_id' => $patient->slug,
            'wallet' => -500,
        ])
        ->assertRedirect('/'.$team->slug.'/finance/wallet-history');

    $history = WalletHistory::query()
        ->where('patient_id', $patient->slug)
        ->sole();

    expect((float) $patient->fresh()->wallet)->toBe(-500.0)
        ->and((float) $history->credit)->toBe(0.0)
        ->and((float) $history->debit)->toBe(1500.0)
        ->and($history->method->name)->toBe('Adjustment');
});

test('setting the wallet balance to its current value records no adjustment', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance', [
            'patient_id' => $patient->slug,
            'wallet' => 1000,
        ])
        ->assertRedirect();

    expect((float) $patient->fresh()->wallet)->toBe(1000.0)
        ->and(WalletHistory::query()->where('patient_id', $patient->slug)->count())->toBe(0);
});

test('users without the adjust wallet permission cannot set the exact wallet balance', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('canSetWalletBalance', false),
        );

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance', [
            'patient_id' => $patient->slug,
            'wallet' => 2500,
        ])
        ->assertForbidden();

    expect((float) $patient->fresh()->wallet)->toBe(1000.0)
        ->and(WalletHistory::query()->where('patient_id', $patient->slug)->count())->toBe(0);
});

test('a non-administrator role granted the adjust wallet permission can set the exact wallet balance', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $adjustWallet = Permission::query()->where('name', 'adjust wallet')->sole();
    $cashierRole = Role::firstOrCreate(['name' => 'Cashier']);
    $cashierRole->givePermissionTo([
        Permission::firstOrCreate(['name' => 'view finance']),
        $adjustWallet,
    ]);
    $user->assignRole($cashierRole);

    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('canSetWalletBalance', true),
        );

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance/bulk', [
            'wallets' => [
                ['patient_id' => $patient->slug, 'wallet' => 2500],
            ],
        ])
        ->assertRedirect('/'.$team->slug.'/finance/wallet-history');

    expect((float) $patient->fresh()->wallet)->toBe(2500.0)
        ->and((float) WalletHistory::query()->where('patient_id', $patient->slug)->sole()->credit)->toBe(1500.0);
});

test('an administrator can set exact balances for multiple wallets at once', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;
    $first = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);
    $second = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 500]);
    $unchanged = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 300]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance/bulk', [
            'wallets' => [
                ['patient_id' => $first->slug, 'wallet' => 2500],
                ['patient_id' => $second->slug, 'wallet' => -200],
                ['patient_id' => $unchanged->slug, 'wallet' => 300],
            ],
        ])
        ->assertRedirect('/'.$team->slug.'/finance/wallet-history');

    $firstHistory = WalletHistory::query()->where('patient_id', $first->slug)->sole();
    $secondHistory = WalletHistory::query()->where('patient_id', $second->slug)->sole();

    expect((float) $first->fresh()->wallet)->toBe(2500.0)
        ->and((float) $firstHistory->credit)->toBe(1500.0)
        ->and((float) $firstHistory->debit)->toBe(0.0)
        ->and($firstHistory->method->name)->toBe('Adjustment')
        ->and((float) $second->fresh()->wallet)->toBe(-200.0)
        ->and((float) $secondHistory->credit)->toBe(0.0)
        ->and((float) $secondHistory->debit)->toBe(700.0)
        ->and((float) $unchanged->fresh()->wallet)->toBe(300.0)
        ->and(WalletHistory::query()->where('patient_id', $unchanged->slug)->count())->toBe(0);
});

test('bulk setting balances that are already correct records nothing', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance/bulk', [
            'wallets' => [
                ['patient_id' => $patient->slug, 'wallet' => 1000],
            ],
        ])
        ->assertRedirect();

    expect((float) $patient->fresh()->wallet)->toBe(1000.0)
        ->and(WalletHistory::query()->where('patient_id', $patient->slug)->count())->toBe(0);
});

test('bulk setting balances rejects duplicate patients', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance/bulk', [
            'wallets' => [
                ['patient_id' => $patient->slug, 'wallet' => 2500],
                ['patient_id' => $patient->slug, 'wallet' => 3000],
            ],
        ])
        ->assertSessionHasErrors('wallets.1.patient_id');

    expect((float) $patient->fresh()->wallet)->toBe(1000.0)
        ->and(WalletHistory::query()->where('patient_id', $patient->slug)->count())->toBe(0);
});

test('users without the adjust wallet permission cannot set balances for multiple wallets at once', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create(['team_id' => $team->getKey(), 'wallet' => 1000]);

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance/bulk', [
            'wallets' => [
                ['patient_id' => $patient->slug, 'wallet' => 2500],
            ],
        ])
        ->assertForbidden();

    expect((float) $patient->fresh()->wallet)->toBe(1000.0)
        ->and(WalletHistory::query()->where('patient_id', $patient->slug)->count())->toBe(0);
});

test('the adjust wallet permission is grouped under wallet on the roles page', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    expect(app(PermissionRegistrar::class)->extractResourceFromPermission('adjust wallet'))
        ->toBe('wallet');

    $this->actingAs($user)
        ->get('/settings/roles')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('groupedPermissions', fn ($groups) => collect($groups)
                ->contains(fn ($group) => ($group['resource'] ?? null) === 'wallet'
                    && collect($group['permissions'])->contains(
                        fn ($permission) => ($permission['name'] ?? null) === 'adjust wallet'
                    ))),
        );
});

test('setting the wallet balance validates the patient and amount', function () {
    $user = walletAdminUser();
    $team = $user->currentTeam;

    $this->actingAs($user)
        ->post('/'.$team->slug.'/finance/wallet-history/set-balance', [
            'patient_id' => 'PAT-UNKNOWN',
            'wallet' => 'not-a-number',
        ])
        ->assertSessionHasErrors(['patient_id', 'wallet']);
});

test('a wallet transaction details page shows the wallets, line items and who paid', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $method = Method::factory()->create(['team_id' => $team->getKey()]);
    $walletOwner = Patient::factory()->create(['team_id' => $team->getKey()]);
    $billedPatient = Patient::factory()->create(['team_id' => $team->getKey()]);
    $priceList = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Consultation',
    ]);

    $history = WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $walletOwner->slug,
        'user_id' => $user->id,
        'method_id' => $method->id,
        'credit' => 1000,
        'debit' => 0,
    ]);

    $billing = Billing::create([
        'team_id' => $team->getKey(),
        'patient_id' => $billedPatient->slug,
        'user_id' => $user->id,
        'billable_type' => WalletHistory::class,
        'billable_id' => $history->getKey(),
        'total' => 1000,
        'status' => 'paid',
    ]);

    Line::create([
        'team_id' => $team->getKey(),
        'patient_id' => $billedPatient->slug,
        'price_list_id' => $priceList->getKey(),
        'unitPrice' => 500,
        'quantity' => 2,
        'lineable_type' => WalletHistory::class,
        'lineable_id' => $history->getKey(),
    ]);

    Payment::create([
        'team_id' => $team->getKey(),
        'patient_id' => $billedPatient->slug,
        'user_id' => $user->id,
        'billing_id' => $billing->getKey(),
        'method_id' => $method->id,
        'amount' => 1000,
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/finance/wallet-history/'.$history->getKey().'/details')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('finance/wallet-history/details')
            ->where('history.id', $history->getKey())
            ->where('history.type', 'credit')
            ->where('history.walletOwner.patientId', $walletOwner->slug)
            ->where('history.billedFor.patientId', $billedPatient->slug)
            ->where('history.billingId', $billing->getKey())
            ->has('history.lines', 1)
            ->where('history.lines.0.quantity', 2)
            ->has('history.payments', 1)
            ->where('history.payments.0.recordedBy', $user->name)
        );
});

test('wallet transaction details from another team cannot be viewed', function () {
    $user = User::factory()->create();
    $outsider = User::factory()->create();
    $team = $outsider->currentTeam;
    $method = Method::factory()->create(['team_id' => $team->getKey()]);
    $patient = Patient::factory()->create(['team_id' => $team->getKey()]);

    $history = WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $outsider->id,
        'method_id' => $method->id,
        'credit' => 100,
        'debit' => 0,
    ]);

    $this->actingAs($user)
        ->get('/'.$user->currentTeam->slug.'/finance/wallet-history/'.$history->getKey().'/details')
        ->assertNotFound();
});
