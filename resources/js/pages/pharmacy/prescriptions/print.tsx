import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import PrescriptionPrintDiv from '@/components/prescription-print-div';
import { Button } from '@/components/ui/button';
import { show as prescriptionShow } from '@/routes/pharmacy/prescriptions';
import type { Team } from '@/types';

type LayoutProps = {
    currentTeam?: Team | null;
};

type LineItem = {
    id: number;
    name: string | null;
    frequency: number | null;
    duration: number | null;
    dosage: number | null;
    quantity: number;
};

type Prescription = {
    id: number;
    patientSlug: string;
    patientName: string | null;
    doctorName: string | null;
    createdAt: string | null;
    lines: LineItem[];
};

export default function PrescriptionPrint({
    prescription,
    hospitalName,
}: {
    prescription: Prescription;
    hospitalName: string;
}) {
    const { currentTeam } = usePage<LayoutProps>().props;
    const teamSlug = currentTeam?.slug ?? '';
    const showUrl = prescriptionShow.url({
        current_team: teamSlug,
        prescription: prescription.id,
    });

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                router.visit(showUrl);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showUrl]);

    function handlePrint() {
        window.print();
    }

    return (
        <>
            <Head title={`Prescription ${prescription.patientSlug} — Print`} />

            <style>{`
                @media print {
                    @page {
                        size: A5 landscape;
                        margin: 10mm;
                    }

                    body {
                        background: #fff !important;
                    }

                    .no-print {
                        display: none !important;
                    }

                    .prescription-print-wrapper {
                        position: static !important;
                        width: auto !important;
                        height: auto !important;
                        overflow: visible !important;
                        padding: 0 !important;
                        background: #fff !important;
                    }

                    .prescription-print-wrapper #prescription-print-div {
                        width: 100% !important;
                        max-width: none !important;
                    }
                }
            `}</style>

            <PrescriptionPrintDiv
                hospitalName={hospitalName}
                prescription={prescription}
            />

            <div className="no-print fixed top-0 right-0 left-0 z-[100000] flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-6 py-3 text-foreground shadow-sm">
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={showUrl}>← Back to prescription</Link>
                    </Button>
                    <span className="text-xs text-muted-foreground">
                        Press{' '}
                        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">
                            Esc
                        </kbd>{' '}
                        to go back
                    </span>
                </div>
                <Button size="sm" onClick={handlePrint}>
                    Print prescription
                </Button>
            </div>
        </>
    );
}
