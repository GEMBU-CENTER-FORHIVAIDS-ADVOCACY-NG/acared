<?php

use App\Models\Admission;
use App\Models\Appointment;
use App\Models\Billing;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Consultation;
use App\Models\Country;
use App\Models\Coupon;
use App\Models\Diagnose;
use App\Models\Examination;
use App\Models\Laboratory;
use App\Models\Lga;
use App\Models\Line;
use App\Models\Method;
use App\Models\Nursing;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\PriceList;
use App\Models\State;
use App\Models\TestResult;
use App\Models\Treatment;
use App\Models\User;
use App\Models\Vital;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

function patientPayload(?User $user = null, array $overrides = []): array
{
    $teamId = $user?->currentTeam?->getKey();

    $country = Country::factory()->create();
    $state = State::factory()->create();
    $lga = Lga::factory()->create();

    return array_merge([
        'category_id' => Category::factory()->create($teamId ? ['team_id' => $teamId] : [])->getKey(),
        'firstName' => 'Ada',
        'lastName' => 'Obi',
        'gender' => 'Female',
        'birthDate' => '1990-05-01',
        'email' => 'ada@example.com',
        'phone' => '08012345678',
        'country_id' => $country->getKey(),
        'state_id' => $state->getKey(),
        'lga_id' => $lga->getKey(),
        'address' => '12 Lagos Street',
    ], $overrides);
}

function patientTeamUrl(User $user, string $path = ''): string
{
    return '/'.$user->currentTeam->slug.'/patients'.$path;
}

function teamPatient(User $user, array $attributes = [], bool $trashed = false): Patient
{
    $factory = Patient::factory();

    if ($trashed) {
        $factory = $factory->trashed();
    }

    $attributes = array_merge(['team_id' => $user->currentTeam->getKey()], $attributes);

    if (! array_key_exists('category_id', $attributes)) {
        $attributes['category_id'] = Category::factory()->create(['team_id' => $user->currentTeam->getKey()])->getKey();
    }

    return $factory->create($attributes);
}

test('guests are redirected to the login page', function () {
    $user = User::factory()->create();

    $this->get(patientTeamUrl($user))->assertRedirect(route('login'));
});

test('the patients index renders with tabs and stats', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create(['team_id' => $user->currentTeam->getKey()]);
    teamPatient($user, ['category_id' => $category->getKey()]);
    teamPatient($user, ['category_id' => $category->getKey()]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 2)
            ->has('tabs', 3)
            ->where('tabs.0.key', 'all')
            ->where('tabs.0.count', 2)
            ->where('tabs.1.key', 'children')
            ->has('stats')
            ->where('filters.tab', 'all')
            ->where('filters.perPage', 25),
        );
});

test('the patients index does not include other teams patients', function () {
    $user = User::factory()->create();
    teamPatient($user);
    Patient::factory()->create();

    $this->actingAs($user)
        ->get(patientTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1),
        );
});

test('the patients index filters by search query', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();

    $zainab = Patient::factory()->create(['team_id' => $teamId, 'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey(), 'firstName' => 'Zainab', 'lastName' => 'Yusuf', 'middleName' => null]);
    // The SQLite test database has no generated column, so seed the value MySQL would generate.
    $zainab->forceFill(['fullName' => 'Zainab Yusuf'])->save();
    Patient::factory()->create(['team_id' => $teamId, 'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey(), 'firstName' => 'Tunde', 'lastName' => 'Bakare']);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?q=Zainab')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('patients.data.0.fullName', 'Zainab Yusuf'),
        );
});

test('the patients index only lists patients created in the current month by default', function () {
    $user = User::factory()->create();
    $currentMonthPatient = teamPatient($user);
    teamPatient($user, ['created_at' => now()->subMonths(2)]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('patients.data.0.id', $currentMonthPatient->getKey())
            ->where('filters.from', now()->startOfMonth()->toDateString())
            ->where('filters.to', now()->endOfMonth()->toDateString()),
        );
});

test('the patients index filters by the registered date range', function () {
    $user = User::factory()->create();
    $from = now()->subMonths(2)->startOfMonth()->toDateString();
    $to = now()->subMonths(2)->endOfMonth()->toDateString();
    $inRangePatient = teamPatient($user, ['created_at' => now()->subMonths(2)->addDays(3)]);
    teamPatient($user);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?from='.$from.'&to='.$to)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('patients.data.0.id', $inRangePatient->getKey())
            ->where('filters.from', $from)
            ->where('filters.to', $to),
        );
});

test('invalid date filters fall back to the current month', function () {
    $user = User::factory()->create();
    teamPatient($user);
    teamPatient($user, ['created_at' => now()->subMonths(2)]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?from=not-a-date&to=also-not-a-date')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('filters.from', now()->startOfMonth()->toDateString())
            ->where('filters.to', now()->endOfMonth()->toDateString()),
        );
});

test('searching patients fetches from the whole database by hospital number, name, email, or phone', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();
    $oldPatient = Patient::factory()->create([
        'team_id' => $teamId,
        'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey(),
        'slug' => 'PAT-99991',
        'firstName' => 'Funmilayo',
        'middleName' => null,
        'lastName' => 'Adeyemi',
        'email' => 'old.patient@example.com',
        'phone' => '08099998888',
        'created_at' => now()->subMonths(2),
    ]);
    // The SQLite test database has no generated column, so seed the value MySQL would generate.
    $oldPatient->forceFill(['fullName' => 'Funmilayo Adeyemi'])->save();
    teamPatient($user);

    foreach (['PAT-99991', 'Funmilayo', 'old.patient@example.com', '08099998888'] as $term) {
        $this->actingAs($user)
            ->get(patientTeamUrl($user).'?q='.$term)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('patients/index')
                ->has('patients.data', 1)
                ->where('patients.data.0.id', $oldPatient->getKey()),
            );
    }

    // Searching bypasses the date range, even an explicitly supplied one.
    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?q=Funmilayo&from='.now()->startOfMonth()->toDateString().'&to='.now()->endOfMonth()->toDateString())
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('patients.data.0.id', $oldPatient->getKey()),
        );
});

test('tab counts are scoped to the current month by default', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create(['team_id' => $user->currentTeam->getKey()]);
    $adultBirthDate = now()->subYears(30)->toDateString();
    $childBirthDate = now()->subYears(10)->toDateString();

    teamPatient($user, ['category_id' => $category->getKey(), 'birthDate' => $adultBirthDate]);
    teamPatient($user, ['category_id' => $category->getKey(), 'birthDate' => $childBirthDate]);
    teamPatient($user, ['category_id' => $category->getKey(), 'birthDate' => $adultBirthDate, 'created_at' => now()->subMonths(2)]);
    teamPatient($user, ['category_id' => $category->getKey(), 'birthDate' => $childBirthDate, 'created_at' => now()->subMonths(2)]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 2)
            ->where('tabs.0.count', 2)
            ->where('tabs.1.count', 1)
            ->where('tabs.2.key', (string) $category->getKey())
            ->where('tabs.2.count', 2),
        );

    // The active tab does not shrink the other badges.
    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?tab=children')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('tabs.0.count', 2)
            ->where('tabs.1.count', 1)
            ->where('tabs.2.count', 2),
        );
});

test('tab counts are scoped to the selected date range', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create(['team_id' => $user->currentTeam->getKey()]);
    $from = now()->subMonths(2)->startOfMonth()->toDateString();
    $to = now()->subMonths(2)->endOfMonth()->toDateString();

    teamPatient($user, ['category_id' => $category->getKey(), 'created_at' => now()->subMonths(2)->addDays(3)]);
    teamPatient($user, ['category_id' => $category->getKey()]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?from='.$from.'&to='.$to)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('tabs.0.count', 1)
            ->where('tabs.2.count', 1),
        );
});

test('tab counts are scoped to the search query across all dates', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();
    $category = Category::factory()->create(['team_id' => $teamId]);
    $oldPatient = Patient::factory()->create([
        'team_id' => $teamId,
        'category_id' => $category->getKey(),
        'firstName' => 'Funmilayo',
        'created_at' => now()->subMonths(2),
    ]);
    $oldPatient->forceFill(['fullName' => 'Funmilayo Adeyemi'])->save();
    teamPatient($user, ['category_id' => $category->getKey()]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?q=Funmilayo')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('tabs.0.count', 1)
            ->where('tabs.2.count', 1),
        );
});

test('tab counts are scoped to the trashed filter', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create(['team_id' => $user->currentTeam->getKey()]);

    teamPatient($user, ['category_id' => $category->getKey()]);
    teamPatient($user, ['category_id' => $category->getKey()], trashed: true);
    teamPatient($user, ['category_id' => $category->getKey()], trashed: true);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?trashed=only')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 2)
            ->where('tabs.0.count', 2)
            ->where('tabs.2.count', 2),
        );
});

test('the full name is read from the generated database column', function () {
    $user = User::factory()->create();

    $patient = Patient::create([
        ...patientPayload($user, ['firstName' => 'Zainab', 'middleName' => null, 'lastName' => 'Yusuf']),
        'fullName' => 'Wrong Name',
        'slug' => 'PSN-GENERATED-NAME',
        'team_id' => $user->currentTeam->getKey(),
    ]);

    // The SQLite test database has no generated column, so seed the value MySQL would generate.
    $patient->forceFill(['fullName' => 'Zainab Yusuf'])->save();
    $freshPatient = $patient->fresh();

    expect($freshPatient->fullName)->toBe('Zainab Yusuf')
        ->and($freshPatient->toArray())->toHaveKey('fullName', 'Zainab Yusuf');
});

test('the patients index filters children by the children tab', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();

    Patient::factory()->child()->create(['team_id' => $teamId, 'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey()]);
    Patient::factory()->create(['team_id' => $teamId, 'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey(), 'birthDate' => now()->subYears(30)->toDateString()]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?tab=children')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->where('filters.tab', 'children'),
        );
});

test('the patients index only lists trashed patients when trashed only is selected', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();

    Patient::factory()->create(['team_id' => $teamId, 'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey()]);
    Patient::factory()->trashed()->create(['team_id' => $teamId, 'category_id' => Category::factory()->create(['team_id' => $teamId])->getKey()]);

    $this->actingAs($user)
        ->get(patientTeamUrl($user).'?trashed=only')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 1)
            ->has('patients.data.0.deletedAt'),
        );
});

test('a patient can be registered', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->post(patientTeamUrl($user), patientPayload($user));

    $patient = Patient::withoutGlobalScope('team')->latest('id')->first();

    $response->assertRedirect(patientTeamUrl($user, '/'.$patient->getKey()));
    expect($patient->slug)->toBe('PAT-00001')
        ->and($patient->team_id)->toBe($user->currentTeam->getKey())
        ->and($patient->firstName)->toBe('Ada');
});

test('a patient can be registered with billing lines', function () {
    $user = User::factory()->create();
    $priceList = PriceList::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
    ]);

    $this->actingAs($user)
        ->post(patientTeamUrl($user), patientPayload($user, [
            'billings' => [
                [
                    'total' => 1500,
                    'lines' => [
                        [
                            'price_list_id' => $priceList->getKey(),
                            'unitPrice' => 1500,
                        ],
                    ],
                ],
            ],
        ]))
        ->assertRedirect();

    $patient = Patient::withoutGlobalScope('team')->latest('id')->firstOrFail();
    $billing = Billing::query()->where('patient_id', $patient->slug)->firstOrFail();

    expect((float) $billing->total)->toBe(1500.0)
        ->and($billing->billable_type)->toBe(Patient::class)
        ->and($billing->billable_id)->toBe($patient->getKey());

    $line = Line::query()->where('patient_id', $patient->slug)->firstOrFail();

    expect($line->price_list_id)->toBe($priceList->getKey())
        ->and((float) $line->unitPrice)->toBe(1500.0);
});

test('patient registration requires the required fields', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(patientTeamUrl($user), [])
        ->assertSessionHasErrors([
            'category_id',
            'firstName',
            'lastName',
            'gender',
            'birthDate',
            'phone',
            'country_id',
            'state_id',
            'lga_id',
            'address',
        ]);
});

test('patient registration rejects a category from another team', function () {
    $user = User::factory()->create();
    $foreignCategory = Category::factory()->create();

    $this->actingAs($user)
        ->post(patientTeamUrl($user), patientPayload($user, ['category_id' => $foreignCategory->getKey()]))
        ->assertSessionHasErrors('category_id');
});

test('a patient can be updated and the hospital number can be changed', function () {
    $user = User::factory()->create();
    $patient = teamPatient($user);

    $response = $this
        ->actingAs($user)
        ->patch(patientTeamUrl($user, '/'.$patient->getKey()), patientPayload($user, [
            'category_id' => $patient->category_id,
            'firstName' => 'Updated',
            'slug' => 'PAT-99999',
        ]));

    $response->assertRedirect(patientTeamUrl($user, '/'.$patient->getKey()));
    expect($patient->fresh()->firstName)->toBe('Updated')
        ->and($patient->fresh()->slug)->toBe('PAT-99999');
});

test('changing the hospital number rewrites patient_id in every referencing table', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();
    $patient = teamPatient($user);
    $otherPatient = teamPatient($user);
    $oldHospitalNumber = $patient->slug;
    $newHospitalNumber = 'PAT-CHANGED';

    // Reuse one billing, line, and appointment for the records that point
    // at them, instead of letting each factory create its own patient.
    $billing = Billing::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $oldHospitalNumber,
    ]);
    $line = Line::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $oldHospitalNumber,
    ]);
    $appointment = Appointment::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $oldHospitalNumber,
        'billing_id' => $billing->getKey(),
    ]);

    $relatedRecords = [$billing, $line, $appointment];

    $relatedOverrides = [
        Consultation::class => ['billing_id' => $billing->getKey(), 'appointment_id' => $appointment->getKey()],
        Nursing::class => ['billing_id' => $billing->getKey()],
        Payment::class => ['billing_id' => $billing->getKey()],
        TestResult::class => ['line_id' => $line->getKey()],
    ];

    foreach ([
        Admission::class,
        Complaint::class,
        Consultation::class,
        Coupon::class,
        Diagnose::class,
        Examination::class,
        Laboratory::class,
        Nursing::class,
        Payment::class,
        Prescription::class,
        TestResult::class,
        Treatment::class,
        Vital::class,
    ] as $model) {
        $relatedRecords[] = $model::factory()->create(array_merge([
            'team_id' => $teamId,
            'patient_id' => $oldHospitalNumber,
        ], $relatedOverrides[$model] ?? []));
    }

    // Tables without a factory get a minimal row inserted directly.
    DB::table('histories')->insert(['team_id' => $teamId, 'patient_id' => $oldHospitalNumber]);
    DB::table('present_pregnancies')->insert(['team_id' => $teamId, 'patient_id' => $oldHospitalNumber, 'date' => now()->toDateString()]);
    DB::table('previous_pregnancies')->insert(['team_id' => $teamId, 'patient_id' => $oldHospitalNumber]);
    DB::table('wallet_histories')->insert([
        'team_id' => $teamId,
        'patient_id' => $oldHospitalNumber,
        'user_id' => $user->getKey(),
        'method_id' => Method::factory()->create(['team_id' => $teamId])->getKey(),
    ]);

    $otherBilling = Billing::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $otherPatient->slug,
    ]);

    $this->actingAs($user)
        ->patch(patientTeamUrl($user, '/'.$patient->getKey()), patientPayload($user, [
            'category_id' => $patient->category_id,
            'slug' => $newHospitalNumber,
        ]))
        ->assertRedirect(patientTeamUrl($user, '/'.$patient->getKey()));

    expect($patient->fresh()->slug)->toBe($newHospitalNumber)
        ->and($appointment->fresh()->patient_id)->toBe($newHospitalNumber)
        ->and($appointment->fresh()->patient->getKey())->toBe($patient->getKey())
        ->and($otherBilling->fresh()->patient_id)->toBe($otherPatient->slug);

    foreach ($relatedRecords as $record) {
        expect(DB::table($record->getTable())->where('patient_id', $newHospitalNumber)->count())->toBe(1)
            ->and(DB::table($record->getTable())->where('patient_id', $oldHospitalNumber)->count())->toBe(0);
    }

    foreach (['histories', 'present_pregnancies', 'previous_pregnancies', 'wallet_histories'] as $table) {
        expect(DB::table($table)->where('patient_id', $newHospitalNumber)->count())->toBe(1)
            ->and(DB::table($table)->where('patient_id', $oldHospitalNumber)->count())->toBe(0);
    }
});

test('changing the hospital number rewrites patient_id in tables without the foreign key', function () {
    // Some databases are missing the patient_id foreign key on legacy
    // tables (for example after a dump/restore); those rows are rewritten
    // by the application instead of by ON UPDATE CASCADE.
    Schema::table('billings', function (Blueprint $table): void {
        $table->dropForeign(['patient_id']);
    });

    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();
    $patient = teamPatient($user);
    $billing = Billing::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $patient->slug,
    ]);
    $appointment = Appointment::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $patient->slug,
        'billing_id' => $billing->getKey(),
    ]);

    $this->actingAs($user)
        ->patch(patientTeamUrl($user, '/'.$patient->getKey()), patientPayload($user, [
            'category_id' => $patient->category_id,
            'slug' => 'PAT-LEGACY',
        ]))
        ->assertRedirect(patientTeamUrl($user, '/'.$patient->getKey()));

    expect($patient->fresh()->slug)->toBe('PAT-LEGACY')
        ->and($billing->fresh()->patient_id)->toBe('PAT-LEGACY')
        ->and($appointment->fresh()->patient_id)->toBe('PAT-LEGACY');
});

test('the hospital number cannot be changed to one already in use', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();
    $patient = teamPatient($user);
    $otherPatient = teamPatient($user);
    $billing = Billing::factory()->create([
        'team_id' => $teamId,
        'patient_id' => $patient->slug,
    ]);

    $this->actingAs($user)
        ->patch(patientTeamUrl($user, '/'.$patient->getKey()), patientPayload($user, [
            'category_id' => $patient->category_id,
            'slug' => $otherPatient->slug,
        ]))
        ->assertSessionHasErrors('slug');

    expect($patient->fresh()->slug)->toBe($patient->slug)
        ->and($billing->fresh()->patient_id)->toBe($patient->slug);
});

test('a patient from another team cannot be updated', function () {
    $user = User::factory()->create();
    $patient = Patient::factory()->create();

    $this->actingAs($user)
        ->patch(patientTeamUrl($user, '/'.$patient->getKey()), patientPayload($user))
        ->assertNotFound();
});

test('a patient can be soft deleted', function () {
    $user = User::factory()->create();
    $patient = teamPatient($user);

    $this->actingAs($user)
        ->delete(patientTeamUrl($user, '/'.$patient->getKey()))
        ->assertRedirect(patientTeamUrl($user));

    expect($patient->fresh()->deleted_at)->not->toBeNull();
});

test('a soft deleted patient can be restored', function () {
    $user = User::factory()->create();
    $patient = teamPatient($user, trashed: true);

    $this->actingAs($user)
        ->patch(patientTeamUrl($user, '/'.$patient->getKey().'/restore'))
        ->assertRedirect(patientTeamUrl($user));

    expect($patient->fresh()->deleted_at)->toBeNull();
});

test('a soft deleted patient can be permanently deleted', function () {
    $user = User::factory()->create();
    $patient = teamPatient($user, trashed: true);

    $this->actingAs($user)
        ->delete(patientTeamUrl($user, '/'.$patient->getKey().'/force'))
        ->assertRedirect(patientTeamUrl($user));

    $this->assertDatabaseMissing('patients', ['id' => $patient->getKey()]);
});

test('a soft deleted patient can still be viewed', function () {
    $user = User::factory()->create();
    $patient = teamPatient($user, trashed: true);

    $this->actingAs($user)
        ->get(patientTeamUrl($user, '/'.$patient->getKey()))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/show')
            ->where('patient.id', $patient->getKey()),
        );
});

test('selected patients can be bulk soft deleted', function () {
    $user = User::factory()->create();
    $teamId = $user->currentTeam->getKey();
    $patients = collect([teamPatient($user), teamPatient($user), teamPatient($user)]);

    $this->actingAs($user)
        ->delete(patientTeamUrl($user, '/bulk'), ['ids' => $patients->pluck('id')->all()])
        ->assertRedirect(patientTeamUrl($user));

    expect(Patient::query()->where('team_id', $teamId)->count())->toBe(0);
});

test('selected patients can be bulk permanently deleted', function () {
    $user = User::factory()->create();
    $patients = collect([teamPatient($user, trashed: true), teamPatient($user, trashed: true)]);

    $this->actingAs($user)
        ->delete(patientTeamUrl($user, '/bulk-force'), ['ids' => $patients->pluck('id')->all()])
        ->assertRedirect(patientTeamUrl($user));

    $this->assertDatabaseMissing('patients', ['id' => $patients->first()->getKey()]);
});

test('bulk delete requires at least one id', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->delete(patientTeamUrl($user, '/bulk'), ['ids' => []])
        ->assertSessionHasErrors('ids');
});
