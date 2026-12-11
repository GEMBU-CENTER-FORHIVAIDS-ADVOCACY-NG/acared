interface PrescriptionPrintLine {
    id: number;
    name: string | null;
    frequency: number | null;
    duration: number | null;
    dosage: number | null;
    quantity: number;
}

interface PrescriptionPrintDivProps {
    hospitalName: string;
    // Printable width of the selected paper in mm, used to preview the
    // sheet at its real width. Null falls back to the width of A4 portrait.
    paperWidthMm?: number | null;
    prescription: {
        id: number;
        patientSlug: string;
        patientName: string | null;
        doctorName: string | null;
        createdAt: string | null;
        lines: PrescriptionPrintLine[];
    };
}

export default function PrescriptionPrintDiv({
    hospitalName,
    paperWidthMm,
    prescription,
}: PrescriptionPrintDivProps) {
    const prescriptionDate = prescription.createdAt
        ? new Date(prescription.createdAt).toLocaleDateString()
        : '—';

    return (
        <div
            className="prescription-print-wrapper"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 99999,
                backgroundColor: 'white',
                overflow: 'auto',
                padding: '76px 24px 24px',
                boxSizing: 'border-box',
                fontFamily:
                    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            }}
        >
            <div
                id="prescription-print-div"
                style={{
                    width: '100%',
                    maxWidth:
                        paperWidthMm != null ? `${paperWidthMm}mm` : '210mm',
                    margin: '0 auto',
                }}
            >
                <h2
                    style={{
                        margin: 0,
                        fontSize: '18px',
                        textAlign: 'center',
                    }}
                >
                    {hospitalName}
                </h2>
                <p style={{ margin: '4px 0 0', textAlign: 'center' }}>
                    Prescription
                </p>
                <table
                    style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        margin: '20px 0',
                    }}
                >
                    <tbody>
                        <tr>
                            <td
                                style={{
                                    width: '22%',
                                    fontWeight: 'bold',
                                    padding: '4px 0',
                                }}
                            >
                                Hospital No:
                            </td>
                            <td style={{ padding: '4px 0' }}>
                                {prescription.patientSlug}
                            </td>
                        </tr>
                        <tr>
                            <td
                                style={{ fontWeight: 'bold', padding: '4px 0' }}
                            >
                                Patient Name:
                            </td>
                            <td style={{ padding: '4px 0' }}>
                                {prescription.patientName ?? '—'}
                            </td>
                        </tr>
                        <tr>
                            <td
                                style={{ fontWeight: 'bold', padding: '4px 0' }}
                            >
                                Date:
                            </td>
                            <td style={{ padding: '4px 0' }}>
                                {prescriptionDate}
                            </td>
                        </tr>
                        <tr>
                            <td
                                style={{ fontWeight: 'bold', padding: '4px 0' }}
                            >
                                Doctor:
                            </td>
                            <td style={{ padding: '4px 0' }}>
                                {prescription.doctorName ?? '—'}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <h3 style={{ margin: '0 0 10px', fontSize: '14px' }}>
                    Prescribed Drugs
                </h3>
                <table
                    style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        marginTop: '10px',
                        fontSize: '12px',
                    }}
                >
                    <thead>
                        <tr>
                            <th style={thStyle}>Drug</th>
                            <th style={thStyle}>Frequency</th>
                            <th style={thStyle}>Duration</th>
                            <th style={thStyle}>Dosage</th>
                            <th style={thStyle}>Qty</th>
                        </tr>
                    </thead>
                    <tbody>
                        {prescription.lines.map((line) => (
                            <tr key={line.id}>
                                <td style={tdStyle}>{line.name ?? 'Drug'}</td>
                                <td style={tdStyle}>{line.frequency ?? '—'}</td>
                                <td style={tdStyle}>{line.duration ?? '—'}</td>
                                <td style={tdStyle}>{line.dosage ?? '—'}</td>
                                <td style={tdStyle}>
                                    {line.quantity.toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const thStyle = {
    padding: '6px 8px',
    border: '1px solid #000',
    textAlign: 'left' as const,
};

const tdStyle = {
    padding: '6px 8px',
    border: '1px solid #000',
    textAlign: 'left' as const,
};
