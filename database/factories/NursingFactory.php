<?php

namespace Database\Factories;

use App\Models\Billing;
use App\Models\Nursing;
use App\Models\Patient;
use App\Models\Team;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Nursing>
 */
class NursingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = now()->addHour();

        return [
            'team_id' => Team::factory(),
            'patient_id' => fn () => Patient::factory()->create()->slug,
            'nurse_id' => User::factory(),
            'billing_id' => Billing::factory()->selfBillable(),
            'user_id' => User::factory(),
            'purpose' => fake()->sentence(),
            'status' => 'scheduled',
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->copy()->addMinutes(30),
        ];
    }
}
