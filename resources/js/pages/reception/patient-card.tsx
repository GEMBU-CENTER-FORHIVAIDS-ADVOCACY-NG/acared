import { Head, Link } from '@inertiajs/react';
import QRCode from 'qrcode';
import { ArrowLeft, Printer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type PatientCardProps = {
    team: {
        name: string;
        address: string | null;
        email: string | null;
        phone: string | null;
    };
    patient: {
        hospitalNo: string;
        fullName: string | null;
        gender: string | null;
    };
    card: {
        type: 'admission' | 'doctor' | 'nurse';
        destination: string;
        target: string | null;
        instruction: string;
        scheduledAt: string | null;
        status: string;
    };
    backUrl: string;
};

export default function PatientCard({
    team,
    patient,
    card,
    backUrl,
}: PatientCardProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [qrError, setQrError] = useState(false);

    useEffect(() => {
        if (!canvasRef.current || !patient.hospitalNo) {
            return;
        }

        setQrError(false);
        QRCode.toCanvas(
            canvasRef.current,
            patient.hospitalNo,
            { width: 110, margin: 1 },
            (error: Error | null) => {
                if (error) {
                    console.error('QR Code error:', error);
                    setQrError(true);
                }
            },
        );
    }, [patient.hospitalNo]);

    function handlePrint() {
        window.print();
    }

    return (
        <>
            <Head title="Patient Card" />

            <style>{`
                @media print {
                    @page {
                        size: 4in 4in;
                        margin: 0;
                    }

                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 4in !important;
                        height: 4in !important;
                        background: #fff !important;
                    }

                    .no-print {
                        display: none !important;
                    }

                    #patient-card-print-wrapper {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 4in !important;
                        height: 4in !important;
                        display: block !important;
                    }

                    #patient-card {
                        width: 4in !important;
                        height: 4in !important;
                        max-height: 4in !important;
                        border: 1px solid #000 !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                        background: #fff !important;
                        color: #000 !important;
                        overflow: hidden !important;
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            `}</style>

            <div className="min-h-screen bg-muted/30">
                <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b bg-background px-6 py-3">
                    <Link
                        href={backUrl}
                        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Reception
                    </Link>
                    <button
                        type="button"
                        onClick={handlePrint}
                        aria-label="Print patient card"
                        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <Printer className="size-4" />
                        Print Card
                    </button>
                </div>

                <div
                    id="patient-card-print-wrapper"
                    className="flex min-h-[calc(100vh-57px)] items-center justify-center p-6"
                >
                    <div
                        id="patient-card"
                        className="flex flex-col justify-between overflow-hidden rounded-lg border bg-card p-5 shadow-sm"
                        style={{ width: '4in', minHeight: '4in' }}
                    >
                        {/* Team header */}
                        <div className="flex items-center gap-2.5 border-b pb-3">
                            <img
                                src="/logo.jpeg"
                                alt="ALDIDSCARE"
                                className="size-9 shrink-0 object-contain"
                            />
                            <div className="min-w-0 flex-1">
                                <h1 className="truncate text-lg leading-tight font-bold text-foreground">
                                    {team.name}
                                </h1>
                                {team.address ? (
                                    <p className="truncate text-[11px] text-muted-foreground">
                                        {team.address}
                                    </p>
                                ) : null}
                                <div className="flex flex-wrap gap-x-3 text-[10px] text-muted-foreground">
                                    {team.email ? (
                                        <span>{team.email}</span>
                                    ) : null}
                                    {team.phone ? (
                                        <span>{team.phone}</span>
                                    ) : null}
                                </div>
                            </div>
                        </div>

                        {/* Patient details + QR */}
                        <div className="flex items-center gap-4">
                            <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-2">
                                <div className="col-span-2">
                                    <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                                        Hospital No
                                    </p>
                                    <p className="font-mono text-base font-bold text-foreground">
                                        {patient.hospitalNo}
                                    </p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                                        Patient Name
                                    </p>
                                    <p className="truncate text-base font-semibold text-foreground">
                                        {patient.fullName ?? '—'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                                        Gender
                                    </p>
                                    <p className="text-xs font-semibold text-foreground">
                                        {patient.gender ?? '—'}
                                    </p>
                                </div>
                                {card.scheduledAt ? (
                                    <div>
                                        <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                                            Scheduled
                                        </p>
                                        <p className="text-[11px] font-semibold whitespace-nowrap text-foreground">
                                            {card.scheduledAt}
                                        </p>
                                    </div>
                                ) : null}
                            </div>

                            <div className="shrink-0 rounded-md border p-1.5">
                                <canvas
                                    ref={canvasRef}
                                    aria-label={`QR code for ${patient.hospitalNo}`}
                                    className={qrError ? 'hidden' : undefined}
                                />
                                {qrError ? (
                                    <div
                                        role="status"
                                        className="flex size-[110px] flex-col items-center justify-center gap-1 rounded bg-muted p-2 text-center"
                                    >
                                        <span className="text-[10px] text-muted-foreground">
                                            QR unavailable
                                        </span>
                                        <span className="font-mono text-xs font-semibold text-foreground">
                                            {patient.hospitalNo}
                                        </span>
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="border-t pt-2.5">
                            <p className="mt-0.5 text-[10px] text-muted-foreground">
                                Issued by {team.name}. Scan the QR code to
                                verify the hospital number.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
