<?php

use App\Models\Billing;
use App\Models\Line;
use App\Models\Method;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\PriceList;
use App\Models\User;
use App\Models\WalletHistory;
use Inertia\Testing\AssertableInertia as Assert;

test('the sales by category report includes deposits billed to a wallet history', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
    ]);
    $method = Method::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Cash',
    ]);

    $depositCategory = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Credit Paid',
        'is_category' => true,
    ]);
    $depositItem = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Deposit',
        'category_id' => $depositCategory->getKey(),
        'price' => 0,
    ]);

    $walletHistory = WalletHistory::create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'method_id' => $method->getKey(),
        'credit' => 5000,
    ]);

    $billing = Billing::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'billable_type' => WalletHistory::class,
        'billable_id' => $walletHistory->getKey(),
        'total' => 5000,
        'status' => 'paid',
    ]);

    foreach ([3000, 2000] as $amount) {
        Payment::factory()->create([
            'team_id' => $team->getKey(),
            'patient_id' => $patient->slug,
            'user_id' => $user->getKey(),
            'method_id' => $method->getKey(),
            'billing_id' => $billing->getKey(),
            'amount' => $amount,
            'created_at' => now(),
        ]);
    }

    Line::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'lineable_type' => WalletHistory::class,
        'lineable_id' => $walletHistory->getKey(),
        'price_list_id' => $depositItem->getKey(),
        'quantity' => 1,
        'unitPrice' => 5000,
        'unitCost' => 0,
        'totalPrice' => 5000,
        'totalCost' => 0,
        'paid' => true,
        'created_at' => now(),
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/reports/category-sales-summary')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('reports/category-sales-summary')
            ->has('groups', 1)
            ->where('groups.0.category', 'Credit Paid')
            ->where('groups.0.quantity', 1)
            ->where('groups.0.price', 5000)
            ->where('groups.0.amount', 5000)
            ->where('summary.totalAmount', 5000)
        );
});
