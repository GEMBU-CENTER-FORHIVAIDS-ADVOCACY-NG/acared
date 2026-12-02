<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Complaint;
use App\Models\Diagnose;
use App\Models\Examination;
use App\Models\Laboratory;
use App\Models\Line;
use App\Models\Nursing;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ClinicalReportController extends Controller
{
    /** @var list<string> */
    private const EXAMINATION_FIELDS = ['Hair', 'Ear', 'Eye', 'Nose', 'Mouth', 'Neck', 'Breast', 'Abdomen', 'Leg'];

    /** @var array<string, array{title: string, model: class-string<Complaint|Diagnose|Examination>, label: string}> */
    private const REPORTS = [
        'complaints' => ['title' => 'Complaints report', 'model' => Complaint::class, 'label' => 'Complaint'],
        'diagnoses' => ['title' => 'Diagnoses report', 'model' => Diagnose::class, 'label' => 'Diagnosis'],
        'examinations' => ['title' => 'Examinations report', 'model' => Examination::class, 'label' => 'Examination'],
    ];

    /** @var array<string, string> */
    private const REPORT_TITLES = [
        'complaints' => 'Complaints report',
        'diagnoses' => 'Diagnoses report',
        'examinations' => 'Examinations report',
        'laboratory-tests' => 'Laboratory tests report',
        'appointments' => 'Appointments report',
    ];

    /** @var array<string, string> */
    private const STAFF_ROLES = [
        'doctor' => 'Consultant',
        'nurse' => 'Nurse',
    ];

    public function index(Request $request, string $current_team, ?string $report = null): Response
    {
        if ($report === null) {
            return $this->dashboard($request);
        }

        abort_unless(array_key_exists($report, self::REPORTS) || $report === 'appointments', 404);

        if ($report === 'appointments') {
            return $this->appointments($request);
        }

        $filters = $this->filters($request);
        $model = self::REPORTS[$report]['model'];
        $totalRecords = (clone $model::query())
            ->when($filters['q'] !== '', fn (EloquentBuilder $query) => $query->whereHas('patient', fn (EloquentBuilder $patient) => $patient
                ->where('fullName', 'like', '%'.$filters['q'].'%')
                ->orWhere('slug', 'like', '%'.$filters['q'].'%')))
            ->whereBetween('created_at', [$filters['from'].' 00:00:00', $filters['to'].' 23:59:59'])
            ->count();

        $records = $model::query()
            ->with(['patient', 'doctor'])
            ->when($filters['q'] !== '', fn (EloquentBuilder $query) => $query->whereHas('patient', fn (EloquentBuilder $patient) => $patient
                ->where('fullName', 'like', '%'.$filters['q'].'%')
                ->orWhere('slug', 'like', '%'.$filters['q'].'%')))
            ->whereBetween('created_at', [$filters['from'].' 00:00:00', $filters['to'].' 23:59:59'])
            ->latest()
            ->paginate($filters['perPage'])
            ->withQueryString()
            ->through(fn (Complaint|Diagnose|Examination $record) => [
                'id' => $record->getKey(),
                'patientId' => $record->patient_id,
                'patientName' => $record->patient?->fullName,
                'doctor' => $record->doctor?->name,
                'notes' => $this->notes($record->notes),
                'createdAt' => $record->created_at?->toIso8601String(),
            ]);

        return Inertia::render('reports/clinical/index', [
            'report' => ['key' => $report, 'title' => self::REPORTS[$report]['title'], 'label' => self::REPORTS[$report]['label']],
            'records' => $records,
            'summary' => ['records' => (int) $totalRecords],
            'filters' => $filters,
            'reports' => self::REPORT_TITLES,
        ]);
    }

    /**
     * Render the appointment report with doctor and nursing appointments.
     */
    private function appointments(Request $request): Response
    {
        $filters = $this->appointmentFilters($request);
        $visitCounts = $this->appointmentVisitCounts($filters['staffType']);
        $query = $this->appointmentQuery($filters, $visitCounts);
        $totalRecords = (clone $query)->count();

        $records = $query
            ->with($filters['staffType'] === 'nurse' ? ['patient', 'nurse'] : ['patient', 'doctor'])
            ->orderByDesc('starts_at')
            ->orderByDesc('id')
            ->paginate($filters['perPage'])
            ->withQueryString()
            ->through(fn (Appointment|Nursing $record) => $this->appointmentRow($record, $filters, $visitCounts));

        return Inertia::render('reports/clinical/index', [
            'report' => [
                'key' => 'appointments',
                'title' => self::REPORT_TITLES['appointments'],
                'label' => 'Appointment',
            ],
            'records' => $records,
            'summary' => ['records' => $totalRecords],
            'filters' => $filters,
            'reports' => self::REPORT_TITLES,
            'appointmentOptions' => $this->appointmentOptions($request),
        ]);
    }

    /**
     * Render the clinical dashboard with overview metrics.
     */
    private function dashboard(Request $request): Response
    {
        $filters = $this->filters($request);

        $totalRecords = Appointment::query()
            ->when($filters['from'], fn (EloquentBuilder $builder, string $from) => $builder->whereDate('starts_at', '>=', $from))
            ->when($filters['to'], fn (EloquentBuilder $builder, string $to) => $builder->whereDate('starts_at', '<=', $to))
            ->count();

        $perReportStats = collect([
            'appointments' => ['records' => $totalRecords],
        ])->merge(collect(self::REPORTS)->mapWithKeys(function (array $config, string $key) use (&$totalRecords, $filters) {
            /** @var class-string<Complaint|Diagnose|Examination> $model */
            $model = $config['model'];
            $count = $model::query()
                ->when($filters['from'], fn (EloquentBuilder $builder, string $from) => $builder->whereDate('created_at', '>=', $from))
                ->when($filters['to'], fn (EloquentBuilder $builder, string $to) => $builder->whereDate('created_at', '<=', $to))
                ->count();

            $totalRecords += $count;

            return [
                $key => [
                    'records' => $count,
                ],
            ];
        }));

        // Add laboratory tests count to dashboard stats
        $laboratoryTestsCount = Line::query()
            ->where('lineable_type', Laboratory::class)
            ->whereExists(function (QueryBuilder $q) {
                $q->from('laboratories')
                    ->whereColumn('laboratories.id', 'lines.lineable_id')
                    ->where('laboratories.status', 'submitted');
            })
            ->when($filters['from'], fn (EloquentBuilder $builder, string $from) => $builder->whereDate('created_at', '>=', $from))
            ->when($filters['to'], fn (EloquentBuilder $builder, string $to) => $builder->whereDate('created_at', '<=', $to))
            ->count();

        $perReportStats['laboratory-tests'] = ['records' => $laboratoryTestsCount];
        $totalRecords += $laboratoryTestsCount;

        $recentRecords = collect(self::REPORTS)
            ->reduce(function (array $carry, array $config) {
                /** @var class-string<Complaint|Diagnose|Examination> $model */
                $model = $config['model'];

                $records = $model::query()
                    ->with(['patient', 'doctor'])
                    ->latest()
                    ->limit(3)
                    ->get()
                    ->map(fn (Complaint|Diagnose|Examination $record) => [
                        'id' => $record->getKey(),
                        'patientId' => $record->patient_id,
                        'patientName' => $record->patient?->fullName,
                        'doctor' => $record->doctor?->name,
                        'notes' => $this->notes($record->notes),
                        'createdAt' => $record->created_at?->toIso8601String(),
                        'type' => $config['label'],
                    ])
                    ->toArray();

                return array_merge($carry, $records);
            }, []);

        $recentRecords = collect($recentRecords)
            ->sortByDesc('createdAt')
            ->take(10)
            ->values();

        return Inertia::render('reports/clinical/index', [
            'report' => null,
            'dashboard' => [
                'totalRecords' => $totalRecords,
                'perReport' => $perReportStats,
                'recentRecords' => $recentRecords,
            ],
            'filters' => $filters,
            'reports' => self::REPORT_TITLES,
        ]);
    }

    public function export(Request $request, string $current_team, string $report): StreamedResponse
    {
        abort_unless(array_key_exists($report, self::REPORTS) || $report === 'appointments', 404);

        if ($report === 'appointments') {
            return $this->exportAppointments($request);
        }

        $filters = $this->filters($request);
        $model = self::REPORTS[$report]['model'];
        $label = self::REPORTS[$report]['label'];
        $records = $model::query()
            ->with(['patient', 'doctor'])
            ->when($filters['q'] !== '', fn (EloquentBuilder $query) => $query->whereHas('patient', fn (EloquentBuilder $patient) => $patient
                ->where('fullName', 'like', '%'.$filters['q'].'%')
                ->orWhere('slug', 'like', '%'.$filters['q'].'%')))
            ->whereBetween('created_at', [$filters['from'].' 00:00:00', $filters['to'].' 23:59:59'])
            ->latest()
            ->cursor();

        return response()->streamDownload(function () use ($records, $label): void {
            $output = fopen('php://output', 'w');
            fputcsv($output, ['Patient', 'Doctor', $label, 'Recorded'], ',', '"', '\\');
            foreach ($records as $record) {
                fputcsv($output, [
                    $record->patient?->fullName,
                    $record->doctor?->name,
                    $this->notes($record->notes),
                    $record->created_at,
                ], ',', '"', '\\');
            }
            fclose($output);
        }, strtolower(str_replace(' ', '-', $label)).'-report.csv', ['Content-Type' => 'text/csv']);
    }

    /**
     * @return array{q: string, from: string, to: string, perPage: int, doctorId: int|null, staffType: string, patientType: string}
     */
    private function appointmentFilters(Request $request): array
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
            'perPage' => ['nullable', 'integer', Rule::in([10, 25, 50, 100])],
            'doctor_id' => ['nullable', 'integer'],
            'staff_type' => ['nullable', 'string', Rule::in(['doctor', 'nurse'])],
            'patient_type' => ['nullable', 'string', Rule::in(['all', 'new', 'revisit'])],
        ]);

        return [
            'q' => trim((string) ($validated['q'] ?? '')),
            'from' => $validated['from'] ?? today()->toDateString(),
            'to' => $validated['to'] ?? today()->toDateString(),
            'perPage' => (int) ($validated['perPage'] ?? 25),
            'doctorId' => isset($validated['doctor_id']) ? (int) $validated['doctor_id'] : null,
            'staffType' => $validated['staff_type'] ?? 'doctor',
            'patientType' => $validated['patient_type'] ?? 'all',
        ];
    }

    /** @return array{q: string, from: string, to: string, perPage: int} */
    private function filters(Request $request): array
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
            'perPage' => ['nullable', 'integer', Rule::in([10, 25, 50, 100])],
        ]);

        return [
            'q' => trim((string) ($validated['q'] ?? '')),
            'from' => $validated['from'] ?? today()->toDateString(),
            'to' => $validated['to'] ?? today()->toDateString(),
            'perPage' => (int) ($validated['perPage'] ?? 25),
        ];
    }

    /**
     * @param  array{q: string, from: string, to: string, perPage: int, doctorId: int|null, staffType: string, patientType: string}  $filters
     * @param  Collection<string, int>  $visitCounts
     * @return EloquentBuilder<Appointment|Nursing>
     */
    private function appointmentQuery(array $filters, Collection $visitCounts): EloquentBuilder
    {
        $model = $filters['staffType'] === 'nurse' ? Nursing::class : Appointment::class;
        $staffColumn = $filters['staffType'] === 'nurse' ? 'nurse_id' : 'doctor_id';
        $dateColumn = 'starts_at';

        $query = $model::query()
            ->when($filters['q'] !== '', fn (EloquentBuilder $builder) => $builder->whereHas('patient', fn (EloquentBuilder $patient) => $patient
                ->where('fullName', 'like', '%'.$filters['q'].'%')
                ->orWhere('slug', 'like', '%'.$filters['q'].'%')))
            ->whereBetween($dateColumn, [$filters['from'].' 00:00:00', $filters['to'].' 23:59:59'])
            ->when($filters['doctorId'] !== null, fn (EloquentBuilder $builder) => $builder->where($staffColumn, $filters['doctorId']));

        if ($filters['patientType'] === 'new') {
            $query->whereIn('patient_id', $visitCounts->filter(fn (int $count) => $count <= 1)->keys()->all() ?: ['']);
        }

        if ($filters['patientType'] === 'revisit') {
            $query->whereIn('patient_id', $visitCounts->filter(fn (int $count) => $count > 1)->keys()->all() ?: ['']);
        }

        return $query;
    }

    /**
     * @return Collection<string, int>
     */
    private function appointmentVisitCounts(string $staffType): Collection
    {
        $model = $staffType === 'nurse' ? Nursing::class : Appointment::class;

        return $model::query()
            ->select('patient_id', DB::raw('count(*) as cnt'))
            ->groupBy('patient_id')
            ->pluck('cnt', 'patient_id')
            ->map(fn (mixed $count): int => (int) $count);
    }

    /**
     * @return array{doctors: list<array{id: int, name: string}>, nurses: list<array{id: int, name: string}>}
     */
    private function appointmentOptions(Request $request): array
    {
        $teamId = $request->user()?->currentTeam?->getKey();

        $staff = User::query()
            ->select('users.id', 'users.name')
            ->when($teamId !== null, fn (EloquentBuilder $builder) => $builder->whereHas(
                'teams',
                fn (EloquentBuilder $teamQuery) => $teamQuery->whereKey($teamId),
            ))
            ->join('model_has_roles', fn ($join) => $join
                ->on('model_has_roles.model_id', '=', 'users.id')
                ->where('model_has_roles.model_type', User::class))
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->whereIn('roles.name', array_values(self::STAFF_ROLES))
            ->distinct()
            ->orderBy('users.name')
            ->get();

        $rolesByUser = DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.model_type', User::class)
            ->whereIn('model_has_roles.model_id', $staff->pluck('id')->all())
            ->whereIn('roles.name', array_values(self::STAFF_ROLES))
            ->get(['model_has_roles.model_id', 'roles.name'])
            ->groupBy('model_id');

        $doctors = [];
        $nurses = [];

        foreach ($staff as $user) {
            $roleNames = $rolesByUser->get($user->id, collect())->pluck('name')->all();
            $option = ['id' => (int) $user->id, 'name' => (string) $user->name];
            if (in_array('Consultant', $roleNames, true)) {
                $doctors[] = $option;
            }
            if (in_array('Nurse', $roleNames, true)) {
                $nurses[] = $option;
            }
        }

        return ['doctors' => $doctors, 'nurses' => $nurses];
    }

    /**
     * @param  array{q: string, from: string, to: string, perPage: int, doctorId: int|null, staffType: string, patientType: string}  $filters
     * @param  Collection<string, int>  $visitCounts
     * @return array<string, mixed>
     */
    private function appointmentRow(Appointment|Nursing $record, array $filters, Collection $visitCounts): array
    {
        $staff = $filters['staffType'] === 'nurse' ? $record->nurse : $record->doctor;
        $count = (int) ($visitCounts->get($record->patient_id) ?? 0);

        return [
            'id' => $record->getKey(),
            'patientId' => $record->patient_id,
            'patientName' => $record->patient?->fullName,
            'staffName' => $staff?->name,
            'staffType' => $filters['staffType'],
            'visitType' => $count <= 1 ? 'new' : 'revisit',
            'purpose' => $record->purpose,
            'status' => $record->status,
            'startsAt' => $record->starts_at?->toIso8601String(),
        ];
    }

    private function exportAppointments(Request $request): StreamedResponse
    {
        $filters = $this->appointmentFilters($request);
        $visitCounts = $this->appointmentVisitCounts($filters['staffType']);
        $records = $this->appointmentQuery($filters, $visitCounts)
            ->with($filters['staffType'] === 'nurse' ? ['patient', 'nurse'] : ['patient', 'doctor'])
            ->orderByDesc('starts_at')
            ->orderByDesc('id')
            ->cursor();

        $filename = $filters['staffType'] === 'nurse' ? 'nursing-appointments-report.csv' : 'appointments-report.csv';

        return response()->streamDownload(function () use ($records, $filters, $visitCounts): void {
            $output = fopen('php://output', 'w');
            fputcsv($output, ['Patient', 'Staff', 'Staff type', 'Visit type', 'Purpose', 'Status', 'Date'], ',', '"', '\\');
            foreach ($records as $record) {
                $row = $this->appointmentRow($record, $filters, $visitCounts);
                fputcsv($output, [
                    $row['patientName'] ?? $row['patientId'],
                    $row['staffName'],
                    $row['staffType'],
                    $row['visitType'],
                    $row['purpose'],
                    $row['status'],
                    $row['startsAt'],
                ], ',', '"', '\\');
            }
            fclose($output);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    private function notes(mixed $notes): string
    {
        if (is_string($notes)) {
            return $notes;
        }

        if (! is_array($notes)) {
            return '';
        }

        $data = $notes['data'] ?? null;

        if (! is_array($data) && isset($notes[0]) && is_array($notes[0])) {
            $data = $notes[0]['data'] ?? null;
        }

        if (! is_array($data) && array_key_exists(self::EXAMINATION_FIELDS[0], $notes)) {
            $data = $notes;
        }

        if (is_array($data) && array_key_exists(self::EXAMINATION_FIELDS[0], $data)) {
            return collect(self::EXAMINATION_FIELDS)
                ->map(function (string $field) use ($data): string {
                    $value = $data[$field] ?? null;
                    $formatted = match (true) {
                        $value === null => 'Not recorded',
                        is_bool($value) => $value ? 'Yes' : 'No',
                        is_scalar($value) => trim((string) $value),
                        default => (string) json_encode($value),
                    };

                    return '**'.$field.':** '.($formatted !== '' ? $formatted : 'Not recorded');
                })
                ->implode("\n");
        }

        /** @var array<int|string, mixed> $items */
        $items = $data ?? $notes;

        return collect($items)
            ->map(fn (mixed $value): string => is_array($value)
                ? trim(implode(': ', array_filter([$value['name'] ?? null, $value['value'] ?? null])))
                : (string) $value)
            ->filter()
            ->implode('; ');
    }
}
