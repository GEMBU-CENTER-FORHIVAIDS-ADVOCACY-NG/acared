<?php

use App\Enums\TeamRole;
use App\Models\Admission;
use App\Models\Appointment;
use App\Models\Billing;
use App\Models\Category;
use App\Models\Consultation;
use App\Models\Nursing;
use App\Models\Patient;
use App\Models\User;
use App\Models\Ward;
use App\Support\PermissionRegistrar;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

function receptionTeamUrl(User $user, string $path = '', array $query = []): string
{
    $url = '/'.$user->currentTeam->slug.'/reception'.$path;

    if ($query !== []) {
        $url .= '?'.http_build_query($query);
    }

    return $url;
}

function addTeamDoctor(User $user): User
{
    $doctor = User::factory()->create();
    $user->currentTeam->members()->attach($doctor, ['role' => TeamRole::Member->value]);
    Role::firstOrCreate(['name' => 'Consultant']);
    $doctor->assignRole('Consultant');

    return $doctor;
}

function teamPatientFor(User $user): Patient
{
    $category = Category::factory()->create(['team_id' => $user->currentTeam->getKey()]);

    return Patient::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'category_id' => $category->getKey(),
    ]);
}

test('guests are redirected to the login page', function () {
    $user = User::factory()->create();

    $this->get(receptionTeamUrl($user))->assertRedirect(route('login'));
});

test('the reception dashboard renders with stats and appointments', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
    ]);

    Appointment::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'doctor_id' => $doctor->getKey(),
        'billing_id' => $billing->getKey(),
        'starts_at' => now()->addHour(),
        'ends_at' => now()->addHour()->addMinutes(30),
    ]);

    $this->actingAs($user)
        ->get(receptionTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('reception/index')
            ->has('stats')
            ->has('appointments', 1)
            ->where('appointments.0.patientId', $patient->slug)
            ->where('filters.q', '')
            ->has('wardOptions')
            ->has('dailyTimeline')
            ->has('doctorOptions', 1),
        );
});

test('the reception dashboard only displays Patient or Billing records in billingOptions', function () {
    $user = User::factory()->create();
    $patient = teamPatientFor($user);

    // Laboratory billing (should be excluded)
    Billing::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'billable_type' => 'App\Models\Laboratory',
        'status' => 'paid',
    ]);

    // Patient billing (should be included)
    $patientBilling = Billing::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'billable_type' => Patient::class,
        'status' => 'paid',
    ]);

    $this->actingAs($user)
        ->get(receptionTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('billingOptions', 1)
            ->where('billingOptions.0.id', $patientBilling->getKey())
        );
});

test('the reception dashboard reflects the selected date and search query', function () {
    $user = User::factory()->create();
    $date = now()->addDay()->toDateString();

    $this->actingAs($user)
        ->get(receptionTeamUrl($user, query: ['date' => $date, 'q' => 'Jane']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.q', 'Jane')
            ->where('sidebar.selectedDate', $date),
        );
});

test('the reception dashboard excludes appointments outside the date filter', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
    ]);

    Appointment::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $doctor->getKey(),
        'billing_id' => $billing->getKey(),
        'starts_at' => now()->subMonth(),
        'ends_at' => now()->subMonth()->addMinutes(30),
    ]);

    $this->actingAs($user)
        ->get(receptionTeamUrl($user, query: ['date' => now()->toDateString()]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('appointments', 0));
});

test('an appointment can be scheduled for a paid billing', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'status' => 'paid',
    ]);

    $response = $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'doctor_id' => $doctor->getKey(),
            'starts_at' => now()->addDay()->format('Y-m-d H:i:s'),
            'purpose' => 'Consultation',
        ]);

    $response->assertRedirectContains('/reception/appointments/');

    // Follow the redirect to the patient card page
    $location = $response->headers->get('Location');
    $this->actingAs($user)->get($location)->assertOk();

    $appointment = Appointment::withoutGlobalScope('team')->first();

    expect($appointment)->not->toBeNull()
        ->and($appointment->billing_id)->toBe($billing->getKey())
        ->and($appointment->doctor_id)->toBe($doctor->getKey())
        ->and($appointment->status)->toBe('scheduled');

    expect($billing->fresh()->status)->toBe('scheduled');
});

test('scheduling requires a future start time', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
    ]);

    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'doctor_id' => $doctor->getKey(),
            'starts_at' => now()->subDay()->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('starts_at');
});

test('scheduling rejects a billing that is already scheduled, started, or completed', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'status' => 'scheduled',
    ]);

    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'doctor_id' => $doctor->getKey(),
            'starts_at' => now()->addDay()->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('billing_id');
});

test('scheduling only allows billings with billable_type Patient or Billing and rejects other billable types', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);

    $labBilling = Billing::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'billable_type' => 'App\Models\Laboratory',
        'status' => 'paid',
    ]);

    $patientBilling = Billing::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'billable_type' => Patient::class,
        'status' => 'paid',
    ]);

    // Attempting to schedule with a non-Patient/Billing billing fails validation
    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $labBilling->getKey(),
            'doctor_id' => $doctor->getKey(),
            'starts_at' => now()->addDay()->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('billing_id');

    // Attempting to schedule with a Patient billing succeeds
    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $patientBilling->getKey(),
            'doctor_id' => $doctor->getKey(),
            'starts_at' => now()->addDay()->format('Y-m-d H:i:s'),
            'purpose' => 'Consultation',
        ])
        ->assertRedirectContains('/reception/appointments/');

    expect($patientBilling->fresh()->status)->toBe('scheduled');
});

test('scheduling rejects a doctor outside the current team', function () {
    $user = User::factory()->create();
    $outsider = User::factory()->create();

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
    ]);

    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'doctor_id' => $outsider->getKey(),
            'starts_at' => now()->addDay()->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('doctor_id');
});

test('a patient can be transferred to another doctor', function () {
    $user = User::factory()->create();
    $firstDoctor = addTeamDoctor($user);
    $secondDoctor = addTeamDoctor($user);

    $patient = teamPatientFor($user);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
    ]);

    $appointment = Appointment::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $firstDoctor->getKey(),
        'billing_id' => $billing->getKey(),
        'status' => 'scheduled',
        'starts_at' => now()->addHour(),
        'ends_at' => now()->addHour()->addMinutes(30),
    ]);

    $consultation = Consultation::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $firstDoctor->getKey(),
        'billing_id' => $billing->getKey(),
        'appointment_id' => $appointment->getKey(),
        'status' => 'scheduled',
        'starts_at' => now()->addHour(),
        'ends_at' => now()->addHour()->addMinutes(30),
    ]);

    $this->actingAs($user)
        ->patch(receptionTeamUrl($user, '/transfer'), [
            'patient_id' => $patient->slug,
            'transferTo' => 'doctor',
            'doctor_id' => $secondDoctor->getKey(),
        ])
        ->assertRedirect(receptionTeamUrl($user));

    expect($appointment->fresh()->doctor_id)->toBe($secondDoctor->getKey())
        ->and($consultation->fresh()->doctor_id)->toBe($secondDoctor->getKey());
});

test('transfer rejects a patient without an active appointment', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);

    $this->actingAs($user)
        ->patch(receptionTeamUrl($user, '/transfer'), [
            'patient_id' => 'NON-EXISTENT',
            'doctor_id' => $doctor->getKey(),
        ])
        ->assertSessionHasErrors('patient_id');
});

test('scheduling an admission sends the patient directly to a ward', function () {
    $user = User::factory()->create();
    $patient = teamPatientFor($user);
    $ward = Ward::factory()->ward()->create(['team_id' => $user->currentTeam->getKey()]);
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'status' => 'paid',
    ]);

    $response = $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'destination' => 'admission',
            'ward_id' => $ward->getKey(),
            'starts_at' => now()->addMinutes(20)->format('Y-m-d H:i:s'),
            'purpose' => 'Admit for observation',
        ]);

    $response->assertRedirectContains('/reception/appointments/');
    $this->actingAs($user)->get($response->headers->get('Location'))->assertOk();

    $admission = Admission::withoutGlobalScope('team')->first();

    expect($admission)->not->toBeNull()
        ->and($admission->patient_id)->toBe($patient->slug)
        ->and($admission->ward_id)->toBe($ward->getKey())
        ->and($admission->status)->toBe('pending')
        ->and($admission->doctor_id)->toBeNull()
        ->and($admission->appointment_id)->toBeNull()
        ->and($admission->notes)->toBe('Admit for observation');

    expect(Appointment::withoutGlobalScope('team')->count())->toBe(0)
        ->and(Consultation::withoutGlobalScope('team')->count())->toBe(0)
        ->and(Nursing::withoutGlobalScope('team')->count())->toBe(0)
        ->and($billing->fresh()->status)->toBe('scheduled');
});

test('scheduling an admission requires a valid ward in the active team', function () {
    $user = User::factory()->create();
    $patient = teamPatientFor($user);
    $bed = Ward::factory()->bed()->create(['team_id' => $user->currentTeam->getKey()]);
    $otherWard = Ward::factory()->ward()->create();
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'status' => 'paid',
    ]);

    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'destination' => 'admission',
            'starts_at' => now()->addMinutes(20)->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('ward_id');

    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'destination' => 'admission',
            'ward_id' => $bed->getKey(),
            'starts_at' => now()->addMinutes(20)->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('ward_id');

    $this->actingAs($user)
        ->post(receptionTeamUrl($user, '/appointments'), [
            'billing_id' => $billing->getKey(),
            'destination' => 'admission',
            'ward_id' => $otherWard->getKey(),
            'starts_at' => now()->addMinutes(20)->format('Y-m-d H:i:s'),
        ])
        ->assertSessionHasErrors('ward_id');

    expect(Admission::withoutGlobalScope('team')->count())->toBe(0);
});

test('the reception schedule includes patient and destination details', function () {
    $user = User::factory()->create();
    $doctor = addTeamDoctor($user);
    $patient = teamPatientFor($user);
    $ward = Ward::factory()->ward()->create(['team_id' => $user->currentTeam->getKey(), 'name' => 'Maternity']);
    $nurse = User::factory()->create();
    $billing = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'status' => 'paid',
    ]);
    $nursingBilling = Billing::factory()->selfBillable()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'status' => 'paid',
    ]);

    Appointment::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'user_id' => $user->getKey(),
        'doctor_id' => $doctor->getKey(),
        'billing_id' => $billing->getKey(),
        'starts_at' => now()->startOfDay()->setTime(9, 0),
        'ends_at' => now()->startOfDay()->setTime(9, 10),
    ]);

    Nursing::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'nurse_id' => $nurse->getKey(),
        'user_id' => $user->getKey(),
        'billing_id' => $nursingBilling->getKey(),
        'starts_at' => now()->startOfDay()->setTime(11, 0),
        'ends_at' => now()->startOfDay()->setTime(11, 10),
    ]);

    Admission::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => null,
        'ward_id' => $ward->getKey(),
        'status' => 'pending',
        'created_at' => now()->startOfDay()->setTime(14, 0),
    ]);

    $this->actingAs($user)
        ->get(receptionTeamUrl($user))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('wardOptions', 1)
            ->where('wardOptions.0.name', 'Maternity')
            ->has('dailyTimeline', 3)
            ->where('dailyTimeline.0.type', 'consultation')
            ->where('dailyTimeline.0.title', $patient->slug.' - '.$patient->fullName)
            ->where('dailyTimeline.0.birthDate', $patient->birthDate?->format('Y-m-d'))
            ->where('dailyTimeline.0.age', $patient->age)
            ->where('dailyTimeline.0.gender', $patient->gender)
            ->where('dailyTimeline.0.categoryName', $patient->category?->name)
            ->where('dailyTimeline.0.destination', 'Consultation')
            ->where('dailyTimeline.0.target', $doctor->name)
            ->where('dailyTimeline.1.type', 'nursing')
            ->where('dailyTimeline.1.destination', 'Nursing')
            ->where('dailyTimeline.1.target', $nurse->name)
            ->where('dailyTimeline.2.type', 'admission')
            ->where('dailyTimeline.2.wardName', 'Maternity')
            ->where('dailyTimeline.2.status', 'pending')
            ->where('dailyTimeline.2.gender', $patient->gender)
            ->where('dailyTimeline.2.destination', 'Admission')
            ->where('dailyTimeline.2.target', 'Maternity'),
        );
});

test('the receptionist role admits patients with its own permission', function () {
    app(PermissionRegistrar::class)->syncPermissions();

    $this->seed(RoleSeeder::class);

    $receptionist = Role::findByName('Receptionist');

    expect($receptionist->hasPermissionTo('admit from reception'))->toBeTrue()
        // the schedule form's Nurse destination still creates a Nursing record
        ->and($receptionist->hasPermissionTo('create nursing'))->toBeTrue()
        // ...without the permissions that expose the Nursing sidebar group
        ->and($receptionist->hasPermissionTo('create admission'))->toBeFalse()
        ->and($receptionist->hasPermissionTo('viewAny admission'))->toBeFalse()
        ->and($receptionist->hasPermissionTo('view nursing'))->toBeFalse()
        ->and(app(PermissionRegistrar::class)->extractResourceFromPermission('admit from reception'))->toBe('reception');
});
