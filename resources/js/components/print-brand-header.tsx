import type { CSSProperties, ReactNode } from 'react';

interface PrintBrandHeaderProps {
    /** Facility/team name shown beside (or below) the logo. */
    name?: string;
    /** Extra lines (address, contact, …) shown under the name. */
    children?: ReactNode;
    align?: 'left' | 'center';
    logoSize?: number;
    style?: CSSProperties;
}

/**
 * ALDIDSCARE letterhead for printed documents (orders, receipts,
 * prescriptions, lab results, …). Uses inline styles so it renders
 * identically inside the print-only overlays that restyle the page.
 */
export default function PrintBrandHeader({
    name,
    children,
    align = 'left',
    logoSize = 64,
    style,
}: PrintBrandHeaderProps) {
    const centered = align === 'center';

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: centered ? 'column' : 'row',
                alignItems: centered ? 'center' : 'flex-start',
                gap: '14px',
                ...style,
            }}
        >
            <img
                src="/logo.jpeg"
                alt="ALDIDSCARE"
                style={{
                    width: `${logoSize}px`,
                    height: `${logoSize}px`,
                    objectFit: 'contain',
                    flexShrink: 0,
                }}
            />
            {name || children ? (
                <div style={{ textAlign: centered ? 'center' : 'left' }}>
                    {name ? (
                        <p
                            style={{
                                margin: 0,
                                fontSize: '20px',
                                fontWeight: 800,
                                lineHeight: 1.2,
                                color: '#3a362e', // --theme-slate
                            }}
                        >
                            {name}
                        </p>
                    ) : null}
                    {children ? (
                        <div
                            style={{
                                marginTop: '4px',
                                fontSize: '12px',
                                lineHeight: 1.5,
                                color: '#635d52', // --theme-slate-dim
                            }}
                        >
                            {children}
                        </div>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
