<?php

namespace App\Http\Controllers\Pharmacy;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use App\Models\DrugInventory;
use App\Models\Line;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\PriceList;
use App\Service\DashboardCurrency;
use App\Service\InventoryUsageService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PrescriptionController extends Controller
{
    /**
     * The maximum number of patient options sent to the prescription forms.
     */
    private const PATIENT_OPTION_LIMIT = 50;

    /**
     * List prescriptions with stats and filters.
     */
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'startDate' => '',
            'endDate' => '',
            'status' => in_array($request->query('status'), ['pending', 'billed', 'paid', 'dispensed', 'refunded'], true)
                ? $request->query('status')
                : 'all',
            'perPage' => in_array((int) $request->query('perPage', 25), [10, 25, 50, 100], true)
                ? (int) $request->query('perPage', 25)
                : 25,
        ];

        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        // Search query bypasses date filtering so it searches across all dates
        $isSearching = $filters['q'] !== '';

        // Default to today when no dates provided
        if (! is_string($startDate) || $startDate === '') {
            $startDate = (string) now()->startOfDay()->format('Y-m-d');
        }
        if (! is_string($endDate) || $endDate === '') {
            $endDate = (string) now()->endOfDay()->format('Y-m-d');
        }

        // Store date strings in filters for frontend display
        $filters['startDate'] = (string) substr($startDate, 0, 10);
        $filters['endDate'] = (string) substr($endDate, 0, 10);

        // Only apply date filtering to the query when there's no search query
        $hasDateFilter = ! $isSearching;

        $prescriptions = Prescription::query()
            ->with(['patient.admissions', 'doctor'])
            ->withCount('lines')
            ->when($hasDateFilter, function (Builder $query) use ($startDate, $endDate): void {
                $query->whereDate('created_at', '>=', $startDate)
                    ->whereDate('created_at', '<=', $endDate);
            })
            ->when($filters['q'] !== '', function (Builder $query) use ($filters): void {
                $like = '%'.$filters['q'].'%';
                $query->where(function (Builder $query) use ($like): void {
                    $query->where('patient_id', 'like', $like)
                        ->orWhereHas('patient', fn (Builder $query) => $query->where('fullName', 'like', $like))
                        ->orWhereHas('doctor', fn (Builder $query) => $query->where('name', 'like', $like));
                });
            })
            ->when($filters['status'] !== 'all', fn (Builder $query) => $query->where('status', $filters['status']))
            ->latest()
            ->paginate($filters['perPage'])
            ->withQueryString()
            ->through(fn (Prescription $prescription) => $this->present($prescription));

        return Inertia::render('pharmacy/prescriptions/index', [
            'currencySymbol' => DashboardCurrency::symbol(),
            'prescriptions' => $prescriptions,
            'filters' => $filters,
            'summary' => [
                'total' => Prescription::query()->when($hasDateFilter, fn (Builder $query) => $query->whereDate('created_at', '>=', $startDate)->whereDate('created_at', '<=', $endDate))->count(),
                'pending' => Prescription::query()->when($hasDateFilter, fn (Builder $query) => $query->whereDate('created_at', '>=', $startDate)->whereDate('created_at', '<=', $endDate))->where('status', 'pending')->count(),
                'billed' => Prescription::query()->when($hasDateFilter, fn (Builder $query) => $query->whereDate('created_at', '>=', $startDate)->whereDate('created_at', '<=', $endDate))->where('status', 'billed')->count(),
                'paid' => Prescription::query()->when($hasDateFilter, fn (Builder $query) => $query->whereDate('created_at', '>=', $startDate)->whereDate('created_at', '<=', $endDate))->where('status', 'paid')->count(),
                'dispensed' => Prescription::query()->when($hasDateFilter, fn (Builder $query) => $query->whereDate('created_at', '>=', $startDate)->whereDate('created_at', '<=', $endDate))->where('status', 'dispensed')->count(),
                'refunded' => Prescription::query()->when($hasDateFilter, fn (Builder $query) => $query->whereDate('created_at', '>=', $startDate)->whereDate('created_at', '<=', $endDate))->where('status', 'refunded')->count(),
            ],
        ]);
    }

    /**
     * Show a prescription with its lines and billing.
     */
    public function show(Request $request, string $current_team, Prescription $prescription): Response
    {
        $prescription->load(['patient' => fn ($query) => $query->with('admissions'), 'doctor', 'lines.priceList', 'billings']);
        $previousPrescriptions = $this->previousPrescriptions($request, $prescription);

        return Inertia::render('pharmacy/prescriptions/show', [
            'currencySymbol' => DashboardCurrency::symbol(),
            'prescription' => $this->detail($prescription),
            'isAdmitted' => $prescription->patient?->isAdmitted() ?? false,
            'hospitalName' => $request->user()->currentTeam->name,
            'tab' => $request->query('tab') === 'previous' ? 'previous' : 'current',
            'previousPrescriptions' => $previousPrescriptions,
            'previousCount' => $previousPrescriptions['meta']['total'],
        ]);
    }

    /**
     * Show the prescription edit form.
     */
    public function edit(Request $request, string $current_team, Prescription $prescription): Response
    {
        $prescription->load(['patient' => fn ($query) => $query->with('admissions'), 'doctor', 'lines.priceList', 'billings']);
        $previousPrescriptions = $this->previousPrescriptions($request, $prescription);

        return Inertia::render('pharmacy/prescriptions/edit', [
            'currencySymbol' => DashboardCurrency::symbol(),
            'prescription' => $this->detail($prescription),
            'previousPrescriptions' => $previousPrescriptions,
            'previousCount' => $previousPrescriptions['meta']['total'],
            'isAdmitted' => $prescription->patient?->isAdmitted() ?? false,
            'formOptions' => $this->formOptions(
                search: $request->query('q'),
                selectedPatientSlug: $prescription->patient_id,
            ),
        ]);
    }

    /**
     * Show a dedicated print-friendly page for a prescription.
     */
    public function print(Request $request, string $current_team, Prescription $prescription): Response
    {
        $prescription->load(['patient', 'doctor', 'lines.priceList', 'team']);

        return Inertia::render('pharmacy/prescriptions/print', [
            'prescription' => $this->detail($prescription),
            'hospitalName' => $request->user()->currentTeam->name,
        ]);
    }

    /**
     * Show the prescription creation form.
     */
    public function create(Request $request): Response
    {
        $teamId = $request->user()->currentTeam->getKey();
        $selectedPatientId = trim((string) $request->query('patient_id', ''));
        if ($selectedPatientId !== '') {
            validator(['patient_id' => $selectedPatientId], [
                'patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
            ])->validate();
        }

        return Inertia::render('pharmacy/prescriptions/create', [
            'currencySymbol' => DashboardCurrency::symbol(),
            'selectedPatientId' => $selectedPatientId,
            'formOptions' => $this->formOptions(
                search: $request->query('q'),
                selectedPatientSlug: $selectedPatientId,
            ),
        ]);
    }

    /**
     * Store a prescription and its billing entry.
     */
    public function store(Request $request): RedirectResponse
    {
        $teamId = $request->user()->currentTeam->getKey();
        $data = $request->validate([
            'patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.price_list_id' => [
                'required',
                Rule::exists('price_lists', 'id')->where('team_id', $teamId),
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $isPharmacyMedication = PriceList::query()
                        ->whereKey($value)
                        ->where('is_inventory', true)
                        ->whereHas('subCategory.category', fn (Builder $query) => $query->where('name', 'Pharmacy'))
                        ->exists();

                    if (! $isPharmacyMedication) {
                        $fail('Select a medication from the Pharmacy catalog.');
                    }
                },
            ],
            'lines.*.frequency' => ['required', 'numeric', 'min:1'],
            'lines.*.duration' => ['required', 'numeric', 'min:1'],
            'lines.*.dosage' => ['required', 'numeric', 'min:1'],
        ]);

        $prescription = DB::transaction(function () use ($request, $data, $teamId): Prescription {
            $lines = [];
            $total = 0.0;

            foreach ($data['lines'] as $line) {
                $priceList = PriceList::query()->whereKey($line['price_list_id'])->firstOrFail();
                $quantity = (float) $line['frequency'] * (float) $line['duration'] * (float) $line['dosage'];
                $unitPrice = (float) $priceList->price;
                $total += $quantity * $unitPrice;
                $lines[] = [
                    'team_id' => $teamId,
                    'user_id' => $request->user()->getKey(),
                    'patient_id' => $data['patient_id'],
                    'price_list_id' => $priceList->getKey(),
                    'unitPrice' => $unitPrice,
                    'unitCost' => $priceList->unitCost() ?? 0,
                    'frequency' => $line['frequency'],
                    'duration' => $line['duration'],
                    'dosage' => $line['dosage'],
                    'quantity' => $quantity,
                ];
            }

            $prescription = Prescription::create([
                'team_id' => $teamId,
                'patient_id' => $data['patient_id'],
                'doctor_id' => $request->user()->getKey(),
                'total' => $total,
                'status' => 'pending',
            ]);

            foreach ($lines as $line) {
                $prescription->lines()->create($line);
            }

            if ($total > 0) {
                $prescription->billings()->create([
                    'team_id' => $teamId,
                    'patient_id' => $data['patient_id'],
                    'user_id' => $request->user()->getKey(),
                    'total' => $total,
                ]);
                $prescription->update(['status' => 'billed']);
            }

            return $prescription;
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prescription created.']);

        return to_route('pharmacy.prescriptions.show', [
            'current_team' => $request->user()->currentTeam->slug,
            'prescription' => $prescription->getKey(),
        ]);
    }

    /**
     * Update a prescription's lines (frequency, duration, dosage, quantity).
     */
    public function update(Request $request, string $current_team, Prescription $prescription): RedirectResponse
    {
        abort_if($prescription->status === 'refunded', 409, 'This prescription can no longer be edited.');

        $teamId = $request->user()->currentTeam->getKey();

        $data = $request->validate([
            'patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.id' => ['nullable', 'integer', Rule::exists('lines', 'id')->where('team_id', $teamId)],
            'lines.*.price_list_id' => [
                'required',
                Rule::exists('price_lists', 'id')->where('team_id', $teamId),
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $isPharmacyMedication = PriceList::query()
                        ->whereKey($value)
                        ->where('is_inventory', true)
                        ->whereHas('subCategory.category', fn (Builder $query) => $query->where('name', 'Pharmacy'))
                        ->exists();

                    if (! $isPharmacyMedication) {
                        $fail('Select a medication from the Pharmacy catalog.');
                    }
                },
            ],
            'lines.*.frequency' => ['nullable', 'numeric'],
            'lines.*.duration' => ['nullable', 'numeric'],
            'lines.*.dosage' => ['nullable', 'numeric'],
            'lines.*.comment' => ['nullable', 'string'],
            'lines.*.quantity' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($request, $prescription, $data, $teamId): void {
            $prescription->update(['patient_id' => $data['patient_id']]);

            $keptIds = [];
            $newLineIds = [];
            $total = 0.0;
            $newLinesTotal = 0.0;

            foreach ($data['lines'] as $line) {
                $priceList = PriceList::query()->whereKey($line['price_list_id'])->firstOrFail();
                $quantity = (float) $line['quantity'];
                $unitPrice = (float) $priceList->price;
                $lineTotal = $quantity * $unitPrice;
                $total += $lineTotal;

                $attributes = [
                    'price_list_id' => $priceList->getKey(),
                    'unitPrice' => $unitPrice,
                    'unitCost' => $priceList->unitCost() ?? 0,
                    'frequency' => $line['frequency'] ?? null,
                    'duration' => $line['duration'] ?? null,
                    'dosage' => $line['dosage'] ?? null,
                    'comment' => $line['comment'] ?? null,
                    'quantity' => $quantity,
                    'patient_id' => $data['patient_id'],
                ];

                if (! empty($line['id'])) {
                    $existing = $prescription->lines()->whereKey($line['id'])->first();
                    if ($existing) {
                        $existing->update($attributes);
                        $keptIds[] = $existing->getKey();

                        continue;
                    }
                }

                $created = $prescription->lines()->create([
                    ...$attributes,
                    'team_id' => $teamId,
                    'user_id' => $request->user()->getKey(),
                ]);
                $keptIds[] = $created->getKey();
                $newLineIds[] = $created->getKey();
                $newLinesTotal += $lineTotal;
            }

            $prescription->lines()->whereNotIn('id', $keptIds)->delete();

            $prescription->update(['total' => $total]);

            // If prescription is paid or dispensed, create a new billing for only the newly added lines.
            // If prescription is billed, add new lines to the existing billing.
            if (in_array($prescription->status, ['paid', 'dispensed'], true) && ! empty($newLineIds)) {
                $prescription->billings()->create([
                    'team_id' => $teamId,
                    'patient_id' => $data['patient_id'],
                    'user_id' => $request->user()->getKey(),
                    'total' => $newLinesTotal,
                ]);
            } elseif (in_array($prescription->status, ['paid', 'dispensed'], true)) {
                // No new lines added to a paid/dispensed prescription — nothing to bill.
            } elseif ($prescription->status === 'billed') {
                // Update the existing billing with the new total including new lines.
                $billing = $prescription->billings()->first();
                if ($billing) {
                    $billing->update(['total' => $total]);
                }
            } else {
                $billing = $prescription->billings()->first();
                if ($billing) {
                    $billing->update(['total' => $total]);
                    if ($prescription->status === 'pending') {
                        $prescription->update(['status' => 'billed']);
                    }
                } elseif ($total > 0) {
                    $prescription->billings()->create([
                        'team_id' => $teamId,
                        'patient_id' => $data['patient_id'],
                        'user_id' => $request->user()->getKey(),
                        'total' => $total,
                    ]);
                    $prescription->update(['status' => 'billed']);
                }
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prescription updated.']);

        return to_route('pharmacy.prescriptions.show', [
            'current_team' => $request->user()->currentTeam->slug,
            'prescription' => $prescription->getKey(),
        ]);
    }

    /**
     * Refund selected lines of a dispensed prescription and return stock.
     */
    public function refund(Request $request, string $current_team, Prescription $prescription): RedirectResponse
    {
        abort_unless($prescription->status === 'dispensed', 409, 'Only dispensed prescriptions can be refunded.');

        $teamId = $request->user()->currentTeam->getKey();

        $data = $request->validate([
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.refund' => ['required', 'boolean'],
            'lines.*.line_id' => ['required', 'integer', Rule::exists('lines', 'id')->where('team_id', $teamId)],
            'lines.*.quantity' => ['nullable', 'numeric', 'min:0.001'],
        ]);

        /** @var array<int, array<string, mixed>> $lines */
        $lines = $data['lines'];

        $selected = collect($lines)->where('refund', true)->values();

        abort_if($selected->isEmpty(), 422, 'Select at least one drug to refund.');

        DB::transaction(function () use ($request, $prescription, $selected, $teamId): void {
            $receiver = Patient::query()->where('slug', $prescription->patient_id)->firstOrFail();

            $refunded = Prescription::create([
                'team_id' => $teamId,
                'patient_id' => $prescription->patient_id,
                'appointment_id' => $prescription->appointment_id,
                'doctor_id' => $prescription->doctor_id,
                'status' => 'refunded',
                'total' => 0,
            ]);

            $refundTotal = 0.0;

            foreach ($selected as $lineData) {
                $line = $prescription->lines()->whereKey($lineData['line_id'])->first();
                if (! $line) {
                    continue;
                }

                $refundQuantity = (float) ($lineData['quantity'] ?? $line->quantity);

                $refundTotal += $refundQuantity * (float) $line->unitPrice;

                $drugInventory = DrugInventory::query()->where('price_list_id', $line->price_list_id)->first();

                abort_unless($drugInventory, 422, 'The medication does not have a linked drug inventory record.');

                // Use InventoryUsageService to return stock back to drug inventory
                app(InventoryUsageService::class)->return(
                    $drugInventory,
                    quantity: (int) $refundQuantity,
                    stockStatus: 'Returned',
                    patientId: (int) $receiver->getKey(),
                    stockableId: (int) $refunded->getKey(),
                );

                $refunded->lines()->create([
                    'team_id' => $teamId,
                    'price_list_id' => $line->price_list_id,
                    'unitPrice' => $line->unitPrice,
                    'unitCost' => $line->unitCost,
                    'frequency' => $line->frequency,
                    'duration' => $line->duration,
                    'dosage' => $line->dosage,
                    'quantity' => $refundQuantity,
                    'patient_id' => $line->patient_id,
                    'user_id' => $line->user_id,
                    'dispense_status' => 'dispensed',
                ]);
            }

            $refunded->update(['total' => $refundTotal]);

            if ($refundTotal > 0) {
                $refunded->billings()->create([
                    'team_id' => $teamId,
                    'patient_id' => $prescription->patient_id,
                    'user_id' => $request->user()->getKey(),
                    'total' => -1 * $refundTotal,
                    'status' => 'billed',
                ]);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Refund processed successfully.']);

        return to_route('pharmacy.prescriptions.show', [
            'current_team' => $request->user()->currentTeam->slug,
            'prescription' => $prescription->getKey(),
        ]);
    }

    /**
     * Dispense a paid prescription and record its stock movements.
     */
    public function dispense(Request $request, string $current_team, Prescription $prescription): RedirectResponse
    {
        if ($prescription->status !== 'paid') {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Only paid prescriptions can be dispensed.']);

            return to_route('pharmacy.prescriptions.show', [
                'current_team' => $request->user()->currentTeam->slug,
                'prescription' => $prescription->getKey(),
            ]);
        }

        $prescription->load(['lines.priceList.drugInventory', 'patient']);

        $missingStock = $prescription->lines
            ->filter(fn (Line $line): bool => $line->priceList?->drugInventory === null)
            ->map(fn (Line $line): string => $line->priceList->name ?? "Price list #{$line->price_list_id}")
            ->values();

        if ($missingStock->isNotEmpty()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Cannot dispense — no pharmacy stock available for: '.$missingStock->implode(', ')]);

            return to_route('pharmacy.prescriptions.show', [
                'current_team' => $request->user()->currentTeam->slug,
                'prescription' => $prescription->getKey(),
            ]);
        }

        DB::transaction(function () use ($prescription): void {
            $patient = Patient::query()->where('slug', $prescription->patient_id)->firstOrFail();

            foreach ($prescription->lines as $line) {
                /** @var DrugInventory $drugInventory */
                $drugInventory = $line->priceList->drugInventory;

                app(InventoryUsageService::class)->use(
                    $drugInventory,
                    quantity: (int) $line->quantity,
                    stockStatus: 'Dispensed',
                    patientId: (int) $patient->getKey(),
                );

                $line->update(['dispense_status' => 'dispensed']);
            }

            $prescription->update(['status' => 'dispensed']);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prescription dispensed successfully.']);

        return to_route('pharmacy.prescriptions.show', [
            'current_team' => $request->user()->currentTeam->slug,
            'prescription' => $prescription->getKey(),
        ]);
    }

    /**
     * Dispense newly added lines of a dispensed prescription whose billing has been paid.
     * Only lines added after the original billing (new lines) are dispensed.
     */
    public function dispenseNewLines(Request $request, string $current_team, Prescription $prescription): RedirectResponse
    {
        if ($prescription->status !== 'dispensed') {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Only dispensed prescriptions can have new lines dispensed.']);

            return to_route('pharmacy.prescriptions.show', [
                'current_team' => $request->user()->currentTeam->slug,
                'prescription' => $prescription->getKey(),
            ]);
        }

        $prescription->load(['lines.priceList', 'patient', 'billings']);

        // Verify there's a paid billing that is NOT the first (original) billing
        $firstBillingId = $prescription->billings->first()?->getKey();
        $hasPaidNewBilling = $prescription->billings->contains(fn (Billing $billing) => $billing->getKey() !== $firstBillingId && $billing->status === 'paid');

        if (! $hasPaidNewBilling) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'There are no new paid lines to dispense.']);

            return to_route('pharmacy.prescriptions.show', [
                'current_team' => $request->user()->currentTeam->slug,
                'prescription' => $prescription->getKey(),
            ]);
        }

        // Only dispense lines that are not yet dispensed (dispense_status is still 'pending')
        $pendingLines = $prescription->lines->filter(fn (Line $line) => $line->dispense_status !== 'dispensed');

        if ($pendingLines->isEmpty()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'There are no new paid lines to dispense.']);

            return to_route('pharmacy.prescriptions.show', [
                'current_team' => $request->user()->currentTeam->slug,
                'prescription' => $prescription->getKey(),
            ]);
        }

        // Check for missing stock
        $missingStock = $pendingLines
            ->filter(fn (Line $line) => DrugInventory::query()->where('price_list_id', $line->price_list_id)->doesntExist())
            ->map(fn (Line $line) => $line->priceList?->name ?? "Price list #{$line->price_list_id}")
            ->values();

        if ($missingStock->isNotEmpty()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Cannot dispense — no pharmacy stock available for: '.$missingStock->implode(', ')]);

            return to_route('pharmacy.prescriptions.show', [
                'current_team' => $request->user()->currentTeam->slug,
                'prescription' => $prescription->getKey(),
            ]);
        }

        DB::transaction(function () use ($prescription, $pendingLines): void {
            $patient = Patient::query()->where('slug', $prescription->patient_id)->firstOrFail();

            foreach ($pendingLines as $line) {
                $drugInventory = DrugInventory::query()->where('price_list_id', $line->price_list_id)->first();

                if ($drugInventory === null) {
                    continue;
                }

                app(InventoryUsageService::class)->use(
                    $drugInventory,
                    quantity: (int) $line->quantity,
                    stockStatus: 'Dispensed',
                    patientId: (int) $patient->getKey(),
                );

                $line->update(['dispense_status' => 'dispensed']);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'New lines dispensed successfully.']);

        return to_route('pharmacy.prescriptions.show', [
            'current_team' => $request->user()->currentTeam->slug,
            'prescription' => $prescription->getKey(),
        ]);
    }

    /**
     * Delete a prescription that has not been paid, dispensed, or refunded.
     */
    public function destroy(Request $request, string $current_team, Prescription $prescription): RedirectResponse
    {
        abort_if(in_array($prescription->status, ['paid', 'dispensed', 'refunded'], true), 409, 'This prescription can no longer be deleted.');

        DB::transaction(function () use ($prescription): void {
            $prescription->lines()->delete();
            $prescription->billings()->delete();
            $prescription->delete();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prescription deleted.']);

        return to_route('pharmacy.prescriptions.index', $request->user()->currentTeam->slug);
    }

    /**
     * Delete multiple deletable prescriptions.
     */
    public function bulkDestroy(Request $request): RedirectResponse
    {
        $teamId = $request->user()->currentTeam->getKey();
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', Rule::exists('prescriptions', 'id')->where('team_id', $teamId)],
        ]);

        $prescriptions = Prescription::query()
            ->whereIn('id', $data['ids'])
            ->whereNotIn('status', ['paid', 'dispensed', 'refunded'])
            ->get();

        DB::transaction(function () use ($prescriptions): void {
            foreach ($prescriptions as $prescription) {
                $prescription->lines()->delete();
                $prescription->billings()->delete();
                $prescription->delete();
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => $prescriptions->count().' prescription(s) deleted.']);

        return to_route('pharmacy.prescriptions.index', $request->user()->currentTeam->slug);
    }

    /**
     * Paginated summary of the patient's other prescriptions (newest first),
     * for the history tab on show and the history card on edit. Team-scoped
     * by the model's global scope; drug lines are included for the displayed
     * page only so the edit card can expand a previous prescription.
     *
     * @return array{data: array<int, array<string, mixed>>, meta: array{currentPage: int, lastPage: int, perPage: int, total: int}}
     */
    private function previousPrescriptions(Request $request, Prescription $current): array
    {
        $perPage = in_array((int) $request->query('history_per_page', 15), [10, 15, 25, 50], true)
            ? (int) $request->query('history_per_page', 15)
            : 15;

        $paginator = Prescription::query()
            ->with(['doctor', 'lines.priceList'])
            ->withCount('lines')
            ->where('patient_id', $current->patient_id)
            ->whereKeyNot($current->getKey())
            ->latest()
            ->paginate($perPage, ['*'], 'history_page')
            ->withQueryString();

        return [
            'data' => collect($paginator->items())
                ->map(fn (Prescription $prescription) => [
                    'id' => $prescription->getKey(),
                    'patientSlug' => $prescription->patient_id,
                    'doctorName' => $prescription->doctor?->name,
                    'total' => (float) $prescription->total,
                    'status' => $prescription->status,
                    'linesCount' => $prescription->lines_count,
                    'createdAt' => $prescription->created_at?->toIso8601String(),
                    'lines' => $prescription->lines->map(fn (Line $line) => [
                        'id' => $line->getKey(),
                        'name' => $line->priceList?->name,
                        'frequency' => $line->frequency !== null ? (float) $line->frequency : null,
                        'duration' => $line->duration !== null ? (float) $line->duration : null,
                        'dosage' => $line->dosage !== null ? (float) $line->dosage : null,
                        'comment' => $line->comment,
                        'quantity' => (float) $line->quantity,
                    ])->values(),
                ])
                ->values()
                ->all(),
            'meta' => [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ];
    }

    /**
     * Present a prescription row for the list.
     *
     * @return array<string, mixed>
     */
    private function present(Prescription $prescription): array
    {
        return [
            'id' => $prescription->getKey(),
            'patientSlug' => $prescription->patient_id,
            'patientName' => $prescription->patient?->fullName,
            'doctorName' => $prescription->doctor?->name,
            'total' => (float) $prescription->total,
            'status' => $prescription->status,
            'linesCount' => $prescription->lines_count ?? $prescription->lines()->count(),
            'createdAt' => $prescription->created_at?->toIso8601String(),
            'isAdmitted' => $prescription->patient?->isAdmitted() ?? false,
        ];
    }

    /**
     * Present a prescription with its lines and billings.
     *
     * @return array<string, mixed>
     */
    private function detail(Prescription $prescription): array
    {
        return [
            ...$this->present($prescription),
            'patientGender' => $prescription->patient?->gender,
            'patientAge' => $prescription->patient?->age,
            'patientBirthDate' => $prescription->patient?->birth_date?->toIso8601String(),
            'lines' => $prescription->lines->map(fn (Line $line) => [
                'id' => $line->getKey(),
                'priceListId' => $line->price_list_id,
                'name' => $line->priceList?->name,
                'unitPrice' => (float) $line->unitPrice,
                'unitCost' => (float) $line->unitCost,
                'frequency' => $line->frequency !== null ? (float) $line->frequency : null,
                'duration' => $line->duration !== null ? (float) $line->duration : null,
                'dosage' => $line->dosage !== null ? (float) $line->dosage : null,
                'comment' => $line->comment,
                'quantity' => (float) $line->quantity,
                'totalPrice' => (float) $line->totalPrice,
                'paid' => (bool) $line->paid,
                'dispenseStatus' => $line->dispense_status,
            ])->values(),
            'billings' => $prescription->billings->map(fn (Billing $billing) => [
                'id' => $billing->getKey(),
                'total' => (float) $billing->total,
                'status' => $billing->status,
            ])->values(),
            'canEdit' => ! in_array($prescription->status, ['refunded'], true),
            'canRefund' => $prescription->status === 'dispensed',
            'canDispense' => $prescription->status === 'paid',
            'canDispenseNewLines' => $this->hasNewPendingLines($prescription),
            'canDelete' => ! in_array($prescription->status, ['paid', 'dispensed', 'refunded'], true),
        ];
    }

    /**
     * Check if the prescription has new lines with a paid billing that are not yet dispensed.
     */
    private function hasNewPendingLines(Prescription $prescription): bool
    {
        if ($prescription->status !== 'dispensed') {
            return false;
        }

        // Check if there's a paid billing that is NOT the first (original) billing
        $firstBillingId = $prescription->billings->first()?->getKey();
        $hasPaidNewBilling = $prescription->billings->contains(fn (Billing $billing) => $billing->getKey() !== $firstBillingId && $billing->status === 'paid');

        if (! $hasPaidNewBilling) {
            return false;
        }

        // Check if there are lines not yet dispensed
        return $prescription->lines->contains(fn (Line $line) => $line->dispense_status !== 'dispensed');
    }

    /**
     * Pharmacy catalog items available for prescribing.
     *
     * @return Collection<int, array<string, mixed>>
     */
    private function pharmacyPriceLists(): Collection
    {
        return PriceList::query()
            ->whereHas('subCategory.category', fn (Builder $query) => $query->where('name', 'Pharmacy'))
            ->whereHas('drugInventories', fn (Builder $q) => $q->where('quantity', '>', 1))
            ->with('drugInventories.drugForm')
            ->orderBy('name')
            ->get()
            ->map(fn (PriceList $priceList) => [
                'id' => $priceList->getKey(),
                'name' => $priceList->name,
                'price' => (float) $priceList->price,
                'drugForm' => $priceList->drugInventories->first()?->drugForm?->name,
            ]);
    }

    /**
     * Options used by the prescription create and edit forms.
     *
     * @return array{patients: Collection<int, array<string, mixed>>, priceLists: Collection<int, array<string, mixed>>}
     */
    private function formOptions(?string $search = null, ?string $selectedPatientSlug = null): array
    {
        return [
            'patients' => $this->patientOptions($search, $selectedPatientSlug),
            'priceLists' => $this->pharmacyPriceLists(),
        ];
    }

    /**
     * Patients that may be prescribed to, filtered by a search term.
     *
     * Only a bounded list is returned because the roster may hold tens of
     * thousands of patients. The currently selected patient is always kept so
     * the form never loses the value it was opened with.
     *
     * @return Collection<int, array<string, mixed>>
     */
    private function patientOptions(?string $search = null, ?string $selectedPatientSlug = null): Collection
    {
        $term = trim((string) $search);
        $selectedPatientSlug = trim((string) $selectedPatientSlug);

        $patients = Patient::query()
            ->when($term !== '', function (Builder $query) use ($term): void {
                $like = '%'.$term.'%';
                $query->where(function (Builder $query) use ($like): void {
                    $query->where('slug', 'like', $like)
                        ->orWhere('fullName', 'like', $like)
                        ->orWhere('firstName', 'like', $like)
                        ->orWhere('lastName', 'like', $like);
                });
            })
            ->orderBy('fullName')
            ->limit(self::PATIENT_OPTION_LIMIT)
            ->get(['slug', 'firstName', 'middleName', 'lastName', 'fullName']);

        if ($selectedPatientSlug !== '' && ! $patients->contains('slug', $selectedPatientSlug)) {
            $selected = Patient::query()
                ->where('slug', $selectedPatientSlug)
                ->first(['slug', 'firstName', 'middleName', 'lastName', 'fullName']);

            if ($selected) {
                $patients->push($selected);
            }
        }

        return $patients
            ->map(fn (Patient $patient) => [
                'id' => $patient->slug,
                'name' => trim($patient->slug.' '.$patient->fullName),
            ])
            ->values();
    }

    /**
     * Search all patients by name or slug.
     */
    public function searchPatients(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('q', ''));

        $patients = Patient::query()
            ->when($search !== '', function (Builder $q) use ($search): void {
                $q->where(function (Builder $inner) use ($search): void {
                    $inner->where('slug', 'like', "%{$search}%")
                        ->orWhere('firstName', 'like', "%{$search}%")
                        ->orWhere('lastName', 'like', "%{$search}%")
                        ->orWhere('fullName', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('mobile', 'like', "%{$search}%");
                });
            })
            ->orderBy('slug')
            ->limit(50)
            ->with('category')
            ->get(['slug', 'fullName', 'gender', 'birthDate', 'category_id'])
            ->map(fn (Patient $patient) => [
                'slug' => $patient->slug,
                'label' => "{$patient->slug} - {$patient->fullName}",
                'gender' => $patient->gender,
                'age' => $patient->age,
                'category' => $patient->category?->name,
            ])->values();

        return response()->json($patients);
    }
}
