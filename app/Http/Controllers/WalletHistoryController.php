<?php

namespace App\Http\Controllers;

use App\Models\Billing;
use App\Models\Coupon;
use App\Models\Line;
use App\Models\Method;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\PriceList;
use App\Models\WalletHistory;
use App\Service\DashboardCurrency;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class WalletHistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $fromValue = $this->parseDate($request->query('from'));
        $toValue = $this->parseDate($request->query('to'));

        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'from' => $fromValue ? Carbon::parse($fromValue)->toDateString() : Carbon::today()->toDateString(),
            'to' => $toValue ? Carbon::parse($toValue)->toDateString() : Carbon::today()->toDateString(),
            'perPage' => in_array((int) $request->query('perPage', 25), [10, 25, 50, 100], true) ? (int) $request->query('perPage', 25) : 25,
        ];
        $teamId = $request->user()->currentTeam->getKey();

        // Search query bypasses date filtering so it searches across all dates
        $isSearching = $filters['q'] !== '';

        $fromDateTime = Carbon::parse($filters['from'])->startOfDay()->toDateTimeString();
        $toDateTime = Carbon::parse($filters['to'])->endOfDay()->toDateTimeString();

        $hasDateFilter = ! $isSearching;

        $query = WalletHistory::query()
            ->when($filters['q'] !== '', fn (Builder $builder) => $builder->where(fn (Builder $builder) => $builder
                ->where('patient_id', 'like', '%'.$filters['q'].'%')
                ->orWhereHas('patient', fn (Builder $patient) => $patient->where('fullName', 'like', '%'.$filters['q'].'%'))
                ->orWhereHas('user', fn (Builder $user) => $user->where('name', 'like', '%'.$filters['q'].'%'))))
            ->when($hasDateFilter, function (Builder $builder) use ($fromDateTime, $toDateTime): void {
                $builder->where('created_at', '>=', $fromDateTime)
                    ->where('created_at', '<=', $toDateTime);
            });

        $stats = [
            'total_credit' => (float) $query->sum('credit'),
            'total_debit' => (float) $query->sum('debit'),
            'total_count' => (int) $query->count(),
            'net_balance' => (float) $query->sum('credit') - (float) $query->sum('debit'),
        ];

        $rows = WalletHistory::query()
            ->with(['patient', 'user', 'method', 'team', 'lines.priceList', 'billing.payments.method', 'payment.billing.billable'])
            ->when($filters['q'] !== '', fn (Builder $builder) => $builder->where(fn (Builder $builder) => $builder
                ->where('patient_id', 'like', '%'.$filters['q'].'%')
                ->orWhereHas('patient', fn (Builder $patient) => $patient->where('fullName', 'like', '%'.$filters['q'].'%'))
                ->orWhereHas('user', fn (Builder $user) => $user->where('name', 'like', '%'.$filters['q'].'%'))))
            ->when($hasDateFilter, function (Builder $builder) use ($fromDateTime, $toDateTime): void {
                $builder->where('created_at', '>=', $fromDateTime)
                    ->where('created_at', '<=', $toDateTime);
            })
            ->latest()
            ->paginate($filters['perPage'])
            ->withQueryString()
            ->through(fn (WalletHistory $history) => $this->serialize($history, $history->billing));

        return Inertia::render('finance/wallet-history/index', [
            'histories' => $rows,
            'stats' => $stats,
            'methods' => Method::query()->where('name', '!=', 'Wallet')->orderBy('name')->limit(100)->get(['id', 'name']),
            'coupons' => Coupon::query()
                ->where('team_id', $teamId)
                ->where('is_active', true)
                ->get(['id', 'code', 'type', 'value', 'fund_type', 'patient_id'])
                ->map(fn (Coupon $coupon) => [
                    'id' => $coupon->id,
                    'code' => $coupon->code,
                    'type' => $coupon->type,
                    'value' => (float) $coupon->value,
                    'balance' => (float) $coupon->value,
                    'fundType' => $coupon->fund_type,
                    'patientId' => $coupon->patient_id,
                ]),
            'filters' => $filters,
            'canSetWalletBalance' => $request->user()?->can('adjust wallet') ?? false,
        ]);
    }

    /**
     * Search patients by name or slug for the current team.
     */
    public function searchPatients(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('q', ''));

        $patients = Patient::query()
            ->where('team_id', $request->user()->currentTeam->getKey())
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
            ->get(['slug', 'fullName', 'wallet'])
            ->map(fn (Patient $patient) => [
                'slug' => $patient->slug,
                'label' => "{$patient->slug} - {$patient->fullName}",
                'wallet' => (float) ($patient->wallet ?? 0),
            ])->values();

        return response()->json($patients);
    }

    /**
     * Search patients with negative wallet balance by hospital no or full name.
     */
    public function searchNegativeBalancePatients(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('q', ''));

        $patients = Patient::query()
            ->where('team_id', $request->user()->currentTeam->getKey())
            ->where('wallet', '<', 0)
            ->when($search !== '', function (Builder $q) use ($search): void {
                $q->where(function (Builder $inner) use ($search): void {
                    $inner->where('slug', 'like', "%{$search}%")
                        ->orWhere('fullName', 'like', "%{$search}%");
                });
            })
            ->orderBy('slug')
            ->limit(50)
            ->get(['slug', 'fullName', 'wallet'])
            ->map(fn (Patient $patient) => [
                'slug' => $patient->slug,
                'label' => "{$patient->slug} - {$patient->fullName}",
                'wallet' => (float) ($patient->wallet ?? 0),
            ])->values();

        return response()->json($patients);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $teamId = $request->user()->currentTeam->getKey();
        $userId = $request->user()->getKey();

        $walletHistory = DB::transaction(function () use ($data, $teamId, $userId): WalletHistory {
            $patientId = $data['patient_id'];
            $depositPriceList = PriceList::withoutGlobalScope('team')
                ->where('name', 'Deposit')
                ->whereNull('deleted_at')
                ->first();

            $creditTotal = 0.0;
            $debitTotal = 0.0;
            $paymentTotal = 0.0;
            $methodIds = [];
            $paymentRows = [];
            $otherPatientDebits = [];

            foreach ($data['payments'] as $row) {
                $method = Method::query()->whereKey($row['method_id'])->firstOrFail();
                $amount = round((float) ($row['amount'] ?? 0), 2);
                $methodIds[] = $method->getKey();

                if ($method->name === 'Wallet') {
                    $walletDebit = round((float) ($row['wallet_debit'] ?? $amount), 2);
                    $walletPatientId = $row['wallet_patient_id'] ?? $patientId;

                    $paymentRows[] = [
                        'method' => $method,
                        'patient_id' => $walletPatientId,
                        'columns' => ['wallet' => $walletDebit],
                        'coupon' => null,
                    ];

                    $paymentTotal += $walletDebit;

                    if ($walletPatientId === $patientId) {
                        $debitTotal += $walletDebit;
                    } else {
                        // A wallet debit for another patient needs its own ledger row.
                        $otherPatientDebits[] = [
                            'patient_id' => $walletPatientId,
                            'method_id' => $method->getKey(),
                            'debit' => $walletDebit,
                        ];
                    }

                    continue;
                }

                $credit = match ($method->name) {
                    'Discount' => round((float) ($row['discount_amount'] ?? $amount), 2),
                    'Mercy Fund', 'Infant Formula' => round((float) ($row['coupon_discount_amount'] ?? $amount), 2),
                    default => $amount,
                };

                $paymentColumns = match ($method->name) {
                    'Discount' => [
                        'discount_percentage' => (int) ($row['discount_percentage'] ?? 0),
                        'discount_amount' => $credit,
                    ],
                    'Mercy Fund' => ['mercy_fund' => $credit],
                    'Infant Formula' => ['infant_formula' => $credit],
                    default => ['amount' => $credit],
                };

                $coupon = null;

                if (($row['coupon_id'] ?? null) && $credit > 0
                    && in_array($method->name, ['Mercy Fund', 'Infant Formula'], true)) {
                    $coupon = [
                        'coupon_id' => $row['coupon_id'],
                        'discount_amount' => $credit,
                    ];
                }

                $paymentRows[] = [
                    'method' => $method,
                    'patient_id' => $patientId,
                    'columns' => $paymentColumns,
                    'coupon' => $coupon,
                ];

                $creditTotal += $credit;
                $paymentTotal += $credit;
            }

            // One wallet transaction, with every payment method hanging off it.
            $walletHistory = WalletHistory::create([
                'team_id' => $teamId,
                'patient_id' => $patientId,
                'user_id' => $userId,
                'method_id' => $methodIds[0],
                'credit' => $creditTotal,
                'debit' => $debitTotal,
            ]);

            $billing = Billing::create([
                'team_id' => $teamId,
                'patient_id' => $patientId,
                'user_id' => $userId,
                'billable_type' => WalletHistory::class,
                'billable_id' => $walletHistory->getKey(),
                'total' => $paymentTotal,
                'status' => 'paid',
            ]);

            foreach ($paymentRows as $paymentRow) {
                $payment = Payment::create([
                    'team_id' => $teamId,
                    'patient_id' => $paymentRow['patient_id'],
                    'user_id' => $userId,
                    'billing_id' => $billing->getKey(),
                    'method_id' => $paymentRow['method']->getKey(),
                    ...$paymentRow['columns'],
                ]);

                if ($paymentRow['coupon'] !== null) {
                    $payment->couponUsage()->create([
                        ...$paymentRow['coupon'],
                        'user_id' => $userId,
                    ]);
                }
            }

            // Wallet debits for another patient still need their own wallet ledger row.
            foreach ($otherPatientDebits as $debitRow) {
                WalletHistory::create([
                    'team_id' => $teamId,
                    'patient_id' => $debitRow['patient_id'],
                    'user_id' => $userId,
                    'method_id' => $debitRow['method_id'],
                    'debit' => $debitRow['debit'],
                ]);
            }

            if ($depositPriceList) {
                Line::create([
                    'team_id' => $teamId,
                    'patient_id' => $patientId,
                    'price_list_id' => $depositPriceList->id,
                    'unitPrice' => $paymentTotal,
                    'quantity' => 1,
                    'paid' => true,
                    'lineable_type' => WalletHistory::class,
                    'lineable_id' => $walletHistory->getKey(),
                ]);
            }

            return $walletHistory;
        });

        return to_route('finance.wallet-history.show', [
            'current_team' => $request->user()->currentTeam->slug,
            'wallet_history' => $walletHistory->id,
        ]);
    }

    public function show(Request $request, string $current_team, WalletHistory $wallet_history): Response
    {
        $wallet_history->load([
            'patient',
            'user',
            'method',
            'team',
            'lines.priceList',
            'billing.payments.method',
            'payment.billing',
        ]);

        return Inertia::render('finance/wallet-history/show', [
            'history' => $this->serialize($wallet_history, $wallet_history->billing),
        ]);
    }

    /**
     * Show everything recorded about one wallet transaction: the wallet it
     * moved, the patient the billing was raised for, the line items and who
     * paid.
     */
    public function details(Request $request, string $current_team, WalletHistory $wallet_history): Response
    {
        $wallet_history->load([
            'patient',
            'user',
            'method',
            'team',
            'lines.priceList',
            'billing.patient',
            'billing.payments.method',
            'billing.payments.user',
            'payment.billing.patient',
            'payment.billing.payments.method',
            'payment.billing.payments.user',
        ]);

        return Inertia::render('finance/wallet-history/details', [
            'currencySymbol' => DashboardCurrency::symbol(),
            'history' => $this->detailsPayload($wallet_history),
        ]);
    }

    public function destroy(Request $request, string $current_team, WalletHistory $wallet_history): RedirectResponse
    {
        $wallet_history->delete();

        return to_route('finance.wallet-history.index', $request->user()->currentTeam->slug);
    }

    public function update(Request $request, string $current_team, WalletHistory $wallet_history): RedirectResponse
    {
        $data = $this->validated($request);
        $methodId = $data['method_id'] ?? $data['payments'][0]['method_id'] ?? $wallet_history->method_id;

        $wallet_history->update([
            'patient_id' => $data['patient_id'],
            'method_id' => $methodId,
            'credit' => $data['credit'],
            'debit' => $data['debit'],
        ]);

        return to_route('finance.wallet-history.index', $request->user()->currentTeam->slug);
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $teamId = $request->user()->currentTeam->getKey();
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', Rule::exists('wallet_histories', 'id')->where('team_id', $teamId)],
        ]);
        WalletHistory::query()->whereIn('id', $data['ids'])->delete();

        return to_route('finance.wallet-history.index', $request->user()->currentTeam->slug);
    }

    /**
     * Transfer wallet balance from one patient to another.
     *
     * This does not create billing, payment, or line records.
     */
    public function transfer(Request $request): RedirectResponse
    {
        $teamId = $request->user()->currentTeam->getKey();
        $userId = $request->user()->getKey();
        $data = $request->validate([
            'from_patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
            'to_patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
        ]);

        $fromPatient = Patient::query()->where('slug', $data['from_patient_id'])->where('team_id', $teamId)->firstOrFail();
        $toPatient = Patient::query()->where('slug', $data['to_patient_id'])->where('team_id', $teamId)->firstOrFail();

        if ($fromPatient->id === $toPatient->id) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Please choose two different patients for the transfer.']);

            return back();
        }

        $transferAmount = abs((float) $fromPatient->wallet);

        if ($transferAmount <= 0) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'The selected patient has no balance to transfer.']);

            return back();
        }

        // Ensure a "Transfer" method exists for this team
        $transferMethod = Method::firstOrCreate(
            ['team_id' => $teamId, 'name' => 'Transfer'],
            ['name' => 'Transfer'],
        );

        DB::transaction(function () use ($fromPatient, $toPatient, $transferAmount, $teamId, $userId, $transferMethod): void {
            // Set the source patient's wallet to 0
            $fromPatient->update(['wallet' => 0]);

            // Add the transfer amount to the target patient's wallet (makes it more negative)
            $toPatient->decrement('wallet', $transferAmount);

            // Create wallet history records without triggering the observer,
            // since wallet balances are already updated manually above
            WalletHistory::withoutEvents(function () use ($fromPatient, $toPatient, $teamId, $userId, $transferMethod, $transferAmount): void {
                // Create wallet history record for the source patient (credit - balance leaving)
                WalletHistory::create([
                    'team_id' => $teamId,
                    'patient_id' => $fromPatient->slug,
                    'user_id' => $userId,
                    'method_id' => $transferMethod->id,
                    'credit' => $transferAmount,
                ]);

                // Create wallet history record for the target patient (debit - negative balance added)
                WalletHistory::create([
                    'team_id' => $teamId,
                    'patient_id' => $toPatient->slug,
                    'user_id' => $userId,
                    'method_id' => $transferMethod->id,
                    'debit' => $transferAmount,
                ]);
            });
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Wallet balance transferred successfully.']);

        return to_route('finance.wallet-history.index', $request->user()->currentTeam->slug);
    }

    /**
     * Set a patient's wallet balance to an exact amount.
     *
     * Restricted to users with the "adjust wallet" permission. The
     * difference between the current and target balances is recorded as
     * a single Adjustment wallet history row, without billing, payment,
     * or line records (like a transfer).
     */
    public function setBalance(Request $request): RedirectResponse
    {
        abort_unless($request->user()?->can('adjust wallet'), 403);

        $teamId = $request->user()->currentTeam->getKey();
        $userId = $request->user()->getKey();
        $data = $request->validate([
            'patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
            'wallet' => ['required', 'numeric'],
        ]);

        $adjustmentMethod = $this->adjustmentMethod($teamId);

        $applied = DB::transaction(fn (): bool => $this->applyExactBalance(
            patientSlug: $data['patient_id'],
            targetBalance: round((float) $data['wallet'], 2),
            teamId: $teamId,
            userId: $userId,
            adjustmentMethod: $adjustmentMethod,
        ));

        if (! $applied) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'The wallet balance is already set to that amount.']);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Wallet balance set successfully.']);

        return to_route('finance.wallet-history.index', $request->user()->currentTeam->slug);
    }

    /**
     * Set exact wallet balances for several patients at once.
     *
     * Each wallet gets its own exact amount; wallets already at the
     * requested amount are skipped without a ledger row. Restricted to
     * users with the "adjust wallet" permission, like setBalance().
     */
    public function setBalanceBulk(Request $request): RedirectResponse
    {
        abort_unless($request->user()?->can('adjust wallet'), 403);

        $teamId = $request->user()->currentTeam->getKey();
        $userId = $request->user()->getKey();
        $data = $request->validate([
            'wallets' => ['required', 'array', 'min:1', 'max:100'],
            'wallets.*.patient_id' => [
                'required',
                'string',
                'distinct',
                Rule::exists('patients', 'slug')->where('team_id', $teamId),
            ],
            'wallets.*.wallet' => ['required', 'numeric'],
        ]);

        $adjustmentMethod = $this->adjustmentMethod($teamId);

        [$applied, $skipped] = DB::transaction(function () use ($data, $teamId, $userId, $adjustmentMethod): array {
            $applied = 0;
            $skipped = 0;

            foreach ($data['wallets'] as $wallet) {
                if ($this->applyExactBalance(
                    patientSlug: $wallet['patient_id'],
                    targetBalance: round((float) $wallet['wallet'], 2),
                    teamId: $teamId,
                    userId: $userId,
                    adjustmentMethod: $adjustmentMethod,
                )) {
                    $applied++;
                } else {
                    $skipped++;
                }
            }

            return [$applied, $skipped];
        });

        if ($applied === 0) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'All of the selected wallets are already set to the requested amounts.']);

            return back();
        }

        $message = $applied === 1
            ? 'Wallet balance set for 1 patient.'
            : "Wallet balances set for {$applied} patients.";

        if ($skipped > 0) {
            $message .= " {$skipped} already at the requested amount and skipped.";
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return to_route('finance.wallet-history.index', $request->user()->currentTeam->slug);
    }

    /**
     * Ensure an "Adjustment" method exists for this team.
     */
    private function adjustmentMethod(int $teamId): Method
    {
        return Method::firstOrCreate(
            ['team_id' => $teamId, 'name' => 'Adjustment'],
            ['name' => 'Adjustment'],
        );
    }

    /**
     * Set one patient's wallet to the exact target balance and record the
     * difference as an Adjustment ledger row.
     *
     * Returns false when the balance is already at the target, in which
     * case nothing is recorded. Must be called inside a transaction.
     */
    private function applyExactBalance(string $patientSlug, float $targetBalance, int $teamId, int $userId, Method $adjustmentMethod): bool
    {
        $patient = Patient::query()
            ->where('slug', $patientSlug)
            ->where('team_id', $teamId)
            ->lockForUpdate()
            ->firstOrFail();

        $adjustment = round($targetBalance - (float) $patient->wallet, 2);

        if ($adjustment === 0.0) {
            return false;
        }

        $patient->update(['wallet' => $targetBalance]);

        // Create the wallet history record for the difference without
        // triggering the observer, since the balance is set directly above.
        WalletHistory::withoutEvents(function () use ($adjustment, $patient, $teamId, $userId, $adjustmentMethod): void {
            WalletHistory::create([
                'team_id' => $teamId,
                'patient_id' => $patient->slug,
                'user_id' => $userId,
                'method_id' => $adjustmentMethod->id,
                'credit' => $adjustment > 0 ? $adjustment : 0,
                'debit' => $adjustment < 0 ? abs($adjustment) : 0,
            ]);
        });

        return true;
    }

    /**
     * @return array{patient_id: string, payments: array<int, array<string, mixed>>}
     */
    private function validated(Request $request): array
    {
        $teamId = $request->user()->currentTeam->getKey();

        $commonRules = [
            'patient_id' => ['required', 'string', Rule::exists('patients', 'slug')->where('team_id', $teamId)],
        ];

        if ($request->has('payments')) {
            $data = $request->validate([
                ...$commonRules,
                'payments' => ['required', 'array', 'min:1'],
                'payments.*.method_id' => ['required', 'integer', Rule::exists(Method::class, 'id')->where('team_id', $teamId)],
                'payments.*.amount' => ['nullable', 'numeric', 'min:0'],
                'payments.*.discount_percentage' => ['nullable', 'integer', 'min:0', 'max:100'],
                'payments.*.discount_amount' => ['nullable', 'numeric', 'min:0'],
                'payments.*.coupon_id' => [
                    'nullable',
                    'integer',
                    Rule::exists(Coupon::class, 'id')->where(fn ($query) => $query->where('team_id', $teamId)),
                ],
                'payments.*.coupon_discount_amount' => ['nullable', 'numeric', 'min:0'],
                'payments.*.wallet_debit' => ['nullable', 'numeric', 'min:0'],
                'payments.*.wallet_patient_id' => [
                    'nullable',
                    'string',
                    Rule::exists('patients', 'slug')->where('team_id', $teamId),
                ],
            ], [
                'payments.required' => 'Please add at least one payment method.',
                'payments.min' => 'Please add at least one payment method.',
                'payments.*.method_id.required' => 'Please select a method for each payment row.',
            ]);
        } else {
            // Backward-compatible single-payment payload.
            $data = $request->validate([
                ...$commonRules,
                'method_id' => ['required', 'integer', Rule::exists(Method::class, 'id')->where('team_id', $teamId)],
                'credit' => ['nullable', 'numeric', 'min:0'],
                'debit' => ['nullable', 'numeric', 'min:0'],
                'discount_percentage' => ['nullable', 'integer', 'min:0', 'max:100'],
                'discount_amount' => ['nullable', 'numeric', 'min:0'],
                'coupon_id' => [
                    'nullable',
                    'integer',
                    Rule::exists(Coupon::class, 'id')->where(fn ($query) => $query->where('team_id', $teamId)),
                ],
                'coupon_discount_amount' => ['nullable', 'numeric', 'min:0'],
                'wallet_debit' => ['nullable', 'numeric', 'min:0'],
                'wallet_patient_id' => [
                    'nullable',
                    'string',
                    Rule::exists('patients', 'slug')->where('team_id', $teamId),
                ],
            ]);

            $data['payments'] = [[
                'method_id' => $data['method_id'],
                'amount' => ($data['credit'] ?? 0) ?: ($data['debit'] ?? 0),
                'discount_percentage' => $data['discount_percentage'] ?? 0,
                'discount_amount' => $data['discount_amount'] ?? ($data['credit'] ?? 0),
                'coupon_id' => $data['coupon_id'] ?? null,
                'coupon_discount_amount' => $data['coupon_discount_amount'] ?? ($data['credit'] ?? 0),
                'wallet_debit' => $data['wallet_debit'] ?? ($data['debit'] ?? 0),
                'wallet_patient_id' => $data['wallet_patient_id'] ?? null,
            ]];
        }

        foreach ($data['payments'] as $index => $row) {
            $method = Method::query()->whereKey($row['method_id'])->firstOrFail();
            $amount = (float) ($row['amount'] ?? 0);
            $walletDebit = (float) ($row['wallet_debit'] ?? $amount);
            $discountAmount = (float) ($row['discount_amount'] ?? $amount);
            $couponAmount = (float) ($row['coupon_discount_amount'] ?? $amount);
            $effectiveAmount = match ($method->name) {
                'Wallet' => $walletDebit,
                'Discount' => $discountAmount,
                'Mercy Fund', 'Infant Formula' => $couponAmount,
                default => $amount,
            };

            if ($effectiveAmount <= 0) {
                throw ValidationException::withMessages([
                    'payments.'.$index.'.amount' => $method->name === 'Wallet'
                        ? 'Choose a positive withdrawal amount.'
                        : 'Choose a positive deposit amount.',
                ]);
            }
        }

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function serialize(WalletHistory $history, ?Billing $billing = null): array
    {
        $billableType = $history->payment?->billing?->billable_type;

        $payments = $billing?->payments
            ->map(fn (Payment $payment): array => [
                'id' => $payment->getKey(),
                'patientId' => $payment->patient_id,
                'methodName' => $payment->method?->name,
                'credit' => $payment->method?->name === 'Wallet' ? 0.0 : $this->paymentAmount($payment),
                'debit' => $payment->method?->name === 'Wallet' ? $this->paymentAmount($payment) : 0.0,
            ])
            ->values();

        // Older wallet transactions have no payments attached to their billing,
        // so fall back to the single method stored on the history itself.
        if ($payments === null || $payments->isEmpty()) {
            $payments = collect([[
                'id' => $history->getKey(),
                'patientId' => $history->patient_id,
                'methodName' => $history->method?->name,
                'credit' => (float) $history->credit,
                'debit' => (float) $history->debit,
            ]]);
        }

        $methodName = $payments
            ->pluck('methodName')
            ->filter()
            ->unique()
            ->implode(', ');

        return [
            'id' => $history->id,
            'patientId' => $history->patient_id,
            'patientName' => $history->patient?->fullName,
            'patientWallet' => (float) ($history->patient->wallet ?? 0),
            'userName' => $history->user?->name,
            'methodName' => $methodName !== '' ? $methodName : $history->method?->name,
            'billableType' => $billableType ? class_basename($billableType) : 'Deposit',
            'teamName' => $history->team?->name,
            'teamAddress' => $history->team?->address,
            'lines' => $history->lines->map(fn ($line): array => [
                'name' => $line->priceList?->name,
                'quantity' => (float) ($line->quantity ?? 1),
                'unitPrice' => (float) $line->unitPrice,
                'subtotal' => (float) ($line->quantity ? $line->totalPrice : $line->unitPrice),
            ])->all(),
            'payments' => $payments->values()->all(),
            'credit' => (float) $history->credit,
            'debit' => (float) $history->debit,
            'creditTotal' => (float) $history->credit,
            'debitTotal' => (float) $history->debit,
            'balance' => (float) $history->balance,
            'createdAt' => $history->created_at?->toIso8601String(),
        ];
    }

    /**
     * Serialize a wallet transaction for the details page.
     *
     * @return array<string, mixed>
     */
    private function detailsPayload(WalletHistory $history): array
    {
        // A wallet used to settle a billing points at its payment, while a
        // deposit or withdrawal raises its own billing.
        $billing = $history->payment->billing ?? $history->billing;
        $billedFor = $billing?->patient;

        $lines = $history->lines->isNotEmpty()
            ? $history->lines
            : ($billing->lines ?? collect());

        $lineItems = $lines->map(fn (Line $line): array => [
            'id' => $line->getKey(),
            'name' => $line->priceList?->name,
            'quantity' => (float) ($line->quantity ?? 1),
            'unitPrice' => (float) $line->unitPrice,
            'totalPrice' => (float) ($line->quantity ? $line->quantity * (float) $line->unitPrice : (float) $line->unitPrice),
        ])->values();

        $payments = $billing?->payments
            ->map(fn (Payment $payment): array => [
                'id' => $payment->getKey(),
                'method' => $payment->method?->name,
                'patientId' => $payment->patient_id,
                'total' => $this->paymentTotal($payment),
                'recordedBy' => $payment->user?->name,
                'createdAt' => $payment->created_at?->toIso8601String(),
            ])
            ->values();

        // Older wallet transactions carry no payments, so fall back to the
        // single method stored on the history itself.
        if ($payments === null || $payments->isEmpty()) {
            $payments = collect([[
                'id' => $history->getKey(),
                'method' => $history->method?->name,
                'patientId' => $history->patient_id,
                'total' => (float) ($history->credit ?: $history->debit),
                'recordedBy' => $history->user?->name,
                'createdAt' => $history->created_at?->toIso8601String(),
            ]]);
        }

        $methodName = $payments
            ->pluck('method')
            ->filter()
            ->unique()
            ->implode(', ');

        return [
            'id' => $history->getKey(),
            'type' => $history->credit > 0 ? 'credit' : ($history->debit > 0 ? 'debit' : 'adjustment'),
            'credit' => (float) $history->credit,
            'debit' => (float) $history->debit,
            'balanceChange' => (float) $history->balance,
            'balanceAfter' => (float) ($history->patient->wallet ?? 0),
            'methodName' => $methodName !== '' ? $methodName : $history->method?->name,
            'recordedBy' => $history->user?->name,
            'createdAt' => $history->created_at?->toIso8601String(),
            'walletOwner' => [
                'patientId' => $history->patient_id,
                'patientName' => $history->patient?->fullName,
            ],
            'billedFor' => $billing === null ? null : [
                'patientId' => $billing->patient_id,
                'patientName' => $billedFor?->fullName,
            ],
            'billingId' => $billing?->getKey(),
            'billableType' => $billing?->billable_type ? class_basename($billing->billable_type) : 'Deposit',
            'lines' => $lineItems->all(),
            'payments' => $payments->values()->all(),
        ];
    }

    /**
     * Total value recorded on a payment, across every method column.
     */
    private function paymentTotal(Payment $payment): float
    {
        return abs(
            (float) $payment->amount
            + (float) $payment->discount_amount
            + (float) $payment->wallet
            + (float) $payment->mercy_fund
            + (float) $payment->infant_formula
        );
    }

    /**
     * Total amount recorded on a payment, across every method column.
     */
    private function paymentAmount(Payment $payment): float
    {
        return abs(
            (float) $payment->amount
            + (float) $payment->discount_amount
            + (float) $payment->wallet
            + (float) $payment->mercy_fund
            + (float) $payment->infant_formula
        );
    }

    /**
     * Parse an optional date query parameter.
     */
    private function parseDate(mixed $value): ?string
    {
        if (! is_string($value) || trim($value) === '') {
            return null;
        }

        try {
            return Carbon::parse($value)->toDateTimeString();
        } catch (\Throwable) {
            return null;
        }
    }
}
