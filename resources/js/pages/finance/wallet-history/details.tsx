import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { index, show } from '@/routes/finance/wallet-history';
import type { Team } from '@/types';

type LayoutProps = {
    currentTeam?: Team | null;
};

type PatientRef = {
    patientId: string | null;
    patientName: string | null;
};

type WalletLine = {
    id: number;
    name: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
};

type WalletPayment = {
    id: number;
    method: string | null;
    patientId: string;
    total: number;
    recordedBy: string | null;
    createdAt: string | null;
};

type WalletDetails = {
    id: number;
    type: 'credit' | 'debit' | 'adjustment';
    credit: number;
    debit: number;
    balanceChange: number;
    balanceAfter: number;
    methodName: string | null;
    recordedBy: string | null;
    createdAt: string | null;
    walletOwner: PatientRef;
    billedFor: PatientRef | null;
    billingId: number | null;
    billableType: string;
    lines: WalletLine[];
    payments: WalletPayment[];
};

function Row({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
            <dt className="w-44 shrink-0 text-sm text-muted-foreground">
                {label}
            </dt>
            <dd className="text-sm">
                {value === null || value === undefined || value === ''
                    ? '—'
                    : value}
            </dd>
        </div>
    );
}

function patient(ref: PatientRef | null) {
    if (!ref || (!ref.patientId && !ref.patientName)) {
        return null;
    }

    return ref.patientName
        ? `${ref.patientId} · ${ref.patientName}`
        : ref.patientId;
}

function when(value: string | null) {
    return value ? new Date(value).toLocaleString() : null;
}

export default function WalletHistoryDetails({
    currencySymbol,
    history,
}: {
    currencySymbol: string;
    history: WalletDetails;
}) {
    const { currentTeam } = usePage<{ currentTeam?: Team | null }>().props;
    const teamSlug = currentTeam?.slug ?? '';

    function money(value: number) {
        return `${currencySymbol}${value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    }

    const typeLabel =
        history.type === 'credit'
            ? 'Deposit'
            : history.type === 'debit'
              ? 'Withdrawal'
              : 'Adjustment';

    return (
        <>
            <Head title={`Wallet transaction #${history.id}`} />

            <div className="flex w-full flex-col space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={`Wallet transaction #${history.id}`}
                        description="Everything recorded about this wallet movement."
                    />
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={show([teamSlug, history.id])}
                                aria-label="View receipt"
                            >
                                View receipt
                            </Link>
                        </Button>
                        <Button variant="secondary" asChild>
                            <Link
                                href={index(teamSlug).url}
                                aria-label="Back to wallet history"
                            >
                                Back to history
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Transaction</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="space-y-3">
                                <Row
                                    label="Type"
                                    value={
                                        <Badge
                                            className={
                                                history.type === 'credit'
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                    : history.type === 'debit'
                                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                                      : 'bg-muted text-muted-foreground'
                                            }
                                        >
                                            {typeLabel}
                                        </Badge>
                                    }
                                />
                                <Row
                                    label="Credit"
                                    value={
                                        history.credit > 0
                                            ? money(history.credit)
                                            : null
                                    }
                                />
                                <Row
                                    label="Debit"
                                    value={
                                        history.debit > 0
                                            ? money(history.debit)
                                            : null
                                    }
                                />
                                <Row
                                    label="Method"
                                    value={history.methodName ?? '—'}
                                />
                                <Row
                                    label="Recorded by"
                                    value={history.recordedBy ?? '—'}
                                />
                                <Row
                                    label="Date"
                                    value={when(history.createdAt)}
                                />
                            </dl>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Wallets</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="space-y-3">
                                <Row
                                    label="Wallet debited/credited"
                                    value={patient(history.walletOwner) ?? '—'}
                                />
                                <Row
                                    label="Billed for"
                                    value={patient(history.billedFor)}
                                />
                                <Row
                                    label="Billable"
                                    value={
                                        history.billingId
                                            ? `${history.billableType} #${history.billingId}`
                                            : history.billableType
                                    }
                                />
                                <Row
                                    label="Balance change"
                                    value={
                                        <strong
                                            className={
                                                history.balanceChange < 0
                                                    ? 'font-semibold text-destructive'
                                                    : 'font-semibold text-emerald-700 dark:text-emerald-400'
                                            }
                                        >
                                            {money(history.balanceChange)}
                                        </strong>
                                    }
                                />
                                <Row
                                    label="Wallet balance after"
                                    value={
                                        <strong
                                            className={
                                                history.balanceAfter < 0
                                                    ? 'font-semibold text-destructive'
                                                    : 'font-semibold text-emerald-700 dark:text-emerald-400'
                                            }
                                        >
                                            {money(history.balanceAfter)}
                                        </strong>
                                    }
                                />
                            </dl>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Line items</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Item</TableHead>
                                        <TableHead className="w-24 text-right">
                                            Qty
                                        </TableHead>
                                        <TableHead className="w-32 text-right">
                                            Unit price
                                        </TableHead>
                                        <TableHead className="w-32 text-right">
                                            Subtotal
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {history.lines.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={4}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No line items recorded.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        history.lines.map((line) => (
                                            <TableRow key={line.id}>
                                                <TableCell>
                                                    {line.name ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {line.quantity}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {money(line.unitPrice)}
                                                </TableCell>
                                                <TableCell className="text-right font-medium tabular-nums">
                                                    {money(line.totalPrice)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                                {history.lines.length > 0 ? (
                                    <TableFooter>
                                        <TableRow>
                                            <TableCell colSpan={3}>
                                                Total
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {money(
                                                    history.lines.reduce(
                                                        (sum, line) =>
                                                            sum +
                                                            line.totalPrice,
                                                        0,
                                                    ),
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    </TableFooter>
                                ) : null}
                            </Table>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Payments</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Patient wallet</TableHead>
                                        <TableHead>Paid by</TableHead>
                                        <TableHead>When</TableHead>
                                        <TableHead className="w-32 text-right">
                                            Amount
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {history.payments.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No payment recorded yet.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        history.payments.map((payment) => (
                                            <TableRow key={payment.id}>
                                                <TableCell>
                                                    {payment.method ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    {payment.patientId}
                                                </TableCell>
                                                <TableCell>
                                                    {payment.recordedBy ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    {when(payment.createdAt) ??
                                                        '—'}
                                                </TableCell>
                                                <TableCell className="text-right font-medium tabular-nums">
                                                    {money(payment.total)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                                {history.payments.length > 0 ? (
                                    <TableFooter>
                                        <TableRow>
                                            <TableCell colSpan={4}>
                                                Paid
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {money(
                                                    history.payments.reduce(
                                                        (sum, payment) =>
                                                            sum + payment.total,
                                                        0,
                                                    ),
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    </TableFooter>
                                ) : null}
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

WalletHistoryDetails.layout = (props: LayoutProps) => ({
    breadcrumbs: [
        {
            title: 'Wallet history',
            href: index(props.currentTeam?.slug ?? '').url,
        },
    ],
});
