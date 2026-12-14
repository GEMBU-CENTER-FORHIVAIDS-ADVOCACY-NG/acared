import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, Lock, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import PrescriptionController from '@/actions/App/Http/Controllers/Pharmacy/PrescriptionController';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectNative } from '@/components/ui/select-native';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Team } from '@/types';
import {
    PreviousPrescriptionsCard,
    type PreviousPrescriptionsData,
} from '@/pages/pharmacy/prescriptions/previous-prescriptions';
import {
    edit as editRoute,
    index as prescriptionsIndex,
    show as showRoute,
    update as updateRoute,
} from '@/routes/pharmacy/prescriptions';

type PriceListOption = {
    id: number;
    name: string;
    price: number;
    drugForm: string | null;
};

type LineForm = {
    id: number | null;
    price_list_id: string;
    frequency: string;
    duration: string;
    dosage: string;
    comment: string;
    quantity: string;
    paid: boolean;
    dispenseStatus: string;
};

type Prescription = {
    id: number;
    patientSlug: string;
    patientName: string | null;
    patientGender: string | null;
    patientAge: string | null;
    patientBirthDate: string | null;
    canEdit: boolean;
    lines: {
        id: number;
        priceListId: number;
        frequency: number | null;
        duration: number | null;
        dosage: number | null;
        comment: string | null;
        quantity: number;
        paid: boolean;
        dispenseStatus: string;
    }[];
};

const FREQUENCIES = [
    { value: '1', label: 'OD' },
    { value: '2', label: 'BID' },
    { value: '3', label: 'TID' },
    { value: '4', label: 'QID' },
    { value: '5', label: '5x D' },
];

function frequencyLabel(value: string): string {
    return (
        FREQUENCIES.find((frequency) => frequency.value === value)?.label ??
        value
    );
}

function FieldLabel({ children }: { children: ReactNode }) {
    return (
        <span className="text-xs font-medium text-muted-foreground">
            {children}
        </span>
    );
}

function ReadOnlyValue({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-9 items-center text-sm font-medium">
            {children}
        </div>
    );
}

export default function PrescriptionEdit({
    currencySymbol,
    prescription,
    isAdmitted,
    formOptions,
    previousPrescriptions,
    previousCount,
}: {
    currencySymbol: string;
    prescription: Prescription;
    isAdmitted: boolean;
    formOptions: {
        patients: { id: string; name: string }[];
        priceLists: PriceListOption[];
    };
    previousPrescriptions?: PreviousPrescriptionsData;
    previousCount?: number;
}) {
    const { currentTeam } = usePage<{ currentTeam?: Team | null }>().props;
    const teamSlug = currentTeam?.slug ?? '';
    const canEdit = prescription.canEdit !== false;
    const [patientId, setPatientId] = useState(prescription.patientSlug);
    const [lines, setLines] = useState<LineForm[]>(
        prescription.lines.map((line) => ({
            id: line.id,
            price_list_id: String(line.priceListId),
            frequency: line.frequency !== null ? String(line.frequency) : '1',
            duration: line.duration !== null ? String(line.duration) : '1',
            dosage: line.dosage !== null ? String(line.dosage) : '1',
            comment: line.comment ?? '',
            quantity: String(line.quantity),
            paid: line.paid,
            dispenseStatus: line.dispenseStatus ?? 'pending',
        })),
    );
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Server-side patient search state
    const [patientSearchQuery, setPatientSearchQuery] = useState('');
    const [patientSearchResults, setPatientSearchResults] = useState<
        { slug: string; label: string }[]
    >([]);
    const [patientSearchOpen, setPatientSearchOpen] = useState(false);
    const [patientSearchLoading, setPatientSearchLoading] = useState(false);
    const patientSearchInputRef = useRef<HTMLInputElement>(null);
    const patientSearchContainerRef = useRef<HTMLDivElement>(null);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const searchPatients = useCallback(
        (query: string) => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }

            if (!query.trim()) {
                setPatientSearchResults([]);
                return;
            }

            setPatientSearchLoading(true);
            debounceTimerRef.current = setTimeout(() => {
                const url = PrescriptionController.searchPatients.url(
                    teamSlug,
                    { query: { q: query } },
                );
                fetch(url, {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                })
                    .then((res) => res.json())
                    .then((results) => {
                        setPatientSearchResults(results);
                        setPatientSearchLoading(false);
                    })
                    .catch(() => {
                        setPatientSearchLoading(false);
                    });
            }, 300);
        },
        [teamSlug],
    );

    const selectedPatientLabel = (() => {
        if (!patientId) {
            return '';
        }
        const found = patientSearchResults.find((p) => p.slug === patientId);
        if (found) {
            return found.label;
        }
        if (
            patientId === prescription.patientSlug &&
            prescription.patientName
        ) {
            return `${prescription.patientName} (${prescription.patientSlug})`;
        }
        return patientId;
    })();

    const priceById = useMemo(
        () => new Map(formOptions.priceLists.map((item) => [item.id, item])),
        [formOptions.priceLists],
    );

    const total = lines.reduce((sum, line) => {
        const price = priceById.get(Number(line.price_list_id))?.price ?? 0;
        return sum + (Number(line.quantity) || 0) * price;
    }, 0);

    // Existing lines (already saved, id !== null) shown in the right rail;
    // new lines (added this session) edited in the left form column.
    const indexedLines = lines.map((line, index) => ({ line, index }));
    const existingEntries = indexedLines.filter(
        (entry) => entry.line.id !== null,
    );
    const newEntries = indexedLines.filter(
        (entry) => entry.line.id === null,
    );
    const existingDrugIds = new Set(
        existingEntries
            .map((entry) => Number(entry.line.price_list_id))
            .filter((id) => id > 0),
    );

    const lineTotalFor = (line: LineForm): number =>
        (Number(line.quantity) || 0) *
        (priceById.get(Number(line.price_list_id))?.price ?? 0);

    const existingTotal = existingEntries.reduce(
        (sum, entry) => sum + lineTotalFor(entry.line),
        0,
    );
    const newTotal = newEntries.reduce(
        (sum, entry) => sum + lineTotalFor(entry.line),
        0,
    );

    // Unpaid existing lines start expanded in the rail (they are editable);
    // paid lines stay compact and read-only.
    const [expandedExisting, setExpandedExisting] = useState<Set<number>>(
        () =>
            new Set(
                prescription.lines.flatMap((line, index) =>
                    line.paid ? [] : [index],
                ),
            ),
    );

    function toggleExistingExpanded(index: number) {
        setExpandedExisting((current) => {
            const next = new Set(current);
            if (next.has(index)) {
                next.delete(index);
            } else {
                next.add(index);
            }
            return next;
        });
    }

    const editUrl = editRoute.url({
        current_team: teamSlug,
        prescription: prescription.id,
    });

    // Partial reload of the history card only: preserveState keeps the
    // in-progress form (lines, patient search) untouched.
    function changeHistoryPage(page: number) {
        router.get(
            editUrl,
            {
                history_page: page,
                history_per_page: previousPrescriptions?.meta.perPage ?? 15,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['previousPrescriptions', 'previousCount'],
            },
        );
    }

    function changeHistoryPerPage(perPage: number) {
        router.get(
            editUrl,
            { history_page: 1, history_per_page: perPage },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['previousPrescriptions', 'previousCount'],
            },
        );
    }

    function updateLine(index: number, patch: Partial<LineForm>) {
        setLines((current) =>
            current.map((line, i) => {
                if (i !== index) {
                    return line;
                }

                const updated = { ...line, ...patch };
                if (
                    'frequency' in patch ||
                    'duration' in patch ||
                    'dosage' in patch
                ) {
                    const freq = Number(updated.frequency) || 0;
                    const dur = Number(updated.duration) || 0;
                    const dose = Number(updated.dosage) || 0;
                    const quantity = freq * dur * dose;
                    if (quantity > 0) {
                        updated.quantity = String(quantity);
                    }
                }

                return updated;
            }),
        );
    }

    function setLinePriceList(index: number, priceListId: string) {
        const line = lines[index];
        const frequency = Number(line.frequency) || 0;
        const duration = Number(line.duration) || 0;
        const dosage = Number(line.dosage) || 0;
        const quantity = frequency * duration * dosage;
        updateLine(index, {
            price_list_id: priceListId,
            quantity: quantity > 0 ? String(quantity) : line.quantity,
        });
    }

    function addLine() {
        const nextIndex = lines.length;
        setLines((current) => [
            ...current,
            {
                id: null,
                price_list_id: '',
                frequency: '1',
                duration: '1',
                dosage: '1',
                comment: '',
                quantity: '1',
                paid: false,
                dispenseStatus: 'pending',
            },
        ]);
        window.setTimeout(() => {
            document
                .querySelector(`[data-new-line-index="${nextIndex}"]`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
    }

    function removeLine(index: number) {
        setLines((current) => current.filter((_, i) => i !== index));
        setExpandedExisting((current) => {
            const next = new Set<number>();
            current.forEach((expandedIndex) => {
                if (expandedIndex < index) {
                    next.add(expandedIndex);
                } else if (expandedIndex > index) {
                    next.add(expandedIndex - 1);
                }
            });
            return next;
        });
    }

    function submit() {
        setProcessing(true);
        setError(null);
        router.patch(
            updateRoute.url({
                current_team: teamSlug,
                prescription: prescription.id,
            }),
            {
                patient_id: patientId,
                lines: lines.map((line) => ({
                    id: line.id,
                    price_list_id: Number(line.price_list_id),
                    frequency: line.frequency ? Number(line.frequency) : null,
                    duration: line.duration ? Number(line.duration) : null,
                    dosage: line.dosage ? Number(line.dosage) : null,
                    comment: line.comment || null,
                    quantity: Number(line.quantity) || 0,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    router.visit(
                        showRoute.url({
                            current_team: teamSlug,
                            prescription: prescription.id,
                        }),
                    ),
                onError: (errors) =>
                    setError(
                        Object.values(errors)[0] ??
                            'Unable to save prescription.',
                    ),
                onFinish: () => setProcessing(false),
            },
        );
    }

    return (
        <>
            <Head title="Edit prescription" />
            <div className="flex w-full flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="space-y-3">
                    <Breadcrumbs
                        breadcrumbs={[
                            {
                                title: 'Pharmacy',
                                href: prescriptionsIndex(teamSlug),
                            },
                            {
                                title: 'Prescriptions',
                                href: prescriptionsIndex(teamSlug),
                            },
                            {
                                title: prescription.patientSlug,
                                href: showRoute.url({
                                    current_team: teamSlug,
                                    prescription: prescription.id,
                                }),
                            },
                            {
                                title: 'Edit',
                                href: showRoute.url({
                                    current_team: teamSlug,
                                    prescription: prescription.id,
                                }),
                            },
                        ]}
                    />
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <Heading
                            title="Edit prescription"
                            description="Adjust the dosage schedule, drugs, and quantities."
                        />
                        <Badge variant={isAdmitted ? 'default' : 'secondary'}>
                            {isAdmitted ? 'On Admission' : 'OPD'}
                        </Badge>
                    </div>
                </div>

                {!canEdit ? (
                    <Alert>
                        <Lock />
                        <AlertTitle>This prescription is read-only</AlertTitle>
                        <AlertDescription>
                            Refunded prescriptions can no longer be edited.
                        </AlertDescription>
                    </Alert>
                ) : null}

                <Card>
                    <CardHeader>
                        <CardTitle>Patient</CardTitle>
                        <CardDescription>
                            The prescription belongs to this patient. Change it
                            only if the prescription was filed under the wrong
                            patient.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div
                            className="max-w-md space-y-2"
                            ref={patientSearchContainerRef}
                        >
                            <Label htmlFor="patient_id">Patient</Label>
                            <div className="relative">
                                <Input
                                    id="patient_id"
                                    ref={patientSearchInputRef}
                                    placeholder="Search patient by name, code, or phone…"
                                    value={
                                        patientId
                                            ? selectedPatientLabel
                                            : patientSearchQuery
                                    }
                                    disabled={!canEdit}
                                    onClick={() => {
                                        setPatientSearchOpen(true);
                                    }}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        setPatientId('');
                                        setPatientSearchQuery(value);
                                        searchPatients(value);
                                        setPatientSearchOpen(true);
                                    }}
                                />
                                {patientSearchOpen && !patientId && canEdit && (
                                    <div className="absolute right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover shadow-lg">
                                        {patientSearchLoading && (
                                            <div className="px-3 py-2 text-xs text-muted-foreground">
                                                Searching…
                                            </div>
                                        )}
                                        {!patientSearchLoading &&
                                            patientSearchResults.length === 0 &&
                                            patientSearchQuery.trim() && (
                                                <div className="px-3 py-2 text-xs text-muted-foreground">
                                                    No patients found
                                                </div>
                                            )}
                                        {patientSearchResults.map((option) => (
                                            <button
                                                key={option.slug}
                                                type="button"
                                                className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                                                onClick={() => {
                                                    setPatientId(option.slug);
                                                    setPatientSearchQuery('');
                                                    setPatientSearchResults([]);
                                                    setPatientSearchOpen(false);
                                                }}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Patient code
                                </dt>
                                <dd className="text-sm font-medium">
                                    {prescription.patientSlug}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Gender
                                </dt>
                                <dd className="text-sm font-medium">
                                    {prescription.patientGender ?? '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Age
                                </dt>
                                <dd className="text-sm font-medium">
                                    {prescription.patientAge ?? '—'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Patient type
                                </dt>
                                <dd className="text-sm font-medium">
                                    {isAdmitted ? 'On Admission' : 'OPD'}
                                </dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                {(previousCount ?? 0) > 0 && previousPrescriptions ? (
                    <PreviousPrescriptionsCard
                        data={previousPrescriptions}
                        currencySymbol={currencySymbol}
                        teamSlug={teamSlug}
                        onPageChange={changeHistoryPage}
                        onPerPageChange={changeHistoryPerPage}
                    />
                ) : null}

                <div
                    className={cn(
                        'grid items-start gap-6',
                        existingEntries.length > 0 &&
                            'xl:grid-cols-[7fr_3fr]',
                    )}
                >
                    <Card className="min-w-0">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                New drugs
                                <Badge variant="secondary">
                                    {newEntries.length}
                                </Badge>
                            </CardTitle>
                            <CardDescription>
                                Drugs added in this edit. Quantity is
                                calculated from frequency × duration × dosage.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {newEntries.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                                    {lines.length === 0
                                        ? 'No drugs yet. Use “Add drug” to add one.'
                                        : 'No new drugs yet. Use “Add drug” to prescribe more medication.'}
                                </div>
                            ) : null}

                        {newEntries.map(({ line, index }) => {
                            const price =
                                priceById.get(Number(line.price_list_id))
                                    ?.price ?? 0;
                            const lineTotal =
                                (Number(line.quantity) || 0) * price;
                            const selectedDrug = priceById.get(
                                Number(line.price_list_id),
                            );
                            const drugName = selectedDrug
                                ? `${selectedDrug.name}${selectedDrug.drugForm ? ` - ${selectedDrug.drugForm}` : ''}`
                                : 'Select drug';
                            const locked = line.paid || !canEdit;
                            const dispensed =
                                line.dispenseStatus === 'dispensed';

                            if (locked) {
                                return (
                                    <div
                                        key={line.id ?? `new-${index}`}
                                        className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex min-w-0 items-center gap-2">
                                                <p className="truncate text-sm font-medium">
                                                    {drugName}
                                                </p>
                                                <Badge
                                                    variant="outline"
                                                    className="shrink-0 gap-1"
                                                >
                                                    <Lock className="size-3" />
                                                    Locked
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {frequencyLabel(
                                                    line.frequency,
                                                )}{' '}
                                                · {line.duration || '—'} days ·
                                                Dosage {line.dosage || '—'} ·
                                                Qty {line.quantity} ·{' '}
                                                {currencySymbol}{' '}
                                                {lineTotal.toLocaleString()}
                                            </p>
                                            {line.comment ? (
                                                <p className="text-xs text-muted-foreground">
                                                    Note: {line.comment}
                                                </p>
                                            ) : null}
                                        </div>
                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            <Badge
                                                variant={
                                                    line.paid
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                            >
                                                {line.paid ? 'Paid' : 'Unpaid'}
                                            </Badge>
                                            <Badge
                                                variant={
                                                    dispensed
                                                        ? 'secondary'
                                                        : 'outline'
                                                }
                                            >
                                                {dispensed
                                                    ? 'Dispensed'
                                                    : 'Pending'}
                                            </Badge>
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="ghost"
                                                aria-label={`Remove drug ${index + 1}`}
                                                disabled
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div
                                    key={line.id ?? `new-${index}`}
                                    data-new-line-index={index}
                                    className="space-y-4 rounded-lg border border-dashed border-primary/50 p-4"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <FieldLabel>Drug</FieldLabel>
                                                <Badge>New</Badge>
                                            </div>
                                            <SelectNative
                                                aria-label={`Drug ${index + 1}`}
                                                value={line.price_list_id}
                                                onChange={(event) =>
                                                    setLinePriceList(
                                                        index,
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Select drug
                                                </option>
                                                {formOptions.priceLists.map(
                                                    (option) => (
                                                        <option
                                                            key={option.id}
                                                            value={option.id}
                                                        >
                                                            {option.name}
                                                            {option.drugForm
                                                                ? ` - ${option.drugForm}`
                                                                : ''}
                                                        </option>
                                                    ),
                                                )}
                                            </SelectNative>
                                            {line.id === null &&
                                            line.price_list_id &&
                                            existingDrugIds.has(
                                                Number(line.price_list_id),
                                            ) ? (
                                                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                                                    Already in existing drugs
                                                    — check the list on the
                                                    right.
                                                </p>
                                            ) : null}
                                        </div>

                                        <div className="shrink-0 space-y-1 sm:text-right">
                                            <FieldLabel>Line total</FieldLabel>
                                            <p className="text-base font-semibold tabular-nums">
                                                {currencySymbol}{' '}
                                                {lineTotal.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                        <div className="space-y-2">
                                            <FieldLabel>Frequency</FieldLabel>
                                            {locked ? (
                                                <ReadOnlyValue>
                                                    {frequencyLabel(
                                                        line.frequency,
                                                    )}
                                                </ReadOnlyValue>
                                            ) : (
                                                <SelectNative
                                                    aria-label={`Frequency ${index + 1}`}
                                                    value={line.frequency}
                                                    onChange={(event) =>
                                                        updateLine(index, {
                                                            frequency:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                >
                                                    {FREQUENCIES.map(
                                                        (frequency) => (
                                                            <option
                                                                key={
                                                                    frequency.value
                                                                }
                                                                value={
                                                                    frequency.value
                                                                }
                                                            >
                                                                {
                                                                    frequency.label
                                                                }
                                                            </option>
                                                        ),
                                                    )}
                                                </SelectNative>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <FieldLabel>
                                                Duration (days)
                                            </FieldLabel>
                                            {locked ? (
                                                <ReadOnlyValue>
                                                    {line.duration || '—'}
                                                </ReadOnlyValue>
                                            ) : (
                                                <Input
                                                    type="number"
                                                    min="0"
                                                    aria-label={`Duration ${index + 1}`}
                                                    value={line.duration}
                                                    onChange={(event) =>
                                                        updateLine(index, {
                                                            duration:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                />
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <FieldLabel>Dosage</FieldLabel>
                                            {locked ? (
                                                <ReadOnlyValue>
                                                    {line.dosage || '—'}
                                                </ReadOnlyValue>
                                            ) : (
                                                <Input
                                                    type="number"
                                                    min="0"
                                                    aria-label={`Dosage ${index + 1}`}
                                                    value={line.dosage}
                                                    onChange={(event) =>
                                                        updateLine(index, {
                                                            dosage: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <FieldLabel>Quantity</FieldLabel>
                                            {locked ? (
                                                <ReadOnlyValue>
                                                    {line.quantity}
                                                </ReadOnlyValue>
                                            ) : (
                                                <Input
                                                    type="number"
                                                    min="0"
                                                    aria-label={`Quantity ${index + 1}`}
                                                    value={line.quantity}
                                                    onChange={(event) =>
                                                        updateLine(index, {
                                                            quantity:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                />
                                            )}
                                        </div>

                                    </div>

                                    <p className="text-xs text-muted-foreground">
                                        Quantity = Frequency × Duration ×
                                        Dosage — changing any of these
                                        recalculates it.
                                    </p>

                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <Label
                                                htmlFor={`comment-${line.id ?? index}`}
                                            >
                                                Doctor&apos;s note
                                            </Label>
                                        {locked ? (
                                            <p className="text-sm text-muted-foreground">
                                                {line.comment || '—'}
                                            </p>
                                        ) : (
                                            <Input
                                                id={`comment-${line.id ?? index}`}
                                                value={line.comment}
                                                onChange={(event) =>
                                                    updateLine(index, {
                                                        comment:
                                                            event.target.value,
                                                    })
                                                }
                                                placeholder="Optional instructions for the pharmacist…"
                                            />
                                        )}
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="shrink-0 text-muted-foreground hover:text-destructive"
                                            aria-label={`Remove new drug ${index + 1}`}
                                            disabled={
                                                !canEdit ||
                                                processing ||
                                                lines.length === 1
                                            }
                                            onClick={() =>
                                                removeLine(index)
                                            }
                                        >
                                            <Trash2 className="mr-1.5 size-4" />
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 border-t pt-4">
                        {error ? (
                            <p className="w-full text-sm text-destructive">
                                {error}
                            </p>
                        ) : null}

                        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="w-full max-w-xs space-y-2 rounded-lg border bg-muted/30 p-4 text-sm sm:order-2">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Existing drugs
                                    </span>
                                    <span className="font-medium">
                                        {currencySymbol}{' '}
                                        {existingTotal.toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        New drugs
                                    </span>
                                    <span className="font-medium">
                                        {currencySymbol}{' '}
                                        {newTotal.toLocaleString()}
                                    </span>
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between gap-4 text-base font-semibold">
                                    <span>Total</span>
                                    <span>
                                        {currencySymbol}{' '}
                                        {total.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-2 sm:order-1 sm:flex-row sm:flex-wrap sm:items-center">
                                <Button variant="outline" asChild>
                                    <Link
                                        href={showRoute.url({
                                            current_team: teamSlug,
                                            prescription: prescription.id,
                                        })}
                                    >
                                        Cancel
                                    </Link>
                                </Button>
                                <Button
                                    disabled={!canEdit || processing}
                                    onClick={submit}
                                >
                                    {processing
                                        ? 'Saving…'
                                        : 'Save prescription'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={!canEdit || processing}
                                    onClick={addLine}
                                >
                                    <Plus className="mr-2 size-4" />
                                    Add drug
                                </Button>
                            </div>
                        </div>
                    </CardFooter>
                    </Card>

                    {existingEntries.length > 0 ? (
                        <div className="min-w-0 xl:sticky xl:top-6">
                            <Card>
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                Existing drugs
                                                <Badge variant="secondary">
                                                    {existingEntries.length}
                                                </Badge>
                                            </CardTitle>
                                            <CardDescription>
                                                Paid drugs are locked and
                                                cannot be changed. Unpaid
                                                drugs can still be edited.
                                            </CardDescription>
                                        </div>
                                        <p className="shrink-0 text-sm font-semibold">
                                            {currencySymbol}{' '}
                                            {existingTotal.toLocaleString()}
                                        </p>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 xl:max-h-[calc(100vh-15rem)] xl:overflow-y-auto xl:pr-1">
                                        {existingEntries.map(
                                            ({ line, index }) => {
                                                const selectedDrug =
                                                    priceById.get(
                                                        Number(
                                                            line.price_list_id,
                                                        ),
                                                    );
                                                const drugName = selectedDrug
                                                    ? `${selectedDrug.name}${selectedDrug.drugForm ? ` - ${selectedDrug.drugForm}` : ''}`
                                                    : 'Drug';
                                                const lineTotal =
                                                    lineTotalFor(line);
                                                const locked =
                                                    line.paid || !canEdit;
                                                const dispensed =
                                                    line.dispenseStatus ===
                                                    'dispensed';
                                                const schedule = `${frequencyLabel(line.frequency)} · ${line.duration || '—'} days · Dosage ${line.dosage || '—'} · Qty ${line.quantity}`;

                                                if (locked) {
                                                    return (
                                                        <div
                                                            key={
                                                                line.id ??
                                                                index
                                                            }
                                                            className="space-y-1 rounded-lg border bg-muted/40 p-3"
                                                        >
                                                            <div className="flex items-start justify-between gap-2">
                                                                <p className="min-w-0 text-sm font-medium break-words">
                                                                    {drugName}
                                                                </p>
                                                                <Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">
                                                                {schedule}
                                                            </p>
                                                            {line.comment ? (
                                                                <p className="text-xs text-muted-foreground">
                                                                    Note:{' '}
                                                                    {
                                                                        line.comment
                                                                    }
                                                                </p>
                                                            ) : null}
                                                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                                <Badge
                                                                    variant={
                                                                        line.paid
                                                                            ? 'default'
                                                                            : 'outline'
                                                                    }
                                                                    className="capitalize"
                                                                >
                                                                    {line.paid
                                                                        ? 'Paid'
                                                                        : 'Unpaid'}
                                                                </Badge>
                                                                <Badge
                                                                    variant={
                                                                        dispensed
                                                                            ? 'secondary'
                                                                            : 'outline'
                                                                    }
                                                                    className="capitalize"
                                                                >
                                                                    {dispensed
                                                                        ? 'Dispensed'
                                                                        : 'Pending'}
                                                                </Badge>
                                                                <span className="ml-auto text-sm font-medium">
                                                                    {currencySymbol}{' '}
                                                                    {lineTotal.toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                }

                                                const isExpanded =
                                                    expandedExisting.has(
                                                        index,
                                                    );

                                                return (
                                                    <div
                                                        key={
                                                            line.id ?? index
                                                        }
                                                        className="rounded-lg border"
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                toggleExistingExpanded(
                                                                    index,
                                                                )
                                                            }
                                                            aria-expanded={
                                                                isExpanded
                                                            }
                                                            className="flex w-full items-start justify-between gap-2 p-3 text-left"
                                                        >
                                                            <span className="min-w-0">
                                                                <span className="block text-sm font-medium break-words">
                                                                    {drugName}
                                                                </span>
                                                                <span className="block text-xs text-muted-foreground">
                                                                    {schedule}{' '}
                                                                    ·{' '}
                                                                    {
                                                                        currencySymbol
                                                                    }{' '}
                                                                    {lineTotal.toLocaleString()}
                                                                </span>
                                                            </span>
                                                            <span className="flex shrink-0 items-center gap-1.5">
                                                                <Badge variant="outline">
                                                                    Unpaid
                                                                </Badge>
                                                                <ChevronDown
                                                                    className={cn(
                                                                        'size-4 text-muted-foreground transition-transform',
                                                                        isExpanded &&
                                                                            'rotate-180',
                                                                    )}
                                                                />
                                                            </span>
                                                        </button>
                                                        {isExpanded ? (
                                                            <div className="space-y-3 border-t p-3">
                                                                <div className="space-y-2">
                                                                    <FieldLabel>
                                                                        Drug
                                                                    </FieldLabel>
                                                                    <SelectNative
                                                                        aria-label={`Existing drug ${index + 1}`}
                                                                        value={
                                                                            line.price_list_id
                                                                        }
                                                                        onChange={(
                                                                            event,
                                                                        ) =>
                                                                            setLinePriceList(
                                                                                index,
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                            )
                                                                        }
                                                                    >
                                                                        <option value="">
                                                                            Select
                                                                            drug
                                                                        </option>
                                                                        {formOptions.priceLists.map(
                                                                            (
                                                                                option,
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        option.id
                                                                                    }
                                                                                    value={
                                                                                        option.id
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        option.name
                                                                                    }
                                                                                    {option.drugForm
                                                                                        ? ` - ${option.drugForm}`
                                                                                        : ''}
                                                                                </option>
                                                                            ),
                                                                        )}
                                                                    </SelectNative>
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="space-y-2">
                                                                        <FieldLabel>
                                                                            Frequency
                                                                        </FieldLabel>
                                                                        <SelectNative
                                                                            aria-label={`Existing frequency ${index + 1}`}
                                                                            value={
                                                                                line.frequency
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateLine(
                                                                                    index,
                                                                                    {
                                                                                        frequency:
                                                                                            event
                                                                                                .target
                                                                                                .value,
                                                                                    },
                                                                                )
                                                                            }
                                                                        >
                                                                            {FREQUENCIES.map(
                                                                                (
                                                                                    frequency,
                                                                                ) => (
                                                                                    <option
                                                                                        key={
                                                                                            frequency.value
                                                                                        }
                                                                                        value={
                                                                                            frequency.value
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            frequency.label
                                                                                        }
                                                                                    </option>
                                                                                ),
                                                                            )}
                                                                        </SelectNative>
                                                                    </div>
                                                                    <div className="space-y-2">
                                                                        <FieldLabel>
                                                                            Duration
                                                                            (days)
                                                                        </FieldLabel>
                                                                        <Input
                                                                            type="number"
                                                                            min="0"
                                                                            aria-label={`Existing duration ${index + 1}`}
                                                                            value={
                                                                                line.duration
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateLine(
                                                                                    index,
                                                                                    {
                                                                                        duration:
                                                                                            event
                                                                                                .target
                                                                                                .value,
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <div className="space-y-2">
                                                                        <FieldLabel>
                                                                            Dosage
                                                                        </FieldLabel>
                                                                        <Input
                                                                            type="number"
                                                                            min="0"
                                                                            aria-label={`Existing dosage ${index + 1}`}
                                                                            value={
                                                                                line.dosage
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateLine(
                                                                                    index,
                                                                                    {
                                                                                        dosage:
                                                                                            event
                                                                                                .target
                                                                                                .value,
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <div className="space-y-2">
                                                                        <FieldLabel>
                                                                            Quantity
                                                                        </FieldLabel>
                                                                        <Input
                                                                            type="number"
                                                                            min="0"
                                                                            aria-label={`Existing quantity ${index + 1}`}
                                                                            value={
                                                                                line.quantity
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateLine(
                                                                                    index,
                                                                                    {
                                                                                        quantity:
                                                                                            event
                                                                                                .target
                                                                                                .value,
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label htmlFor={`existing-comment-${line.id}`}>
                                                                        Doctor&apos;s
                                                                        note
                                                                    </Label>
                                                                    <Input
                                                                        id={`existing-comment-${line.id}`}
                                                                        value={
                                                                            line.comment
                                                                        }
                                                                        onChange={(
                                                                            event,
                                                                        ) =>
                                                                            updateLine(
                                                                                index,
                                                                                {
                                                                                    comment:
                                                                                        event
                                                                                            .target
                                                                                            .value,
                                                                                },
                                                                            )
                                                                        }
                                                                        placeholder="Optional instructions…"
                                                                    />
                                                                </div>
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span className="text-sm font-semibold">
                                                                        {currencySymbol}{' '}
                                                                        {lineTotal.toLocaleString()}
                                                                    </span>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="text-muted-foreground hover:text-destructive"
                                                                        disabled={
                                                                            processing ||
                                                                            lines.length ===
                                                                                1
                                                                        }
                                                                        onClick={() =>
                                                                            removeLine(
                                                                                index,
                                                                            )
                                                                        }
                                                                    >
                                                                        <Trash2 className="mr-1 size-4" />
                                                                        Remove
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    ) : null}
                </div>
            </div>
        </>
    );
}
