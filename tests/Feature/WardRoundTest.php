<?php

use App\Models\Admission;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Patient;
use App\Models\PriceList;
use App\Models\User;
use App\Models\Ward;

function wardRoundUrl(User $user, string $path = ''): string
{
    return '/'.$user->currentTeam->slug.'/nursing/ward-rounds'.$path;
}

function wardRoundAdmission(User $user): Admission
{
    $patient = Patient::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'category_id' => Category::factory()->create([
            'team_id' => $user->currentTeam->getKey(),
        ])->getKey(),
    ]);

    return Admission::factory()->create([
        'team_id' => $user->currentTeam->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $user->getKey(),
        'ward_id' => Ward::factory()->ward()->create([
            'team_id' => $user->currentTeam->getKey(),
        ])->getKey(),
        'status' => 'admitted',
    ]);
}

test('a ward round view shows the admission and clinical records', function () {
    $user = User::factory()->create();
    $admission = wardRoundAdmission($user);

    $this->actingAs($user)
        ->get(wardRoundUrl($user, '/admissions/'.$admission->getKey().'/complaints'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('nursing/ward-rounds/view')
            ->where('section', 'complaints')
            ->where('admission.id', $admission->getKey())
            ->where('admission.patientId', $admission->patient_id)
            ->where('detail.wardName', $admission->ward->name)
            ->has('records.complaints')
            ->has('options')
        );
});

test('a pending patient can be admitted to the requested ward', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $ward = Ward::factory()->ward()->create(['team_id' => $team->getKey()]);
    $bed = Ward::factory()->bed($ward)->create(['team_id' => $team->getKey(), 'status' => 'available']);

    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
        'category_id' => Category::factory()->create(['team_id' => $team->getKey()])->getKey(),
    ]);

    $admission = Admission::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'ward_id' => $ward->getKey(),
        'status' => 'pending',
    ]);

    $this->actingAs($user)
        ->post(wardRoundUrl($user, '/'.$ward->getKey().'/admit'), [
            'admission_id' => $admission->getKey(),
            'ward_id' => $ward->getKey(),
            'bed_id' => $bed->getKey(),
            'notes' => 'Admitted to ward',
        ])
        ->assertRedirect(wardRoundUrl($user, '/'.$ward->getKey()));

    $admission->refresh();
    expect($admission->status)->toBe('admitted')
        ->and((int) $admission->ward_id)->toBe($ward->getKey())
        ->and((int) $admission->bed_id)->toBe($bed->getKey());

    $bed->refresh();
    expect($bed->status)->toBe('occupied');
});

test('a pending patient can be admitted to a different ward than requested', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    // Create two wards with beds
    $requestedWard = Ward::factory()->ward()->create(['team_id' => $team->getKey(), 'name' => 'General Ward']);
    Ward::factory()->bed($requestedWard)->create(['team_id' => $team->getKey(), 'status' => 'available']);

    $targetWard = Ward::factory()->ward()->create(['team_id' => $team->getKey(), 'name' => 'ICU']);
    $targetBed = Ward::factory()->bed($targetWard)->create(['team_id' => $team->getKey(), 'status' => 'available']);

    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
        'category_id' => Category::factory()->create(['team_id' => $team->getKey()])->getKey(),
    ]);

    // Patient requested General Ward, but will be admitted to ICU
    $admission = Admission::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'ward_id' => $requestedWard->getKey(),
        'status' => 'pending',
    ]);

    $this->actingAs($user)
        ->post(wardRoundUrl($user, '/'.$requestedWard->getKey().'/admit'), [
            'admission_id' => $admission->getKey(),
            'ward_id' => $targetWard->getKey(),
            'bed_id' => $targetBed->getKey(),
            'notes' => 'Transferred to ICU',
        ])
        ->assertRedirect(wardRoundUrl($user, '/'.$targetWard->getKey()));

    $admission->refresh();
    expect($admission->status)->toBe('admitted')
        ->and((int) $admission->ward_id)->toBe($targetWard->getKey())
        ->and((int) $admission->bed_id)->toBe($targetBed->getKey())
        ->and($admission->notes)->toBe('Transferred to ICU');

    $targetBed->refresh();
    expect($targetBed->status)->toBe('occupied');
});

test('admitting to an occupied bed is rejected', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $ward = Ward::factory()->ward()->create(['team_id' => $team->getKey()]);
    $bed = Ward::factory()->bed($ward)->create(['team_id' => $team->getKey(), 'status' => 'occupied']);

    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
        'category_id' => Category::factory()->create(['team_id' => $team->getKey()])->getKey(),
    ]);

    $admission = Admission::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'ward_id' => $ward->getKey(),
        'status' => 'pending',
    ]);

    $this->actingAs($user)
        ->post(wardRoundUrl($user, '/'.$ward->getKey().'/admit'), [
            'admission_id' => $admission->getKey(),
            'ward_id' => $ward->getKey(),
            'bed_id' => $bed->getKey(),
            'notes' => '',
        ])
        ->assertStatus(422);
});

test('an admitted patient can be transferred to another bed', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $fromWard = Ward::factory()->ward()->create(['team_id' => $team->getKey(), 'name' => 'General']);
    $fromBed = Ward::factory()->bed($fromWard)->create(['team_id' => $team->getKey(), 'status' => 'occupied']);
    $toWard = Ward::factory()->ward()->create(['team_id' => $team->getKey(), 'name' => 'ICU']);
    $toBed = Ward::factory()->bed($toWard)->create(['team_id' => $team->getKey(), 'status' => 'available']);

    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
        'category_id' => Category::factory()->create(['team_id' => $team->getKey()])->getKey(),
    ]);

    $admission = Admission::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $user->getKey(),
        'ward_id' => $fromWard->getKey(),
        'bed_id' => $fromBed->getKey(),
        'status' => 'admitted',
    ]);

    $this->actingAs($user)
        ->patch(wardRoundUrl($user, '/admissions/'.$admission->getKey().'/transfer'), [
            'ward_id' => $toWard->getKey(),
            'bed_id' => $toBed->getKey(),
            'notes' => 'Needs closer monitoring',
        ])
        ->assertRedirect(wardRoundUrl($user, '/'.$toWard->getKey()));

    $admission->refresh();
    expect((int) $admission->ward_id)->toBe($toWard->getKey())
        ->and((int) $admission->bed_id)->toBe($toBed->getKey());

    $fromBed->refresh();
    $toBed->refresh();
    expect($fromBed->status)->toBe('available')
        ->and($toBed->status)->toBe('occupied');
});

test('transferring into an occupied bed is rejected', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $ward = Ward::factory()->ward()->create(['team_id' => $team->getKey()]);
    $currentBed = Ward::factory()->bed($ward)->create(['team_id' => $team->getKey(), 'status' => 'occupied']);
    $takenBed = Ward::factory()->bed($ward)->create(['team_id' => $team->getKey(), 'status' => 'occupied']);

    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
        'category_id' => Category::factory()->create(['team_id' => $team->getKey()])->getKey(),
    ]);

    $admission = Admission::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $user->getKey(),
        'ward_id' => $ward->getKey(),
        'bed_id' => $currentBed->getKey(),
        'status' => 'admitted',
    ]);

    $this->actingAs($user)
        ->patch(wardRoundUrl($user, '/admissions/'.$admission->getKey().'/transfer'), [
            'ward_id' => $ward->getKey(),
            'bed_id' => $takenBed->getKey(),
            'notes' => null,
        ])
        ->assertStatus(422);

    expect((int) $admission->fresh()->bed_id)->toBe($currentBed->getKey());
});

test('the ward page lists available beds as transfer targets', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $ward = Ward::factory()->ward()->create(['team_id' => $team->getKey(), 'name' => 'General']);
    $occupied = Ward::factory()->bed($ward)->create(['team_id' => $team->getKey(), 'status' => 'occupied']);
    $free = Ward::factory()->bed($ward)->create(['team_id' => $team->getKey(), 'status' => 'available']);

    $otherWard = Ward::factory()->ward()->create(['team_id' => $team->getKey(), 'name' => 'ICU']);
    $otherFree = Ward::factory()->bed($otherWard)->create(['team_id' => $team->getKey(), 'status' => 'available']);

    $patient = Patient::factory()->create([
        'team_id' => $team->getKey(),
        'category_id' => Category::factory()->create(['team_id' => $team->getKey()])->getKey(),
    ]);

    Admission::factory()->create([
        'team_id' => $team->getKey(),
        'patient_id' => $patient->slug,
        'doctor_id' => $user->getKey(),
        'ward_id' => $ward->getKey(),
        'bed_id' => $occupied->getKey(),
        'status' => 'admitted',
    ]);

    $this->actingAs($user)
        ->get(wardRoundUrl($user, '/'.$ward->getKey()))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('nursing/ward-rounds/show')
            ->has('allWards', 2)
            ->where('allWards.0.name', 'General')
            ->where('allWards.0.beds', fn ($beds): bool => collect($beds)->pluck('id')->all() === [$free->getKey()])
            ->where('allWards.1.name', 'ICU')
            ->where('allWards.1.beds', fn ($beds): bool => collect($beds)->pluck('id')->all() === [$otherFree->getKey()])
        );
});

test('clinical records can be managed during a ward round', function () {
    $user = User::factory()->create();
    $admission = wardRoundAdmission($user);

    $this->actingAs($user)
        ->post(wardRoundUrl($user, '/admissions/'.$admission->getKey().'/records/complaints'), [
            'notes_en' => 'Abdominal pain',
            'notes_ha' => null,
            'notes_ff' => null,
        ])
        ->assertRedirect(route('nursing.ward-rounds.view', [
            'current_team' => $user->currentTeam->slug,
            'admission' => $admission->getKey(),
            'section' => 'complaints',
        ]));

    $complaint = Complaint::query()->where('patient_id', $admission->patient_id)->first();

    expect($complaint)->not->toBeNull()
        ->and($complaint->notes_en)->toBe('Abdominal pain')
        ->and((int) $complaint->doctor_id)->toBe($user->getKey());

    $this->actingAs($user)
        ->patch(wardRoundUrl($user, '/admissions/'.$admission->getKey().'/records/complaints/'.$complaint->getKey()), [
            'notes_en' => 'Abdominal pain settled',
        ])
        ->assertRedirect();

    expect($complaint->fresh()->notes_en)->toBe('Abdominal pain settled');

    $this->actingAs($user)
        ->delete(wardRoundUrl($user, '/admissions/'.$admission->getKey().'/records/complaints/'.$complaint->getKey()))
        ->assertRedirect();

    expect(Complaint::query()->whereKey($complaint->getKey())->exists())->toBeFalse();
});

test('ward round billing services include nursing and maternity subcategory items', function (string $path, string $component) {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $nursingCategory = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Nursing Services',
        'is_category' => true,
        'category_id' => null,
        'subcategory_id' => null,
        'price' => null,
    ]);
    $nurseWorks = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Nurse Works',
        'is_category' => false,
        'category_id' => $nursingCategory->getKey(),
        'subcategory_id' => null,
        'price' => null,
    ]);
    $nursingItem = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'RBS (Ward Patients)',
        'is_category' => false,
        'category_id' => $nursingCategory->getKey(),
        'subcategory_id' => $nurseWorks->getKey(),
        'price' => 1000,
    ]);

    $maternityCategory = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Maternity Services',
        'is_category' => true,
        'category_id' => null,
        'subcategory_id' => null,
        'price' => null,
    ]);
    $maternalCases = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Maternal Cases',
        'is_category' => false,
        'category_id' => $maternityCategory->getKey(),
        'subcategory_id' => null,
        'price' => null,
    ]);
    $maternityItem = PriceList::factory()->create([
        'team_id' => $team->getKey(),
        'name' => 'Normal Delivery With No Complications',
        'is_category' => false,
        'category_id' => $maternityCategory->getKey(),
        'subcategory_id' => $maternalCases->getKey(),
        'price' => 10000,
    ]);

    $this->actingAs($user)
        ->get('/'.$team->slug.$path)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component($component)
            ->where('billingOptions.services', function ($services) use ($nursingItem, $maternityItem, $nurseWorks, $maternalCases): bool {
                $ids = collect($services)->pluck('id');

                return $ids->contains($nursingItem->getKey())
                    && $ids->contains($maternityItem->getKey())
                    && ! $ids->contains($nurseWorks->getKey())
                    && ! $ids->contains($maternalCases->getKey());
            })
        );
})->with([
    'nursing ward rounds' => ['/nursing/ward-rounds', 'nursing/ward-rounds/index'],
    'consultant ward rounds' => ['/consultant/ward-rounds', 'consultant/ward-rounds/index'],
]);
