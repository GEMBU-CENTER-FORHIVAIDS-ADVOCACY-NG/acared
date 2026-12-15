<?php

namespace App\Http\Requests;

use App\Concerns\PatientValidationRules;
use App\Models\Patient;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePatientRequest extends FormRequest
{
    use PatientValidationRules;

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('slug'))) {
            $this->merge(['slug' => trim($this->input('slug'))]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * The hospital number (`slug`) may be changed on edit, so it is
     * required and must stay unique — ignoring this patient.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Patient $patient */
        $patient = $this->route('patient');

        $rules = $this->patientRules(
            user: $this->user(),
            ignoreId: $patient->getKey(),
            includeSlug: true,
        );

        $rules['slug'] = [
            'required',
            'string',
            'max:255',
            Rule::unique('patients', 'slug')->ignore($patient->getKey()),
        ];

        return $rules;
    }
}
