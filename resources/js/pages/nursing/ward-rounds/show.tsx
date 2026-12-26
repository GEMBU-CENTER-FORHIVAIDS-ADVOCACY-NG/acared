import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRightLeft } from 'lucide-react';
import { useMemo, useState } from 'react';
import AlertError from '@/components/alert-error';
import ConfirmDialog from '@/components/confirm-dialog';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { SelectNative } from '@/components/ui/select-native';
import { Textarea } from '@/components/ui/textarea';
import { discharge, index, transfer, view } from '@/routes/nursing/ward-rounds';

type Bed = {
    id: number;
    name: string;
    status: string;
    admissionId: number | null;
    patientId: string | null;
    patientRecordId: number | null;
    patientName: string | null;
    doctorName: string | null;
    admissionStatus: string | null;
    admittedAt: string | null;
    patientWallet: number;
};
type Ward = {
    id: number;
    name: string;
    description: string | null;
    beds: Bed[];
};
type WardWithBeds = {
    id: number;
    name: string;
    beds: { id: number; name: string }[];
};
export default function WardRoundShow({
    ward,
    allWards,
}: {
    ward: Ward;
    allWards: WardWithBeds[];
}) {
    const team = usePage().props.currentTeam?.slug ?? '';
    const [searchQuery, setSearchQuery] = useState('');
    const [dischargeModalOpen, setDischargeModalOpen] = useState(false);
    const [dischargingBed, setDischargingBed] = useState<Bed | null>(null);
    const [walletError, setWalletError] = useState<string | null>(null);
    const [dischargeProcessing, setDischargeProcessing] = useState(false);

    // Transfer state
    const [transferOpen, setTransferOpen] = useState(false);
    const [showTransferConfirm, setShowTransferConfirm] = useState(false);
    const [transferringBed, setTransferringBed] = useState<Bed | null>(null);
    const [transferWardId, setTransferWardId] = useState('');
    const [transferBedId, setTransferBedId] = useState('');
    const [transferNotes, setTransferNotes] = useState('');
    const [transferProcessing, setTransferProcessing] = useState(false);
    const [transferError, setTransferError] = useState<string | null>(null);

    const currencySymbolProps = usePage().props.currencySymbol;
    const currencySymbol =
        typeof currencySymbolProps === 'string' ? currencySymbolProps : '₦';

    // Filter beds by hospital number or patient name
    const filteredBeds = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) {
            return ward.beds;
        }
        return ward.beds.filter((bed) => {
            if (!bed.admissionId) return false;
            const patientId = (bed.patientId ?? '').toLowerCase();
            const patientName = (bed.patientName ?? '').toLowerCase();
            return patientId.includes(query) || patientName.includes(query);
        });
    }, [ward.beds, searchQuery]);

    function openDischarge(bed: Bed) {
        if (bed.patientWallet < 0) {
            setWalletError(
                `Cannot discharge: patient has an outstanding balance of ${currencySymbol}${Math.abs(bed.patientWallet).toLocaleString('en-NG', { minimumFractionDigits: 2 })}.`,
            );
            return;
        }

        setWalletError(null);
        setDischargingBed(bed);
        setDischargeModalOpen(true);
    }

    function confirmDischarge() {
        if (!dischargingBed?.admissionId) {
            return;
        }

        setDischargeProcessing(true);
        setWalletError(null);

        router.patch(
            discharge.url({
                current_team: team,
                admission: dischargingBed.admissionId,
            }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDischargeModalOpen(false);
                    setDischargingBed(null);
                },
                onError: (errors: Record<string, string>) => {
                    setWalletError(errors.message ?? 'Something went wrong.');
                },
                onFinish: () => setDischargeProcessing(false),
            },
        );
    }

    // Available beds for the transfer target, grouped by ward. The bed the
    // patient already occupies is occupied, so it is never offered as a target.
    const transferTargetBeds = useMemo(
        () => allWards.find((w) => String(w.id) === transferWardId)?.beds ?? [],
        [allWards, transferWardId],
    );

    const canTransfer =
        transferringBed?.admissionId != null &&
        transferWardId !== '' &&
        transferBedId !== '';

    const transferTargetLabel = (() => {
        const targetWard = allWards.find(
            (w) => String(w.id) === transferWardId,
        );
        const targetBed = transferTargetBeds.find(
            (b) => String(b.id) === transferBedId,
        );

        return targetWard && targetBed
            ? `${targetWard.name}, bed ${targetBed.name}`
            : 'the selected bed';
    })();

    function openTransfer(bed: Bed) {
        setTransferringBed(bed);
        setTransferWardId('');
        setTransferBedId('');
        setTransferNotes('');
        setTransferError(null);
        setShowTransferConfirm(false);
        setTransferOpen(true);
    }

    function openTransferConfirm() {
        if (!canTransfer) {
            setTransferError('Select a target ward and target bed.');
            return;
        }

        setTransferError(null);
        setShowTransferConfirm(true);
    }

    function submitTransfer() {
        if (!canTransfer || !transferringBed?.admissionId) return;

        setTransferProcessing(true);
        setTransferError(null);

        router.patch(
            transfer.url({
                current_team: team,
                admission: transferringBed.admissionId,
            }),
            {
                ward_id: Number(transferWardId),
                bed_id: Number(transferBedId),
                notes: transferNotes || null,
            },
            {
                preserveScroll: true,
                onError: (errors: Record<string, string>) =>
                    setTransferError(
                        Object.values(errors)[0] ?? 'Something went wrong.',
                    ),
                onSuccess: () => {
                    setShowTransferConfirm(false);
                    setTransferOpen(false);
                    setTransferringBed(null);
                    setTransferWardId('');
                    setTransferBedId('');
                    setTransferNotes('');
                },
                onFinish: () => setTransferProcessing(false),
            },
        );
    }

    return (
        <>
            <Head title={`${ward.name} ward rounds`} />
            <div className="flex w-full flex-col space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Heading
                        variant="small"
                        title={ward.name}
                        description={
                            ward.description ??
                            'Ward bed assignments and clinical rounds.'
                        }
                    />
                    <Button variant="outline" asChild>
                        <Link href={index.url(team)}>All wards</Link>
                    </Button>
                </div>

                {walletError ? <AlertError errors={[walletError]} /> : null}

                <div>
                    <div>
                        <form
                            className="relative mb-4 flex max-w-sm gap-2"
                            onSubmit={(e) => {
                                e.preventDefault();
                                const firstMatch = filteredBeds.find(
                                    (b) => b.admissionId !== null,
                                );
                                if (firstMatch?.admissionId != null) {
                                    router.get(
                                        view.url({
                                            current_team: team,
                                            admission: firstMatch.admissionId,
                                        }),
                                    );
                                }
                            }}
                        >
                            <Input
                                aria-label="Search by hospital number or patient name"
                                placeholder="Search by hospital no or patient name…"
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                            />
                            <Button
                                type="submit"
                                size="sm"
                                disabled={!searchQuery.trim()}
                            >
                                Search
                            </Button>
                        </form>
                        {searchQuery && (
                            <p className="mb-2 text-xs text-muted-foreground">
                                {filteredBeds.length} result
                                {filteredBeds.length !== 1 ? 's' : ''} found
                            </p>
                        )}
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredBeds.map((bed) => (
                                <Card key={bed.id}>
                                    <CardHeader>
                                        <CardTitle className="flex items-center justify-between">
                                            <span>{bed.name}</span>
                                            <span className="text-sm text-muted-foreground capitalize">
                                                {bed.status}
                                            </span>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2 text-sm">
                                        {bed.admissionId ? (
                                            <>
                                                <p className="font-medium">
                                                    {bed.patientName ??
                                                        bed.patientId}
                                                </p>
                                                <p>
                                                    Hospital No: {bed.patientId}
                                                </p>
                                                <p>
                                                    Doctor:{' '}
                                                    {bed.doctorName ?? '—'}
                                                </p>
                                                <p>
                                                    Admitted:{' '}
                                                    {bed.admittedAt
                                                        ? new Date(
                                                              bed.admittedAt,
                                                          ).toLocaleDateString()
                                                        : '—'}
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    <Button size="sm" asChild>
                                                        <Link
                                                            href={view.url({
                                                                current_team:
                                                                    team,
                                                                admission:
                                                                    bed.admissionId,
                                                            })}
                                                        >
                                                            Ward round
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={
                                                            dischargeProcessing ||
                                                            transferProcessing
                                                        }
                                                        onClick={() =>
                                                            openTransfer(bed)
                                                        }
                                                    >
                                                        <ArrowRightLeft className="mr-1 h-3.5 w-3.5" />
                                                        Transfer
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        disabled={
                                                            dischargeProcessing ||
                                                            transferProcessing
                                                        }
                                                        onClick={() =>
                                                            openDischarge(bed)
                                                        }
                                                    >
                                                        Discharge
                                                    </Button>
                                                </div>
                                            </>
                                        ) : (
                                            <p className="text-muted-foreground">
                                                Bed available
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={dischargeModalOpen}
                onOpenChange={(open) => {
                    if (!open && !dischargeProcessing) {
                        setDischargeModalOpen(false);
                        setWalletError(null);
                        setDischargingBed(null);
                    }
                }}
                title="Confirm discharge"
                description={`Are you sure you want to discharge ${dischargingBed?.patientName ?? dischargingBed?.patientId ?? 'this patient'}?`}
                confirmLabel={
                    dischargeProcessing ? 'Discharging...' : 'Discharge'
                }
                destructive
                processing={dischargeProcessing}
                onConfirm={confirmDischarge}
            />

            {/* Transfer Patient Sheet */}
            <Sheet
                open={transferOpen}
                onOpenChange={(open) => {
                    if (!transferProcessing) {
                        setTransferOpen(open);
                    }
                }}
            >
                <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
                    <SheetHeader>
                        <SheetTitle>Transfer patient</SheetTitle>
                        <SheetDescription>
                            Move{' '}
                            {transferringBed?.patientName ?? 'this patient'}{' '}
                            from {ward.name}, bed {transferringBed?.name ?? '—'}{' '}
                            to another available bed.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="space-y-4 px-4 pb-6">
                        <div className="space-y-1">
                            <Label>Target ward</Label>
                            <SelectNative
                                aria-label="Target ward"
                                value={transferWardId}
                                placeholder="Select target ward…"
                                onChange={(event) => {
                                    setTransferWardId(event.target.value);
                                    setTransferBedId('');
                                }}
                            >
                                <option value="">Select target ward…</option>
                                {allWards.map((w) => (
                                    <option key={w.id} value={String(w.id)}>
                                        {w.name} ({w.beds.length} beds
                                        available)
                                    </option>
                                ))}
                            </SelectNative>
                        </div>

                        <div className="space-y-1">
                            <Label>Target bed</Label>
                            <SelectNative
                                aria-label="Target bed"
                                value={transferBedId}
                                placeholder="Select target bed…"
                                onChange={(event) =>
                                    setTransferBedId(event.target.value)
                                }
                                disabled={transferWardId === ''}
                            >
                                <option value="">
                                    {transferWardId
                                        ? 'Select target bed…'
                                        : 'Select a ward first'}
                                </option>
                                {transferTargetBeds.map((bed) => (
                                    <option key={bed.id} value={String(bed.id)}>
                                        {bed.name}
                                    </option>
                                ))}
                            </SelectNative>
                        </div>

                        <div className="space-y-1">
                            <Label>Transfer notes (optional)</Label>
                            <Textarea
                                aria-label="Transfer notes"
                                value={transferNotes}
                                onChange={(event) =>
                                    setTransferNotes(event.target.value)
                                }
                                placeholder="Reason for transfer…"
                            />
                        </div>

                        {transferError && (
                            <AlertError errors={[transferError]} />
                        )}
                    </div>

                    <SheetFooter className="flex-row gap-2">
                        <Button
                            type="button"
                            variant="secondary"
                            className="flex-1"
                            disabled={transferProcessing}
                            onClick={() => setTransferOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            className="flex-1"
                            onClick={openTransferConfirm}
                            disabled={!canTransfer || transferProcessing}
                        >
                            Review transfer
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            <ConfirmDialog
                open={showTransferConfirm}
                onOpenChange={(open) => {
                    if (!open && !transferProcessing) {
                        setShowTransferConfirm(false);
                    }
                }}
                title="Transfer patient"
                description={`Transfer ${transferringBed?.patientName ?? transferringBed?.patientId ?? 'this patient'} from ${ward.name}, bed ${transferringBed?.name ?? '—'} to ${transferTargetLabel}?`}
                confirmLabel={
                    transferProcessing ? 'Transferring...' : 'Transfer patient'
                }
                destructive
                processing={transferProcessing}
                onConfirm={submitTransfer}
            />
        </>
    );
}
