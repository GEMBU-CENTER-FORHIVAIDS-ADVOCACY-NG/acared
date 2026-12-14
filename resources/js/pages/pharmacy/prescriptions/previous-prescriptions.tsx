import { Link } from '@inertiajs/react';
import { ChevronDown, Eye, History } from 'lucide-react';
import { useState } from 'react';
import Pagination, { type PaginationMeta } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { show as showRoute } from '@/routes/pharmacy/prescriptions';

export type PreviousPrescriptionLine = {
    id: number;
    name: string | null;
    frequency: number | null;
    duration: number | null;
    dosage: number | null;
    comment: string | null;
    quantity: number;
};

export type PreviousPrescriptionItem = {
    id: number;
    patientSlug: string;
    doctorName: string | null;
    total: number;
    status: string;
    linesCount: number;
    createdAt: string | null;
    lines: PreviousPrescriptionLine[];
};

export type PreviousPrescriptionsData = {
    data: PreviousPrescriptionItem[];
    meta: PaginationMeta;
};

const STATUS_STYLES: Record<string, string> = {
    pending:
        'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    paid: 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
    billed:
        'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300',
    dispensed:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    refunded: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300',
    cancelled:
        'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

const FREQUENCY_LABELS: Record<number, string> = {
    1: 'OD',
    2: 'BID',
    3: 'TID',
    4: 'QID',
    5: '5x D',
};

function StatusPill({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}
        >
            {status}
        </span>
    );
}

function formatDate(createdAt: string | null): string {
    return createdAt ? new Date(createdAt).toLocaleDateString() : '—';
}

function lineSchedule(line: PreviousPrescriptionLine): string {
    const parts: string[] = [];
    if (line.frequency !== null) {
        parts.push(FREQUENCY_LABELS[line.frequency] ?? `${line.frequency}x`);
    }
    if (line.duration !== null) {
        parts.push(`${line.duration} day${line.duration === 1 ? '' : 's'}`);
    }
    if (line.dosage !== null) {
        parts.push(`Dosage ${line.dosage}`);
    }
    return parts.length > 0 ? parts.join(' · ') : '—';
}

type HistoryNavigationProps = {
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
};

/**
 * Paginated table of the patient's other prescriptions, used in the
 * "Previous prescriptions" tab on the prescription show page.
 */
export function PreviousPrescriptionsTable({
    data,
    currencySymbol,
    teamSlug,
    onPageChange,
    onPerPageChange,
}: HistoryNavigationProps & {
    data: PreviousPrescriptionsData;
    currencySymbol: string;
    teamSlug: string;
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Previous prescriptions</CardTitle>
                <CardDescription>
                    Earlier prescriptions for this patient, newest first. Open
                    one to view its drugs and billing.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Prescribed by</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead className="text-right">
                                    Total
                                </TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        No previous prescriptions found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.data.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            {formatDate(item.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            {item.doctorName ?? 'Unknown'}
                                        </TableCell>
                                        <TableCell>{item.linesCount}</TableCell>
                                        <TableCell className="text-right">
                                            {currencySymbol}{' '}
                                            {item.total.toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            <StatusPill status={item.status} />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={showRoute.url({
                                                        current_team: teamSlug,
                                                        prescription: item.id,
                                                    })}
                                                >
                                                    <Eye className="mr-2 size-4" />
                                                    View
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div className="border-t px-4 py-3">
                    <Pagination
                        meta={data.meta}
                        perPageOptions={[10, 15, 25, 50]}
                        onPageChange={onPageChange}
                        onPerPageChange={onPerPageChange}
                    />
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * Collapsible history card for the prescription edit page. Sits above the
 * form so the pharmacist can check what was dispensed previously (e.g. to
 * repeat a prescription) without leaving the form. Each row expands to its
 * read-only drug lines; pagination is a partial reload that preserves the
 * in-progress form state.
 */
export function PreviousPrescriptionsCard({
    data,
    currencySymbol,
    teamSlug,
    onPageChange,
    onPerPageChange,
}: HistoryNavigationProps & {
    data: PreviousPrescriptionsData;
    currencySymbol: string;
    teamSlug: string;
}) {
    const [open, setOpen] = useState(false);
    const [expanded, setExpanded] = useState<Set<number>>(new Set());
    const latest = data.data[0];

    function toggleExpanded(id: number) {
        setExpanded((current) => {
            const next = new Set(current);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }

    return (
        <Card>
            <Collapsible open={open} onOpenChange={setOpen}>
                <CollapsibleTrigger asChild>
                    <button
                        type="button"
                        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
                        aria-label="Toggle previous prescriptions"
                    >
                        <span className="flex min-w-0 items-center gap-3">
                            <History className="size-4 shrink-0 text-muted-foreground" />
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">
                                    Previous prescriptions
                                    <span className="ml-2 rounded-full bg-muted-foreground/10 px-1.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                                        {data.meta.total.toLocaleString()}
                                    </span>
                                </span>
                                <span className="block truncate text-xs text-muted-foreground">
                                    {latest
                                        ? `Last: ${formatDate(latest.createdAt)} · ${latest.doctorName ?? 'Unknown prescriber'}`
                                        : 'No previous prescriptions'}
                                </span>
                            </span>
                        </span>
                        <ChevronDown
                            className={cn(
                                'size-4 shrink-0 text-muted-foreground transition-transform',
                                open && 'rotate-180',
                            )}
                        />
                    </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="space-y-2 border-t px-4 py-4 sm:px-6">
                        {data.data.length === 0 ? (
                            <p className="py-4 text-center text-sm text-muted-foreground">
                                No previous prescriptions found.
                            </p>
                        ) : (
                            data.data.map((item) => {
                                const isExpanded = expanded.has(item.id);

                                return (
                                    <div
                                        key={item.id}
                                        className="rounded-lg border"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleExpanded(item.id)
                                                }
                                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                                aria-expanded={isExpanded}
                                            >
                                                <ChevronDown
                                                    className={cn(
                                                        'size-4 shrink-0 text-muted-foreground transition-transform',
                                                        isExpanded &&
                                                            'rotate-180',
                                                    )}
                                                />
                                                <span className="min-w-0 truncate text-sm font-medium">
                                                    {formatDate(item.createdAt)}
                                                    <span className="ml-2 font-normal text-muted-foreground">
                                                        {
                                                            item.doctorName ??
                                                            'Unknown prescriber'
                                                        }{' '}
                                                        · {item.linesCount}{' '}
                                                        item
                                                        {item.linesCount === 1
                                                            ? ''
                                                            : 's'}{' '}
                                                        · {currencySymbol}{' '}
                                                        {item.total.toLocaleString()}
                                                    </span>
                                                </span>
                                            </button>
                                            <span className="flex shrink-0 items-center gap-2">
                                                <StatusPill
                                                    status={item.status}
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={showRoute.url({
                                                            current_team:
                                                                teamSlug,
                                                            prescription:
                                                                item.id,
                                                        })}
                                                    >
                                                        View full
                                                    </Link>
                                                </Button>
                                            </span>
                                        </div>
                                        {isExpanded ? (
                                            <div className="space-y-1 border-t bg-muted/30 px-3 py-2">
                                                {item.lines.length === 0 ? (
                                                    <p className="py-2 text-sm text-muted-foreground">
                                                        No drugs on this
                                                        prescription.
                                                    </p>
                                                ) : (
                                                    item.lines.map((line) => (
                                                        <div
                                                            key={line.id}
                                                            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-1 text-sm"
                                                        >
                                                            <span className="min-w-0">
                                                                <span className="font-medium">
                                                                    {line.name ??
                                                                        'Drug'}
                                                                </span>
                                                                <span className="ml-2 text-xs text-muted-foreground">
                                                                    {lineSchedule(
                                                                        line,
                                                                    )}
                                                                    {line.comment
                                                                        ? ` · ${line.comment}`
                                                                        : ''}
                                                                </span>
                                                            </span>
                                                            <span className="shrink-0 text-muted-foreground tabular-nums">
                                                                Qty{' '}
                                                                {line.quantity.toLocaleString()}
                                                            </span>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        ) : null}
                                    </div>
                                );
                            })
                        )}
                        <Pagination
                            meta={data.meta}
                            perPageOptions={[10, 15, 25, 50]}
                            onPageChange={onPageChange}
                            onPerPageChange={onPerPageChange}
                        />
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </Card>
    );
}
