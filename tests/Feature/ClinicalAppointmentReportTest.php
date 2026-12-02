<?php

use App\Enums\TeamRole;
use App\Models\Appointment;
use App\Models\Billing;
use App\Models\Category;
use App\Models\Nursing;
use App\Models\Patient;
use App\Models\User;
use Spatie\Permission\Models\Role;

function addReportDoctor(User $user, string $name = 'Dr Report'): User
{
    $doctor = User::factory()->create(['name' => $name]);
    $user->currentTeam->members()->attach($doctor, ['role' => TeamRole::Member->value]);
    Role::firstOrCreate(['name' => 'Consultant']);
    $doctor->assignRole('Consultant');

    return $doctor;
}

function addReportNurse(User $user, string $name = 'Nurse Report'): User
{
    $nurse = User::factory()->create(['name' => $name]);
    $user->currentTeam->members()->attach($nurse, ['role' => TeamRole::Member->value]);
    Role::firstOrCreate(['name' => 'Nurse']);
    $nurse->assignRole('Nurse');

    return $nurse;
}

test('appointments report can be rendered', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/'.$user->currentTeam->slug.'/reports/clinical/appointments')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/clinical/index')
            ->where('report.key', 'appointments')
            ->has('appointmentOptions.doctors')
            ->has('appointmentOptions.nurses'));
});

test('appointments report filters by doctor, patient type, and staff type', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $doctorA = addReportDoctor($user, 'Doctor A');
    $doctorB = addReportDoctor($user, 'Doctor B');
    $nurse = addReportNurse($user, 'Nurse A');
    $category = Category::factory()->create(['team_id' => $team->id]);

    $patientNew = Patient::factory()->create([
        'team_id' => $team->id,
        'category_id' => $category->id,
        'fullName' => 'New Patient',
    ]);
    $patientRevisit = Patient::factory()->create([
        'team_id' => $team->id,
        'category_id' => $category->id,
        'fullName' => 'Revisit Patient',
    ]);

    $billingFor = fn (string $patientId) => Billing::factory()->selfBillable()->create([
        'team_id' => $team->id,
        'patient_id' => $patientId,
        'user_id' => $user->id,
    ]);

    Appointment::factory()->create([
        'team_id' => $team->id,
        'patient_id' => $patientNew->slug,
        'billing_id' => $billingFor($patientNew->slug)->id,
        'doctor_id' => $doctorA->id,
        'nurse_id' => null,
        'starts_at' => now()->setTime(9, 0),
    ]);
    Appointment::factory()->create([
        'team_id' => $team->id,
        'patient_id' => $patientRevisit->slug,
        'billing_id' => $billingFor($patientRevisit->slug)->id,
        'doctor_id' => $doctorA->id,
        'nurse_id' => null,
        'starts_at' => now()->subDay()->setTime(9, 0),
    ]);
    Appointment::factory()->create([
        'team_id' => $team->id,
        'patient_id' => $patientRevisit->slug,
        'billing_id' => $billingFor($patientRevisit->slug)->id,
        'doctor_id' => $doctorA->id,
        'nurse_id' => null,
        'starts_at' => now()->setTime(10, 0),
    ]);
    Appointment::factory()->create([
        'team_id' => $team->id,
        'patient_id' => Patient::factory()->create([
            'team_id' => $team->id,
            'category_id' => $category->id,
            'fullName' => 'Other Doctor Patient',
        ])->slug,
        'billing_id' => $billingFor(Patient::query()->latest('id')->value('slug'))->id,
        'doctor_id' => $doctorB->id,
        'nurse_id' => null,
        'starts_at' => now()->setTime(11, 0),
    ]);
    Nursing::factory()->create([
        'team_id' => $team->id,
        'patient_id' => $patientNew->slug,
        'billing_id' => $billingFor($patientNew->slug)->id,
        'nurse_id' => $nurse->id,
        'starts_at' => now()->setTime(12, 0),
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.'/reports/clinical/appointments?staff_type=doctor&doctor_id='.$doctorA->id.'&patient_type=new&from='.now()->toDateString().'&to='.now()->toDateString())
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/clinical/index')
            ->has('records.data', 1)
            ->where('records.data.0.patientId', $patientNew->slug)
            ->where('records.data.0.staffName', 'Doctor A')
            ->where('records.data.0.visitType', 'new'));

    $this->actingAs($user)
        ->get('/'.$team->slug.'/reports/clinical/appointments?staff_type=nurse&doctor_id='.$nurse->id.'&from='.now()->toDateString().'&to='.now()->toDateString())
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/clinical/index')
            ->has('records.data', 1)
            ->where('records.data.0.staffType', 'nurse')
            ->where('records.data.0.staffName', 'Nurse A'));
});
