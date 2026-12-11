import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import PrescriptionPrintDiv from '@/components/prescription-print-div';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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

type PaperSize = 'auto' | 'A3' | 'A4' | 'A5' | 'A6' | 'Letter' | 'Legal';
type Orientation = 'auto' | 'portrait' | 'landscape';

const PAPER_SIZES: PaperSize[] = [
    'auto',
    'A3',
    'A4',
    'A5',
    'A6',
    'Letter',
    'Legal',
];

const ORIENTATIONS: Orientation[] = ['auto', 'portrait', 'landscape'];

// Default to "auto" so the browser print dialog's paper/orientation stay
// enabled. The -v2 keys intentionally ignore values saved by earlier
// versions, which defaulted to a fixed A5 landscape and locked the dialog.
const PAPER_STORAGE_KEY = 'prescription-print-paper-v2';
const ORIENTATION_STORAGE_KEY = 'prescription-print-orientation-v2';

// Long and short sides of each paper size, in millimetres.
const PAPER_DIMENSIONS_MM: Record<
    Exclude<PaperSize, 'auto'>,
    { long: number; short: number }
> = {
    A3: { long: 420, short: 297 },
    A4: { long: 297, short: 210 },
    A5: { long: 210, short: 148 },
    A6: { long: 148, short: 105 },
    Letter: { long: 279, short: 216 },
    Legal: { long: 356, short: 216 },
};

function storedValue<T extends string>(
    key: string,
    allowed: readonly T[],
    fallback: T,
): T {
    if (typeof window === 'undefined') {
        return fallback;
    }

    try {
        const value = window.localStorage.getItem(key);
        return value && allowed.includes(value as T) ? (value as T) : fallback;
    } catch {
        return fallback;
    }
}

function printZoomFor(paperSize: PaperSize, orientation: Orientation): number {
    if (paperSize === 'A6') {
        return orientation === 'landscape' ? 0.9 : 0.8;
    }

    if (paperSize === 'A5') {
        return orientation === 'landscape' ? 1 : 0.9;
    }

    if (
        (paperSize === 'Letter' || paperSize === 'Legal') &&
        orientation !== 'landscape'
    ) {
        return 0.95;
    }

    return 1;
}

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

    const [paperSize, setPaperSize] = useState<PaperSize>(() =>
        storedValue(PAPER_STORAGE_KEY, PAPER_SIZES, 'auto'),
    );
    const [orientation, setOrientation] = useState<Orientation>(() =>
        storedValue(ORIENTATION_STORAGE_KEY, ORIENTATIONS, 'auto'),
    );

    useEffect(() => {
        try {
            window.localStorage.setItem(PAPER_STORAGE_KEY, paperSize);
            window.localStorage.setItem(ORIENTATION_STORAGE_KEY, orientation);
        } catch {
            // Storage unavailable (e.g. private browsing); keep in-memory choice.
        }
    }, [paperSize, orientation]);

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

    // "auto" leaves the paper/orientation choice to the browser print dialog.
    const pageSizeCss =
        [
            paperSize !== 'auto' ? paperSize : '',
            orientation !== 'auto' ? orientation : '',
        ]
            .filter(Boolean)
            .join(' ') || 'auto';
    const dimensions =
        paperSize !== 'auto' ? PAPER_DIMENSIONS_MM[paperSize] : null;
    const previewWidthMm = dimensions
        ? orientation === 'landscape'
            ? dimensions.long
            : dimensions.short
        : null;
    const marginMm = paperSize === 'A6' ? 6 : paperSize === 'A5' ? 8 : 10;
    const printZoom = printZoomFor(paperSize, orientation);

    return (
        <>
            <Head title={`Prescription ${prescription.patientSlug} — Print`} />

            <style>{`
                @media (max-width: 820px) {
                    .prescription-print-wrapper {
                        padding-top: 124px !important;
                    }
                }

                @media print {
                    @page {
                        size: ${pageSizeCss};
                        margin: ${marginMm}mm;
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
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }

                    .prescription-print-wrapper #prescription-print-div {
                        width: 100% !important;
                        max-width: none !important;
                        zoom: ${printZoom};
                    }

                    #prescription-print-div table {
                        break-inside: auto;
                    }

                    #prescription-print-div thead {
                        display: table-header-group;
                    }

                    #prescription-print-div tr {
                        break-inside: avoid;
                    }
                }
            `}</style>

            <PrescriptionPrintDiv
                hospitalName={hospitalName}
                prescription={prescription}
                paperWidthMm={previewWidthMm}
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
                <div className="flex flex-wrap items-center gap-2">
                    <label
                        htmlFor="prescription-print-paper"
                        className="text-xs text-muted-foreground"
                    >
                        Paper
                    </label>
                    <Select
                        value={paperSize}
                        onValueChange={(value) =>
                            setPaperSize(value as PaperSize)
                        }
                    >
                        <SelectTrigger
                            id="prescription-print-paper"
                            className="h-8 w-40"
                            aria-label="Paper size"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="auto">Auto (browser)</SelectItem>
                            <SelectItem value="A3">A3</SelectItem>
                            <SelectItem value="A4">A4</SelectItem>
                            <SelectItem value="A5">A5</SelectItem>
                            <SelectItem value="A6">A6</SelectItem>
                            <SelectItem value="Letter">Letter</SelectItem>
                            <SelectItem value="Legal">Legal</SelectItem>
                        </SelectContent>
                    </Select>
                    <label
                        htmlFor="prescription-print-orientation"
                        className="text-xs text-muted-foreground"
                    >
                        Orientation
                    </label>
                    <Select
                        value={orientation}
                        onValueChange={(value) =>
                            setOrientation(value as Orientation)
                        }
                    >
                        <SelectTrigger
                            id="prescription-print-orientation"
                            className="h-8 w-44"
                            aria-label="Page orientation"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="auto">Auto (browser)</SelectItem>
                            <SelectItem value="portrait">Portrait</SelectItem>
                            <SelectItem value="landscape">Landscape</SelectItem>
                        </SelectContent>
                    </Select>
                    {paperSize !== 'auto' || orientation !== 'auto' ? (
                        <span className="max-w-72 text-xs leading-tight text-muted-foreground">
                            The browser print dialog’s paper options are locked
                            while a size is set here — choose Auto to pick the
                            paper there.
                        </span>
                    ) : null}
                    <Button size="sm" onClick={handlePrint}>
                        Print prescription
                    </Button>
                </div>
            </div>
        </>
    );
}
