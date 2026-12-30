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
import { history, index, show } from '@/routes/billings';
import type { Team } from '@/types';

type LayoutProps = {
    currentTeam?: Team | null;
};

type BillingLine = {
    id: number;
    name: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
};

type BillingPayment = {
    id: number;
    method: string | null;
    patientId: string;
    amount: number;
    discountAmount: number;
    wallet: number;
    mercyFund: number;
    infantFormula: number;
    total: number;
    recordedBy: string | null;
    createdAt: string | null;
};

type BillingDetails = {
    id: number;
    status: string;
    total: number;
    subtotal: number;
    discountTotal: number;
    walletTotal: number;
    paidTotal: number;
    billableType: string | null;
    patientId: string;
    patientName: string | null;
    patientWallet: number;
    recordedBy: string | null;
    method: string | null;
    createdAt: string | null;
    paidAt: string | null;
    lines: BillingLine[];
    payments: BillingPayment[];
};

const STATUS_BADGE: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
    billed: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    scheduled: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    started:
        'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    completed:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
};

function Row({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
            <dt className="w-40 shrink-0 text-sm text-muted-foreground">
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

function when(value: string | null) {
    return value ? new Date(value).toLocaleString() : null;
}

export default function BillingDetails({
    currencySymbol,
    billing,
}: {
    currencySymbol: string;
    billing: BillingDetails;
}) {
    const { currentTeam } = usePage<{ currentTeam?: Team | null }>().props;
    const teamSlug = currentTeam?.slug ?? '';

    function money(value: number) {
        return `${currencySymbol}${value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    }

    return (
        <>
            <Head title={`Billing #${billing.id}`} />

            <div className="flex w-full flex-col space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={`Billing #${billing.id}`}
                        description="Everything recorded about this transaction."
                    />
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={show([teamSlug, billing.id])}
                                aria-label="View receipt"
                            >
                                View receipt
                            </Link>
                        </Button>
                        <Button variant="secondary" asChild>
                            <Link
                                href={history(teamSlug).url}
                                aria-label="Back to billing history"
                            >
                                Back to history
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Billed to</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="space-y-3">
                                <Row
                                    label="Patient"
                                    value={`${billing.patientId}${
                                        billing.patientName
                                            ? ` · ${billing.patientName}`
                                            : ''
                                    }`}
                                />
                                <Row
                                    label="Billable"
                                    value={billing.billableType ?? '—'}
                                />
                                <Row
                                    label="Status"
                                    value={
                                        <Badge
                                            className={`${STATUS_BADGE[billing.status] ?? 'bg-muted text-muted-foreground'} capitalize`}
                                        >
                                            {billing.status}
                                        </Badge>
                                    }
                                />
                                <Row
                                    label="Wallet balance"
                                    value={money(billing.patientWallet)}
                                />
                            </dl>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="space-y-3">
                                <Row
                                    label="Method"
                                    value={billing.method ?? '—'}
                                />
                                <Row
                                    label="Recorded by"
                                    value={billing.recordedBy ?? '—'}
                                />
                                <Row
                                    label="Created"
                                    value={when(billing.createdAt)}
                                />
                                <Row
                                    label="Last payment"
                                    value={when(billing.paidAt)}
                                />
                                <Row
                                    label="Total"
                                    value={
                                        <strong className="font-semibold">
                                            {money(billing.total)}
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
                                    {billing.lines.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={4}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No line items recorded.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        billing.lines.map((line) => (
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
                                <TableFooter>
                                    <TableRow>
                                        <TableCell colSpan={3}>
                                            Subtotal
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {money(billing.subtotal)}
                                        </TableCell>
                                    </TableRow>
                                    {billing.discountTotal > 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3}>
                                                Discount
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {money(billing.discountTotal)}
                                            </TableCell>
                                        </TableRow>
                                    ) : null}
                                    <TableRow>
                                        <TableCell colSpan={3}>Total</TableCell>
                                        <TableCell className="text-right">
                                            {money(billing.total)}
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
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
                                    {billing.payments.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No payment recorded yet.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        billing.payments.map((payment) => (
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
                                {billing.payments.length > 0 ? (
                                    <TableFooter>
                                        <TableRow>
                                            <TableCell colSpan={4}>
                                                Paid
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {money(billing.paidTotal)}
                                            </TableCell>
                                        </TableRow>
                                    </TableFooter>
                                ) : null}
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                <Button variant="ghost" asChild className="w-fit">
                    <Link href={index(teamSlug).url}>
                        Back to billing index
                    </Link>
                </Button>
            </div>
        </>
    );
}

BillingDetails.layout = (props: LayoutProps) => ({
    breadcrumbs: [
        {
            title: 'Billings',
            href: index(props.currentTeam?.slug),
        },
        {
            title: 'History',
            href: history(props.currentTeam?.slug).url,
        },
    ],
});
