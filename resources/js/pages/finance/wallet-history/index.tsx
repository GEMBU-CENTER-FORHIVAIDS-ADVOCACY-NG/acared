import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRightLeft,
    FileText,
    Info,
    MoreHorizontal,
    Trash2,
    WalletCards,
    TrendingUp,
    TrendingDown,
    Calculator,
    Plus,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AlertError from '@/components/alert-error';
import ConfirmDialog from '@/components/confirm-dialog';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectNative } from '@/components/ui/select-native';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import WalletHistory, {
    details as detailsRoute,
    show as showReceipt,
} from '@/routes/finance/wallet-history';

type PatientOption = { slug: string; label: string; wallet: number };
type SetBalanceEntry = {
    slug: string;
    label: string;
    currentWallet: number;
    wallet: string;
};
type Method = { id: number; name: string };
type Coupon = {
    id: number;
    code: string;
    type: string;
    value: number;
    balance: number;
    fundType: string;
    patientId: string;
};
type History = {
    id: number;
    patientId: string;
    patientName: string | null;
    patientWallet: number;
    userName: string | null;
    methodName: string | null;
    billableType: string;
    teamName: string | null;
    teamAddress: string | null;
    lines: {
        name: string | null;
        quantity: number;
        unitPrice: number;
        subtotal: number;
    }[];
    credit: number;
    debit: number;
    balance: number;
    createdAt: string | null;
};
type Paginator = {
    data: History[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};
type Filters = {
    q: string;
    from: string | null;
    to: string | null;
    perPage: number;
    page?: number;
};

const today = new Date().toISOString().split('T')[0];

type PaymentRow = {
    method_id: string;
    amount: string;
    discount_percentage: string;
    discount_amount: string;
    coupon_id: string;
    coupon_discount_amount: string;
    wallet_debit: string;
    wallet_patient_id: string;
};

function emptyPayment(methodId = ''): PaymentRow {
    return {
        method_id: methodId,
        amount: '',
        discount_percentage: '0',
        discount_amount: '',
        coupon_id: '',
        coupon_discount_amount: '',
        wallet_debit: '',
        wallet_patient_id: '',
    };
}

type Form = {
    patient_id: string;
    payments: PaymentRow[];
};

function emptyForm(): Form {
    return {
        patient_id: '',
        payments: [emptyPayment()],
    };
}

type Stats = {
    total_credit: number;
    total_debit: number;
    total_count: number;
    net_balance: number;
};

export default function WalletHistoryIndex({
    histories,
    stats,
    methods,
    coupons,
    filters,
    canSetWalletBalance,
}: {
    histories: Paginator;
    stats: Stats;
    methods: Method[];
    coupons: Coupon[];
    filters: Filters;
    canSetWalletBalance: boolean;
}) {
    const { currentTeam } = usePage().props;
    const team = currentTeam?.slug ?? '';
    const [search, setSearch] = useState(filters.q);
    const [from, setFrom] = useState(filters.from ?? today);
    const [to, setTo] = useState(filters.to ?? today);
    const [form, setForm] = useState<Form>(emptyForm());
    const [editing, setEditing] = useState<History | null>(null);
    const [deleting, setDeleting] = useState<History | null>(null);
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [paymentMethodErrors, setPaymentMethodErrors] = useState<number[]>(
        [],
    );
    const [transferError, setTransferError] = useState<string | null>(null);
    const [transferFieldErrors, setTransferFieldErrors] = useState<
        Record<string, string>
    >({});
    const [processing, setProcessing] = useState(false);
    const [deleteProcessing, setDeleteProcessing] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [transferProcessing, setTransferProcessing] = useState(false);

    // Per-row wallet patient search state
    const [walletPatientSearchQueries, setWalletPatientSearchQueries] =
        useState<Record<number, string>>({});
    const [walletPatientSearchResults, setWalletPatientSearchResults] =
        useState<Record<number, PatientOption[]>>({});
    const [walletPatientSearchOpen, setWalletPatientSearchOpen] = useState<
        Record<number, boolean>
    >({});
    const [walletPatientSearchLoading, setWalletPatientSearchLoading] =
        useState<Record<number, boolean>>({});
    const walletPatientSearchInputRefs = useRef<
        Record<number, HTMLInputElement | null>
    >({});
    const walletPatientSearchContainerRefs = useRef<
        Record<number, HTMLDivElement | null>
    >({});
    const walletDebounceTimerRefs = useRef<
        Record<number, ReturnType<typeof setTimeout> | null>
    >({});

    // Server-side patient search state
    const [patientSearchQuery, setPatientSearchQuery] = useState('');
    const [patientSearchResults, setPatientSearchResults] = useState<
        PatientOption[]
    >([]);
    const [patientSearchOpen, setPatientSearchOpen] = useState(false);
    const [patientSearchLoading, setPatientSearchLoading] = useState(false);
    const patientSearchInputRef = useRef<HTMLInputElement>(null);
    const patientSearchContainerRef = useRef<HTMLDivElement>(null);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Transfer modal state
    const [transferOpen, setTransferOpen] = useState(false);
    const [transferFromPatient, setTransferFromPatient] = useState<string>('');
    const [transferToPatient, setTransferToPatient] = useState<string>('');
    const [transferFromSearchQuery, setTransferFromSearchQuery] = useState('');
    const [transferFromSearchResults, setTransferFromSearchResults] = useState<
        PatientOption[]
    >([]);
    const [transferFromSearchOpen, setTransferFromSearchOpen] = useState(false);
    const [transferFromSearchLoading, setTransferFromSearchLoading] =
        useState(false);
    const [transferToSearchQuery, setTransferToSearchQuery] = useState('');
    const [transferToSearchResults, setTransferToSearchResults] = useState<
        PatientOption[]
    >([]);
    const [transferToSearchOpen, setTransferToSearchOpen] = useState(false);
    const [transferToSearchLoading, setTransferToSearchLoading] =
        useState(false);
    const transferFromInputRef = useRef<HTMLInputElement>(null);
    const transferFromContainerRef = useRef<HTMLDivElement>(null);
    const transferToInputRef = useRef<HTMLInputElement>(null);
    const transferToContainerRef = useRef<HTMLDivElement>(null);
    const transferFromDebounceRef = useRef<ReturnType<
        typeof setTimeout
    > | null>(null);
    const transferToDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    // Set exact wallet balance modal state (administrators only)
    const [setBalanceOpen, setSetBalanceOpen] = useState(false);
    const [setBalanceEntries, setSetBalanceEntries] = useState<
        SetBalanceEntry[]
    >([]);
    const [setBalanceSearchQuery, setSetBalanceSearchQuery] = useState('');
    const [setBalanceSearchResults, setSetBalanceSearchResults] = useState<
        PatientOption[]
    >([]);
    const [setBalanceSearchOpen, setSetBalanceSearchOpen] = useState(false);
    const [setBalanceSearchLoading, setSetBalanceSearchLoading] =
        useState(false);
    const [setBalanceError, setSetBalanceError] = useState<string | null>(null);
    const [setBalanceFieldErrors, setSetBalanceFieldErrors] = useState<
        Record<string, string>
    >({});
    const [setBalanceProcessing, setSetBalanceProcessing] = useState(false);
    const setBalanceInputRef = useRef<HTMLInputElement>(null);
    const setBalanceContainerRef = useRef<HTMLDivElement>(null);
    const setBalanceDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    const visit = (patch: Partial<Filters>) =>
        router.get(
            WalletHistory.index.url(team, { query: { ...filters, ...patch } }),
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const methodsById = useMemo(
        () => new Map(methods.map((method) => [method.id, method.name])),
        [methods],
    );

    const methodName = (row: PaymentRow) =>
        methodsById.get(Number(row.method_id)) ?? '';

    const totalAmount = useMemo(
        () =>
            form.payments.reduce((sum, row) => {
                const name = methodName(row);
                const value =
                    name === 'Wallet'
                        ? Number(row.wallet_debit || 0)
                        : name === 'Discount'
                          ? Number(row.discount_amount || 0)
                          : name === 'Mercy Fund' || name === 'Infant Formula'
                            ? Number(row.coupon_discount_amount || 0)
                            : Number(row.amount || 0);
                return sum + (Number.isFinite(value) ? value : 0);
            }, 0),
        [form.payments, methodsById],
    );

    // Patient balance from search results
    const patientBalance = useMemo(() => {
        if (!form.patient_id) return 0;
        const found = patientSearchResults.find(
            (p) => p.slug === form.patient_id,
        );
        return found?.wallet ?? 0;
    }, [form.patient_id, patientSearchResults]);

    const getPatientLabel = useCallback(
        (slug: string) => {
            if (!slug) return '';
            const found = patientSearchResults.find((p) => p.slug === slug);
            return found?.label ?? slug;
        },
        [patientSearchResults],
    );

    const getWalletPatientLabel = useCallback(
        (rowIndex: number, patientSlug: string) => {
            if (!patientSlug) return '';
            const results = walletPatientSearchResults[rowIndex] ?? [];
            const found = results.find((p) => p.slug === patientSlug);
            return found?.label ?? patientSlug;
        },
        [walletPatientSearchResults],
    );

    // Debounced search for patients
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
                const url = WalletHistory.patients.search.url(team, {
                    query: { q: query },
                });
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
        [team],
    );

    const searchWalletPatients = useCallback(
        (rowIndex: number, query: string) => {
            if (walletDebounceTimerRefs.current[rowIndex]) {
                clearTimeout(walletDebounceTimerRefs.current[rowIndex]);
            }
            if (!query.trim()) {
                setWalletPatientSearchResults((prev) => ({
                    ...prev,
                    [rowIndex]: [],
                }));
                return;
            }
            setWalletPatientSearchLoading((prev) => ({
                ...prev,
                [rowIndex]: true,
            }));
            walletDebounceTimerRefs.current[rowIndex] = setTimeout(() => {
                const url = WalletHistory.patients.search.url(team, {
                    query: { q: query },
                });
                fetch(url, {
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                })
                    .then((res) => res.json())
                    .then((results) => {
                        setWalletPatientSearchResults((prev) => ({
                            ...prev,
                            [rowIndex]: results,
                        }));
                        setWalletPatientSearchLoading((prev) => ({
                            ...prev,
                            [rowIndex]: false,
                        }));
                    })
                    .catch(() => {
                        setWalletPatientSearchLoading((prev) => ({
                            ...prev,
                            [rowIndex]: false,
                        }));
                    });
            }, 300);
        },
        [team],
    );

    useEffect(() => {
        if (!patientSearchOpen) return;
        const handleClick = (event: MouseEvent) => {
            if (
                patientSearchContainerRef.current &&
                !patientSearchContainerRef.current.contains(
                    event.target as Node,
                )
            ) {
                setPatientSearchOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [patientSearchOpen]);

    useEffect(() => {
        const openRows = Object.entries(walletPatientSearchOpen)
            .filter(([, isOpen]) => isOpen)
            .map(([index]) => Number(index));
        if (openRows.length === 0) return;
        const handleClick = (event: MouseEvent) => {
            openRows.forEach((rowIndex) => {
                const container =
                    walletPatientSearchContainerRefs.current[rowIndex];
                if (container && !container.contains(event.target as Node)) {
                    setWalletPatientSearchOpen((prev) => ({
                        ...prev,
                        [rowIndex]: false,
                    }));
                }
            });
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [walletPatientSearchOpen]);

    useEffect(() => {
        return () => {
            if (debounceTimerRef.current)
                clearTimeout(debounceTimerRef.current);
            Object.values(walletDebounceTimerRefs.current).forEach((timer) => {
                if (timer) clearTimeout(timer);
            });
            if (transferFromDebounceRef.current)
                clearTimeout(transferFromDebounceRef.current);
            if (transferToDebounceRef.current)
                clearTimeout(transferToDebounceRef.current);
            if (setBalanceDebounceRef.current)
                clearTimeout(setBalanceDebounceRef.current);
        };
    }, []);

    const searchTransferFromPatients = useCallback(
        (query: string) => {
            if (transferFromDebounceRef.current)
                clearTimeout(transferFromDebounceRef.current);
            if (!query.trim()) {
                setTransferFromSearchResults([]);
                return;
            }
            setTransferFromSearchLoading(true);
            transferFromDebounceRef.current = setTimeout(() => {
                fetch(
                    WalletHistory.patients.negativeBalance.search.url(team, {
                        query: { q: query },
                    }),
                    { headers: { 'X-Requested-With': 'XMLHttpRequest' } },
                )
                    .then((res) => res.json())
                    .then((results) => {
                        setTransferFromSearchResults(results);
                        setTransferFromSearchLoading(false);
                    })
                    .catch(() => setTransferFromSearchLoading(false));
            }, 300);
        },
        [team],
    );

    const searchTransferToPatients = useCallback(
        (query: string) => {
            if (transferToDebounceRef.current)
                clearTimeout(transferToDebounceRef.current);
            if (!query.trim()) {
                setTransferToSearchResults([]);
                return;
            }
            setTransferToSearchLoading(true);
            transferToDebounceRef.current = setTimeout(() => {
                fetch(
                    WalletHistory.patients.search.url(team, {
                        query: { q: query },
                    }),
                    { headers: { 'X-Requested-With': 'XMLHttpRequest' } },
                )
                    .then((res) => res.json())
                    .then((results) => {
                        setTransferToSearchResults(results);
                        setTransferToSearchLoading(false);
                    })
                    .catch(() => setTransferToSearchLoading(false));
            }, 300);
        },
        [team],
    );

    useEffect(() => {
        if (!transferFromSearchOpen) return;
        const handleClick = (event: MouseEvent) => {
            if (
                transferFromContainerRef.current &&
                !transferFromContainerRef.current.contains(event.target as Node)
            )
                setTransferFromSearchOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [transferFromSearchOpen]);

    useEffect(() => {
        if (!transferToSearchOpen) return;
        const handleClick = (event: MouseEvent) => {
            if (
                transferToContainerRef.current &&
                !transferToContainerRef.current.contains(event.target as Node)
            )
                setTransferToSearchOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [transferToSearchOpen]);

    useEffect(() => {
        if (!setBalanceSearchOpen) return;
        const handleClick = (event: MouseEvent) => {
            if (
                setBalanceContainerRef.current &&
                !setBalanceContainerRef.current.contains(event.target as Node)
            )
                setSetBalanceSearchOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [setBalanceSearchOpen]);

    const getTransferFromLabel = useCallback(
        (slug: string) => {
            if (!slug) return '';
            const found = transferFromSearchResults.find(
                (p) => p.slug === slug,
            );
            return found?.label ?? slug;
        },
        [transferFromSearchResults],
    );

    const getTransferToLabel = useCallback(
        (slug: string) => {
            if (!slug) return '';
            const found = transferToSearchResults.find((p) => p.slug === slug);
            return found?.label ?? slug;
        },
        [transferToSearchResults],
    );

    const transferFromBalance = useMemo(
        () =>
            transferFromSearchResults.find(
                (p) => p.slug === transferFromPatient,
            )?.wallet ?? 0,
        [transferFromPatient, transferFromSearchResults],
    );
    const transferToBalance = useMemo(
        () =>
            transferToSearchResults.find((p) => p.slug === transferToPatient)
                ?.wallet ?? 0,
        [transferToPatient, transferToSearchResults],
    );

    const submitTransfer = () => {
        if (transferProcessing) return;
        setTransferError(null);
        setTransferFieldErrors({});
        if (!transferFromPatient || !transferToPatient) {
            setTransferError(
                'Please select both source and destination patients.',
            );
            setTransferFieldErrors({
                from_patient_id: !transferFromPatient
                    ? 'Select a source patient.'
                    : '',
                to_patient_id: !transferToPatient
                    ? 'Select a destination patient.'
                    : '',
            });
            return;
        }
        if (transferFromPatient === transferToPatient) {
            setTransferError(
                'Source and destination patients must be different.',
            );
            setTransferFieldErrors({
                to_patient_id: 'Choose a different destination patient.',
            });
            return;
        }
        setTransferProcessing(true);
        router.post(
            WalletHistory.transfer.url(team),
            {
                from_patient_id: transferFromPatient,
                to_patient_id: transferToPatient,
            },
            {
                preserveScroll: true,
                onError: (errors: Record<string, string>) => {
                    setTransferFieldErrors(errors);
                    setTransferError(
                        Object.values(errors)[0] ?? 'Something went wrong.',
                    );
                },
                onSuccess: () => {
                    setTransferFieldErrors({});
                    setTransferOpen(false);
                },
                onFinish: () => setTransferProcessing(false),
            },
        );
    };

    const searchSetBalancePatients = useCallback(
        (query: string) => {
            if (setBalanceDebounceRef.current)
                clearTimeout(setBalanceDebounceRef.current);
            if (!query.trim()) {
                setSetBalanceSearchResults([]);
                return;
            }
            setSetBalanceSearchLoading(true);
            setBalanceDebounceRef.current = setTimeout(() => {
                fetch(
                    WalletHistory.patients.search.url(team, {
                        query: { q: query },
                    }),
                    { headers: { 'X-Requested-With': 'XMLHttpRequest' } },
                )
                    .then((res) => res.json())
                    .then((results) => {
                        setSetBalanceSearchResults(results);
                        setSetBalanceSearchLoading(false);
                    })
                    .catch(() => setSetBalanceSearchLoading(false));
            }, 300);
        },
        [team],
    );

    const parseSetBalanceAmount = (value: string): number | null => {
        if (value.trim() === '') return null;
        const amount = Number(value);
        return Number.isFinite(amount) ? Math.round(amount * 100) / 100 : null;
    };

    const addSetBalancePatient = (patient: PatientOption) => {
        setSetBalanceEntries((current) =>
            current.some((entry) => entry.slug === patient.slug)
                ? current
                : [
                      ...current,
                      {
                          slug: patient.slug,
                          label: patient.label,
                          currentWallet: patient.wallet,
                          wallet: '',
                      },
                  ],
        );
        setSetBalanceSearchQuery('');
        setSetBalanceSearchResults([]);
        setSetBalanceSearchOpen(false);
    };

    const setBalanceEntriesInvalid = setBalanceEntries.some(
        (entry) => parseSetBalanceAmount(entry.wallet) === null,
    );

    const openSetBalance = () => {
        setSetBalanceEntries([]);
        setSetBalanceSearchQuery('');
        setSetBalanceSearchResults([]);
        setSetBalanceError(null);
        setSetBalanceFieldErrors({});
        setSetBalanceOpen(true);
    };

    const submitSetBalance = () => {
        if (setBalanceProcessing) return;
        setSetBalanceError(null);
        setSetBalanceFieldErrors({});

        if (setBalanceEntries.length === 0) {
            setSetBalanceFieldErrors({
                patient_id: 'Select at least one patient.',
            });
            return;
        }
        if (setBalanceEntriesInvalid) {
            setSetBalanceError(
                'Enter an exact wallet balance for every selected patient.',
            );
            return;
        }

        setSetBalanceProcessing(true);
        router.post(
            WalletHistory.setBalance.bulk.url(team),
            {
                wallets: setBalanceEntries.map((entry) => ({
                    patient_id: entry.slug,
                    wallet: parseSetBalanceAmount(entry.wallet),
                })),
            },
            {
                preserveScroll: true,
                onError: (errors: Record<string, string>) => {
                    setSetBalanceFieldErrors(errors);
                    setSetBalanceError(
                        Object.values(errors)[0] ?? 'Something went wrong.',
                    );
                },
                onSuccess: () => {
                    setSetBalanceFieldErrors({});
                    setSetBalanceOpen(false);
                },
                onFinish: () => setSetBalanceProcessing(false),
            },
        );
    };

    const startCreate = () => {
        setEditing(null);
        setForm(emptyForm());
        setPatientSearchQuery('');
        setPatientSearchResults([]);
        setWalletPatientSearchQueries({});
        setWalletPatientSearchResults({});
        setWalletPatientSearchOpen({});
        setWalletPatientSearchLoading({});
        setError(null);
        setFieldErrors({});
        setPaymentMethodErrors([]);
        setOpen(true);
    };

    function updatePayment(index: number, patch: Partial<PaymentRow>) {
        setForm((current) => ({
            ...current,
            payments: current.payments.map((row, rowIndex) =>
                rowIndex === index ? { ...row, ...patch } : row,
            ),
        }));
    }

    function addPayment() {
        setForm((current) => ({
            ...current,
            payments: [...current.payments, emptyPayment()],
        }));
    }

    function removePayment(index: number) {
        setForm((current) => ({
            ...current,
            payments: current.payments.filter(
                (_, rowIndex) => rowIndex !== index,
            ),
        }));
    }

    const submit = (event?: React.FormEvent) => {
        event?.preventDefault();
        if (processing) return;

        setError(null);
        setFieldErrors({});
        setPaymentMethodErrors([]);

        if (!form.patient_id) {
            setError('Select a patient.');
            setFieldErrors({ patient_id: 'Select a patient.' });
            return;
        }

        const payload = {
            patient_id: form.patient_id,
            payments: form.payments.map((row) => ({
                method_id: row.method_id,
                amount: row.amount === '' ? 0 : row.amount,
                discount_percentage:
                    row.discount_percentage === ''
                        ? 0
                        : row.discount_percentage,
                discount_amount:
                    row.discount_amount === '' ? 0 : row.discount_amount,
                coupon_id: row.coupon_id === '' ? null : row.coupon_id,
                coupon_discount_amount:
                    row.coupon_discount_amount === ''
                        ? 0
                        : row.coupon_discount_amount,
                wallet_debit: row.wallet_debit === '' ? 0 : row.wallet_debit,
                wallet_patient_id:
                    row.wallet_patient_id === '' ? null : row.wallet_patient_id,
            })),
        };

        const options = {
            preserveScroll: true,
            onError: (errors: Record<string, string>) => {
                setFieldErrors(errors);
                const methodErrorKeys = Object.keys(errors).filter((key) =>
                    key.includes('method_id'),
                );
                if (methodErrorKeys.length > 0) {
                    const errorRows = methodErrorKeys
                        .map((key) => {
                            const match = key.match(
                                /payments\.(\d+)\.method_id/,
                            );
                            return match ? Number(match[1]) : -1;
                        })
                        .filter((row) => row >= 0);
                    if (errorRows.length > 0)
                        setPaymentMethodErrors([...new Set(errorRows)]);
                }
                const nonMethodErrors = Object.fromEntries(
                    Object.entries(errors).filter(
                        ([key]) => !key.includes('method_id'),
                    ),
                );
                if (Object.keys(nonMethodErrors).length > 0) {
                    setError(
                        Object.values(nonMethodErrors)[0] ??
                            'Something went wrong.',
                    );
                } else if (methodErrorKeys.length > 0) {
                    setError(
                        'Please select a payment method for the highlighted rows.',
                    );
                }
            },
            onSuccess: () => setOpen(false),
            onFinish: () => setProcessing(false),
        };

        setProcessing(true);

        if (editing) {
            // Edit keeps legacy single-row behavior (first row).
            const first = form.payments[0] ?? emptyPayment();
            const name = methodName(first);
            router.patch(
                WalletHistory.update.url({
                    current_team: team,
                    wallet_history: editing.id,
                }),
                {
                    patient_id: form.patient_id,
                    method_id: first.method_id,
                    credit:
                        name === 'Wallet'
                            ? '0'
                            : (name === 'Discount'
                                  ? first.discount_amount
                                  : name === 'Mercy Fund' ||
                                      name === 'Infant Formula'
                                    ? first.coupon_discount_amount
                                    : first.amount) || '0',
                    debit: name === 'Wallet' ? first.wallet_debit || '0' : '0',
                    discount_amount: first.discount_amount || '0',
                    coupon_id: first.coupon_id || null,
                    coupon_discount_amount: first.coupon_discount_amount || '0',
                    wallet_patient_id: first.wallet_patient_id || null,
                },
                options,
            );
        } else {
            router.post(WalletHistory.store.url(team), payload, options);
        }
    };

    const remove = () => {
        if (!deleting || deleteProcessing) return;

        setDeleteProcessing(true);
        setDeleteError(null);
        router.delete(
            WalletHistory.destroy.url({
                current_team: team,
                wallet_history: deleting.id,
            }),
            {
                preserveScroll: true,
                onSuccess: () => setDeleting(null),
                onError: (errors: Record<string, string>) =>
                    setDeleteError(
                        Object.values(errors)[0] ??
                            'Unable to delete transaction.',
                    ),
                onFinish: () => setDeleteProcessing(false),
            },
        );
    };

    const statCards = [
        {
            label: 'Total Deposits',
            value: stats.total_credit,
            icon: TrendingUp,
            color: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            label: 'Total Withdrawals',
            value: stats.total_debit,
            icon: TrendingDown,
            color: 'text-rose-600 dark:text-rose-400',
        },
        {
            label: 'Transactions',
            value: stats.total_count,
            icon: WalletCards,
            color: 'text-blue-600 dark:text-blue-400',
        },
        {
            label: 'Net Balance',
            value: stats.net_balance,
            icon: Calculator,
            color: 'text-amber-600 dark:text-amber-400',
        },
    ];

    return (
        <>
            <Head title="Wallet history" />
            <div className="flex w-full flex-col space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Heading
                        variant="small"
                        title="Wallet history"
                        description="Review deposits, withdrawals, payment methods, and patient balances."
                    />
                    <div className="flex items-center gap-2">
                        {canSetWalletBalance && (
                            <Button variant="outline" onClick={openSetBalance}>
                                <Calculator className="mr-2 h-4 w-4" />
                                Set balance
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            onClick={() => {
                                setTransferFromPatient('');
                                setTransferToPatient('');
                                setTransferFromSearchQuery('');
                                setTransferFromSearchResults([]);
                                setTransferToSearchQuery('');
                                setTransferToSearchResults([]);
                                setTransferError(null);
                                setTransferOpen(true);
                            }}
                        >
                            <ArrowRightLeft className="mr-2 h-4 w-4" />
                            Transfer wallet
                        </Button>
                        <Button onClick={startCreate}>
                            New wallet transaction
                        </Button>
                    </div>
                </div>
                <div className="flex flex-wrap items-end gap-2">
                    <form
                        className="flex flex-1 flex-wrap items-end gap-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            setFrom(today);
                            setTo(today);
                            visit({ q: search, from: null, to: null, page: 1 });
                        }}
                    >
                        <div className="space-y-1">
                            <Label htmlFor="wallet-search">
                                Patient or user
                            </Label>
                            <Input
                                id="wallet-search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search transactions"
                                className="max-w-sm"
                            />
                        </div>
                        <Button type="submit">Search</Button>
                    </form>

                    <div className="flex flex-wrap items-end gap-2">
                        <div className="space-y-1">
                            <Label htmlFor="wallet-from">From</Label>
                            <Input
                                id="wallet-from"
                                type="date"
                                value={from}
                                onChange={(event) =>
                                    setFrom(event.target.value)
                                }
                                className="w-40"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="wallet-to">To</Label>
                            <Input
                                id="wallet-to"
                                type="date"
                                value={to}
                                onChange={(event) => setTo(event.target.value)}
                                className="w-40"
                            />
                        </div>
                        <Button
                            type="button"
                            onClick={() =>
                                visit({
                                    from: from || null,
                                    to: to || null,
                                    page: 1,
                                })
                            }
                        >
                            Apply
                        </Button>
                        <Button
                            type="button"
                            onClick={() => {
                                setFrom(today);
                                setTo(today);
                                visit({ from: null, to: null, page: 1 });
                            }}
                        >
                            Clear
                        </Button>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <Card key={card.label}>
                                <CardHeader className="pb-2">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`rounded-lg bg-muted p-2`}
                                        >
                                            <Icon
                                                className={`h-4 w-4 ${card.color}`}
                                            />
                                        </div>
                                        <CardTitle className="text-sm font-medium text-muted-foreground">
                                            {card.label}
                                        </CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-semibold tabular-nums">
                                        {card.label === 'Transactions'
                                            ? card.value.toLocaleString()
                                            : `₦${card.value.toLocaleString()}`}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Hospital no.</TableHead>
                                    <TableHead>Patient</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Credit</TableHead>
                                    <TableHead>Debit</TableHead>
                                    <TableHead>Balance change</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {histories.data.length ? (
                                    histories.data.map((row) => (
                                        <TableRow key={row.id}>
                                            <TableCell>
                                                {row.patientId}
                                            </TableCell>
                                            <TableCell>
                                                {row.patientName ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {row.userName ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {row.billableType}
                                            </TableCell>
                                            <TableCell>
                                                {row.methodName ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                ₦{row.credit.toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                ₦{row.debit.toLocaleString()}
                                            </TableCell>
                                            <TableCell
                                                className={
                                                    row.balance < 0
                                                        ? 'font-semibold text-destructive'
                                                        : 'font-semibold text-emerald-700 dark:text-emerald-400'
                                                }
                                            >
                                                ₦
                                                {Math.abs(
                                                    row.balance,
                                                ).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                {row.createdAt
                                                    ? new Date(
                                                          row.createdAt,
                                                      ).toLocaleString()
                                                    : '—'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            aria-label={`Actions for transaction ${row.id}`}
                                                        >
                                                            <MoreHorizontal className="size-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={detailsRoute(
                                                                    {
                                                                        wallet_history:
                                                                            row.id,
                                                                    },
                                                                )}
                                                            >
                                                                <Info className="mr-2 h-4 w-4" />
                                                                Details
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={showReceipt(
                                                                    {
                                                                        wallet_history:
                                                                            row.id,
                                                                    },
                                                                )}
                                                            >
                                                                <FileText className="mr-2 h-4 w-4" />
                                                                Receipt
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            variant="destructive"
                                                            onClick={() => {
                                                                setDeleteError(
                                                                    null,
                                                                );
                                                                setDeleting(
                                                                    row,
                                                                );
                                                            }}
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={10}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            No wallet transactions found.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {histories.data.length > 0 && (
                                    <TableRow className="font-semibold">
                                        <TableCell
                                            colSpan={5}
                                            className="text-right"
                                        >
                                            Totals
                                        </TableCell>
                                        <TableCell>
                                            ₦
                                            {histories.data
                                                .reduce(
                                                    (sum, row) =>
                                                        sum + row.credit,
                                                    0,
                                                )
                                                .toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            ₦
                                            {histories.data
                                                .reduce(
                                                    (sum, row) =>
                                                        sum + row.debit,
                                                    0,
                                                )
                                                .toLocaleString()}
                                        </TableCell>
                                        <TableCell
                                            className={
                                                stats.net_balance < 0
                                                    ? 'font-semibold text-destructive'
                                                    : 'font-semibold text-emerald-700 dark:text-emerald-400'
                                            }
                                        >
                                            ₦
                                            {Math.abs(
                                                stats.net_balance,
                                            ).toLocaleString()}
                                        </TableCell>
                                        <TableCell colSpan={2} />
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <Pagination
                    meta={{
                        currentPage: histories.current_page,
                        lastPage: histories.last_page,
                        perPage: histories.per_page,
                        total: histories.total,
                    }}
                    onPageChange={(page) => visit({ page })}
                    onPerPageChange={(perPage) => visit({ perPage, page: 1 })}
                />
            </div>

            {/* Slide-over Sheet for new/edit wallet transaction */}
            <Sheet
                open={open}
                onOpenChange={(isOpen) => {
                    if (!isOpen) setOpen(false);
                }}
            >
                <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
                    <SheetHeader>
                        <SheetTitle>
                            {editing
                                ? 'Edit wallet transaction'
                                : 'New wallet transaction'}
                        </SheetTitle>
                        <SheetDescription>
                            Wallet method records a withdrawal; other methods
                            deposit credit.
                        </SheetDescription>
                    </SheetHeader>
                    <form onSubmit={submit} className="space-y-4 px-4 py-5">
                        {/* Patient search */}
                        <div
                            className="space-y-2"
                            ref={(el) => {
                                patientSearchContainerRef.current = el;
                            }}
                        >
                            <Label htmlFor="wallet-patient-search">
                                Patient{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <div className="relative">
                                {form.patient_id ? (
                                    <div className="flex items-center gap-2">
                                        <Input
                                            id="wallet-patient-search"
                                            value={getPatientLabel(
                                                form.patient_id,
                                            )}
                                            readOnly
                                            className="flex-1 bg-muted/50"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="shrink-0"
                                            aria-label="Clear selected patient"
                                            onClick={() => {
                                                setForm({
                                                    ...form,
                                                    patient_id: '',
                                                });
                                                setPatientSearchQuery('');
                                                setPatientSearchResults([]);
                                            }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <Input
                                        id="wallet-patient-search"
                                        ref={(el) => {
                                            patientSearchInputRef.current = el;
                                        }}
                                        placeholder="Search patient..."
                                        value={patientSearchQuery}
                                        onClick={() => {
                                            setPatientSearchOpen(true);
                                        }}
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            setPatientSearchQuery(value);
                                            searchPatients(value);
                                            setPatientSearchOpen(true);
                                        }}
                                    />
                                )}
                                {patientSearchOpen && !form.patient_id && (
                                    <div className="absolute right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover shadow-lg">
                                        {patientSearchLoading && (
                                            <div className="px-3 py-2 text-xs text-muted-foreground">
                                                Searching…
                                            </div>
                                        )}
                                        {!patientSearchLoading &&
                                            patientSearchResults.length === 0 &&
                                            patientSearchQuery?.trim() && (
                                                <div className="px-3 py-2 text-xs text-muted-foreground">
                                                    No patients found.
                                                </div>
                                            )}
                                        {patientSearchResults.map((patient) => (
                                            <button
                                                key={patient.slug}
                                                type="button"
                                                className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                                                onClick={() => {
                                                    setForm({
                                                        ...form,
                                                        patient_id:
                                                            patient.slug,
                                                    });
                                                    setPatientSearchQuery('');
                                                    setPatientSearchOpen(false);
                                                }}
                                            >
                                                {patient.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {form.patient_id && (
                                <p className="text-sm text-muted-foreground">
                                    Current wallet balance:{' '}
                                    <span className="font-medium text-foreground">
                                        ₦{patientBalance.toLocaleString()}
                                    </span>
                                </p>
                            )}
                            <InputError message={fieldErrors.patient_id} />
                        </div>

                        <div className="space-y-3 border-t pt-4">
                            <div>
                                <Label>Payment methods</Label>
                                <p className="text-xs text-muted-foreground">
                                    Add one or more methods for this
                                    transaction.
                                </p>
                            </div>

                            <div className="overflow-visible rounded-lg border">
                                <Table overflow="overflow-visible">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[58%] px-3 text-sm">
                                                Payment Method
                                            </TableHead>
                                            <TableHead className="w-[34%] px-3 text-sm">
                                                Amount
                                            </TableHead>
                                            <TableHead className="w-10 px-2" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {form.payments.map((row, index) => {
                                            const name = methodName(row);
                                            return (
                                                <TableRow key={index}>
                                                    <TableCell className="px-3 py-3 align-top whitespace-normal">
                                                        <div className="space-y-2">
                                                            <Label
                                                                htmlFor={`wallet-method-${index}`}
                                                                className="sr-only"
                                                            >
                                                                Payment method{' '}
                                                                {index + 1}
                                                            </Label>
                                                            <SelectNative
                                                                id={`wallet-method-${index}`}
                                                                value={
                                                                    row.method_id
                                                                }
                                                                className={
                                                                    paymentMethodErrors.includes(
                                                                        index,
                                                                    )
                                                                        ? 'border-destructive'
                                                                        : ''
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) => {
                                                                    const newMethodId =
                                                                        event
                                                                            .target
                                                                            .value;
                                                                    const newName =
                                                                        methodsById.get(
                                                                            Number(
                                                                                newMethodId,
                                                                            ),
                                                                        ) ?? '';
                                                                    updatePayment(
                                                                        index,
                                                                        {
                                                                            method_id:
                                                                                newMethodId,
                                                                            discount_percentage:
                                                                                '0',
                                                                            discount_amount:
                                                                                '',
                                                                            coupon_id:
                                                                                '',
                                                                            coupon_discount_amount:
                                                                                '',
                                                                            wallet_debit:
                                                                                '',
                                                                            wallet_patient_id:
                                                                                newName ===
                                                                                'Wallet'
                                                                                    ? row.wallet_patient_id
                                                                                    : '',
                                                                        },
                                                                    );
                                                                    setPaymentMethodErrors(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.filter(
                                                                                (
                                                                                    i,
                                                                                ) =>
                                                                                    i !==
                                                                                    index,
                                                                            ),
                                                                    );
                                                                }}
                                                            >
                                                                <option value="">
                                                                    Select
                                                                    method...
                                                                </option>
                                                                {methods.map(
                                                                    (
                                                                        method,
                                                                    ) => (
                                                                        <option
                                                                            key={
                                                                                method.id
                                                                            }
                                                                            value={String(
                                                                                method.id,
                                                                            )}
                                                                        >
                                                                            {
                                                                                method.name
                                                                            }
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </SelectNative>
                                                            <InputError
                                                                message={
                                                                    fieldErrors[
                                                                        `payments.${index}.method_id`
                                                                    ] ??
                                                                    (paymentMethodErrors.includes(
                                                                        index,
                                                                    )
                                                                        ? 'Please select a payment method.'
                                                                        : undefined)
                                                                }
                                                            />

                                                            {name ===
                                                                'Wallet' && (
                                                                <div
                                                                    className="space-y-2"
                                                                    ref={(
                                                                        el,
                                                                    ) => {
                                                                        walletPatientSearchContainerRefs.current[
                                                                            index
                                                                        ] = el;
                                                                    }}
                                                                >
                                                                    <Label>
                                                                        Debit
                                                                        from
                                                                        patient
                                                                        <span className="ml-1 font-normal text-muted-foreground">
                                                                            (optional,
                                                                            defaults
                                                                            to
                                                                            selected
                                                                            patient)
                                                                        </span>
                                                                    </Label>
                                                                    <div className="relative">
                                                                        {row.wallet_patient_id ? (
                                                                            <div className="flex items-center gap-2">
                                                                                <Input
                                                                                    value={getWalletPatientLabel(
                                                                                        index,
                                                                                        row.wallet_patient_id,
                                                                                    )}
                                                                                    readOnly
                                                                                    className="flex-1 bg-muted/50"
                                                                                />
                                                                                <Button
                                                                                    type="button"
                                                                                    variant="outline"
                                                                                    size="icon"
                                                                                    className="shrink-0"
                                                                                    aria-label="Clear debit patient"
                                                                                    onClick={() => {
                                                                                        updatePayment(
                                                                                            index,
                                                                                            {
                                                                                                wallet_patient_id:
                                                                                                    '',
                                                                                            },
                                                                                        );
                                                                                        setWalletPatientSearchQueries(
                                                                                            (
                                                                                                prev,
                                                                                            ) => ({
                                                                                                ...prev,
                                                                                                [index]:
                                                                                                    '',
                                                                                            }),
                                                                                        );
                                                                                        setWalletPatientSearchResults(
                                                                                            (
                                                                                                prev,
                                                                                            ) => ({
                                                                                                ...prev,
                                                                                                [index]:
                                                                                                    [],
                                                                                            }),
                                                                                        );
                                                                                    }}
                                                                                >
                                                                                    <X className="h-4 w-4" />
                                                                                </Button>
                                                                            </div>
                                                                        ) : (
                                                                            <Input
                                                                                ref={(
                                                                                    el,
                                                                                ) => {
                                                                                    walletPatientSearchInputRefs.current[
                                                                                        index
                                                                                    ] =
                                                                                        el;
                                                                                }}
                                                                                placeholder="Search patient to debit..."
                                                                                value={
                                                                                    walletPatientSearchQueries[
                                                                                        index
                                                                                    ] ??
                                                                                    ''
                                                                                }
                                                                                onClick={() =>
                                                                                    setWalletPatientSearchOpen(
                                                                                        (
                                                                                            prev,
                                                                                        ) => ({
                                                                                            ...prev,
                                                                                            [index]: true,
                                                                                        }),
                                                                                    )
                                                                                }
                                                                                onChange={(
                                                                                    event,
                                                                                ) => {
                                                                                    const value =
                                                                                        event
                                                                                            .target
                                                                                            .value;
                                                                                    updatePayment(
                                                                                        index,
                                                                                        {
                                                                                            wallet_patient_id:
                                                                                                '',
                                                                                        },
                                                                                    );
                                                                                    setWalletPatientSearchQueries(
                                                                                        (
                                                                                            prev,
                                                                                        ) => ({
                                                                                            ...prev,
                                                                                            [index]:
                                                                                                value,
                                                                                        }),
                                                                                    );
                                                                                    searchWalletPatients(
                                                                                        index,
                                                                                        value,
                                                                                    );
                                                                                    setWalletPatientSearchOpen(
                                                                                        (
                                                                                            prev,
                                                                                        ) => ({
                                                                                            ...prev,
                                                                                            [index]: true,
                                                                                        }),
                                                                                    );
                                                                                }}
                                                                            />
                                                                        )}
                                                                        {walletPatientSearchOpen[
                                                                            index
                                                                        ] &&
                                                                            !row.wallet_patient_id && (
                                                                                <div className="absolute right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover shadow-lg">
                                                                                    {walletPatientSearchLoading[
                                                                                        index
                                                                                    ] && (
                                                                                        <div className="px-3 py-2 text-xs text-muted-foreground">
                                                                                            Searching…
                                                                                        </div>
                                                                                    )}
                                                                                    {!walletPatientSearchLoading[
                                                                                        index
                                                                                    ] &&
                                                                                        (
                                                                                            walletPatientSearchResults[
                                                                                                index
                                                                                            ] ??
                                                                                            []
                                                                                        )
                                                                                            .length ===
                                                                                            0 &&
                                                                                        walletPatientSearchQueries[
                                                                                            index
                                                                                        ]?.trim() && (
                                                                                            <div className="px-3 py-2 text-xs text-muted-foreground">
                                                                                                No
                                                                                                patients
                                                                                                found.
                                                                                            </div>
                                                                                        )}
                                                                                    {(
                                                                                        walletPatientSearchResults[
                                                                                            index
                                                                                        ] ??
                                                                                        []
                                                                                    ).map(
                                                                                        (
                                                                                            patient,
                                                                                        ) => (
                                                                                            <button
                                                                                                key={
                                                                                                    patient.slug
                                                                                                }
                                                                                                type="button"
                                                                                                className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                                                                                                onClick={() => {
                                                                                                    updatePayment(
                                                                                                        index,
                                                                                                        {
                                                                                                            wallet_patient_id:
                                                                                                                patient.slug,
                                                                                                        },
                                                                                                    );
                                                                                                    setWalletPatientSearchQueries(
                                                                                                        (
                                                                                                            prev,
                                                                                                        ) => ({
                                                                                                            ...prev,
                                                                                                            [index]:
                                                                                                                '',
                                                                                                        }),
                                                                                                    );
                                                                                                    setWalletPatientSearchOpen(
                                                                                                        (
                                                                                                            prev,
                                                                                                        ) => ({
                                                                                                            ...prev,
                                                                                                            [index]: false,
                                                                                                        }),
                                                                                                    );
                                                                                                }}
                                                                                            >
                                                                                                {
                                                                                                    patient.label
                                                                                                }
                                                                                            </button>
                                                                                        ),
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                    </div>
                                                                    <InputError
                                                                        message={
                                                                            fieldErrors[
                                                                                `payments.${index}.wallet_patient_id`
                                                                            ]
                                                                        }
                                                                    />
                                                                    {row.wallet_patient_id && (
                                                                        <p className="text-xs text-muted-foreground">
                                                                            Wallet
                                                                            balance:{' '}
                                                                            <span className="font-medium text-foreground">
                                                                                ₦
                                                                                {(
                                                                                    (
                                                                                        walletPatientSearchResults[
                                                                                            index
                                                                                        ] ??
                                                                                        []
                                                                                    ).find(
                                                                                        (
                                                                                            p,
                                                                                        ) =>
                                                                                            p.slug ===
                                                                                            row.wallet_patient_id,
                                                                                    )
                                                                                        ?.wallet ??
                                                                                    0
                                                                                ).toLocaleString()}
                                                                            </span>
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}

                                                            {(name ===
                                                                'Mercy Fund' ||
                                                                name ===
                                                                    'Infant Formula') && (
                                                                <div className="space-y-2">
                                                                    <Label>
                                                                        Coupon
                                                                    </Label>
                                                                    <SelectNative
                                                                        value={
                                                                            row.coupon_id
                                                                        }
                                                                        onChange={(
                                                                            event,
                                                                        ) => {
                                                                            const selectedCoupon =
                                                                                coupons.find(
                                                                                    (
                                                                                        c,
                                                                                    ) =>
                                                                                        String(
                                                                                            c.id,
                                                                                        ) ===
                                                                                            event
                                                                                                .target
                                                                                                .value &&
                                                                                        c.patientId ===
                                                                                            form.patient_id,
                                                                                );
                                                                            updatePayment(
                                                                                index,
                                                                                {
                                                                                    coupon_id:
                                                                                        event
                                                                                            .target
                                                                                            .value,
                                                                                    coupon_discount_amount:
                                                                                        selectedCoupon
                                                                                            ? String(
                                                                                                  selectedCoupon.value,
                                                                                              )
                                                                                            : row.coupon_discount_amount,
                                                                                },
                                                                            );
                                                                        }}
                                                                    >
                                                                        <option value="">
                                                                            Select
                                                                            coupon...
                                                                        </option>
                                                                        {coupons
                                                                            .filter(
                                                                                (
                                                                                    c,
                                                                                ) =>
                                                                                    c.patientId ===
                                                                                        form.patient_id &&
                                                                                    (name ===
                                                                                    'Mercy Fund'
                                                                                        ? c.fundType ===
                                                                                          'mercy_fund'
                                                                                        : c.fundType ===
                                                                                          'infant_formula'),
                                                                            )
                                                                            .map(
                                                                                (
                                                                                    coupon,
                                                                                ) => (
                                                                                    <option
                                                                                        key={
                                                                                            coupon.id
                                                                                        }
                                                                                        value={String(
                                                                                            coupon.id,
                                                                                        )}
                                                                                    >
                                                                                        {
                                                                                            coupon.code
                                                                                        }{' '}
                                                                                        -{' '}
                                                                                        {coupon.type ===
                                                                                        'percentage'
                                                                                            ? `${coupon.value}%`
                                                                                            : `₦ ${coupon.value}`}{' '}
                                                                                        (Balance:
                                                                                        ₦{' '}
                                                                                        {
                                                                                            coupon.balance
                                                                                        }
                                                                                        )
                                                                                    </option>
                                                                                ),
                                                                            )}
                                                                    </SelectNative>
                                                                    <InputError
                                                                        message={
                                                                            fieldErrors[
                                                                                `payments.${index}.coupon_id`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="px-3 py-3 align-top whitespace-normal">
                                                        {name === 'Wallet' ? (
                                                            <Input
                                                                type="number"
                                                                min="0.01"
                                                                step="1"
                                                                value={
                                                                    row.wallet_debit
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updatePayment(
                                                                        index,
                                                                        {
                                                                            wallet_debit:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                placeholder="Withdrawal"
                                                            />
                                                        ) : name ===
                                                          'Discount' ? (
                                                            <Input
                                                                type="number"
                                                                min="0.01"
                                                                step="1"
                                                                value={
                                                                    row.discount_amount
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updatePayment(
                                                                        index,
                                                                        {
                                                                            discount_amount:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                placeholder="Discount"
                                                            />
                                                        ) : name ===
                                                              'Mercy Fund' ||
                                                          name ===
                                                              'Infant Formula' ? (
                                                            <Input
                                                                type="number"
                                                                min="0.01"
                                                                step="1"
                                                                value={
                                                                    row.coupon_discount_amount
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updatePayment(
                                                                        index,
                                                                        {
                                                                            coupon_discount_amount:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                placeholder="Amount"
                                                            />
                                                        ) : row.method_id ? (
                                                            <Input
                                                                type="number"
                                                                min="0.01"
                                                                step="1"
                                                                value={
                                                                    row.amount
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updatePayment(
                                                                        index,
                                                                        {
                                                                            amount: event
                                                                                .target
                                                                                .value,
                                                                        },
                                                                    )
                                                                }
                                                                placeholder="Amount"
                                                            />
                                                        ) : (
                                                            <div className="pt-2 text-sm text-muted-foreground">
                                                                —
                                                            </div>
                                                        )}
                                                        <InputError
                                                            message={
                                                                fieldErrors[
                                                                    `payments.${index}.amount`
                                                                ] ??
                                                                fieldErrors[
                                                                    `payments.${index}.discount_amount`
                                                                ] ??
                                                                fieldErrors[
                                                                    `payments.${index}.coupon_discount_amount`
                                                                ] ??
                                                                fieldErrors[
                                                                    `payments.${index}.wallet_debit`
                                                                ]
                                                            }
                                                        />
                                                    </TableCell>
                                                    <TableCell className="px-3 py-3 align-top whitespace-normal">
                                                        {form.payments.length >
                                                            1 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                className="size-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                                                                aria-label={`Remove payment method ${index + 1}`}
                                                                onClick={() =>
                                                                    removePayment(
                                                                        index,
                                                                    )
                                                                }
                                                            >
                                                                <X className="size-4" />
                                                            </Button>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                        {form.payments.length === 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={3}
                                                    className="py-8 text-center text-sm text-muted-foreground"
                                                >
                                                    No payment methods added.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="gap-1.5 text-xs"
                                onClick={addPayment}
                            >
                                <Plus className="size-3.5" />
                                Add payment method
                            </Button>

                            <div className="flex items-center justify-between rounded-md border bg-muted/30 px-4 py-3">
                                <span className="text-sm text-muted-foreground">
                                    Total
                                </span>
                                <span className="text-sm font-semibold tabular-nums">
                                    ₦{totalAmount.toLocaleString()}
                                </span>
                            </div>
                        </div>

                        {error ? (
                            <AlertError
                                errors={[error]}
                                title="Unable to save transaction"
                            />
                        ) : null}
                    </form>
                    <SheetFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={submit}
                            disabled={processing}
                        >
                            {processing
                                ? 'Saving...'
                                : `${editing ? 'Update' : 'Save'} transaction`}
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            {/* Transfer wallet modal */}
            {transferOpen && (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="w-full max-w-lg rounded-lg bg-background p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">
                                Transfer wallet balance
                            </h2>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setTransferOpen(false)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Transfer the entire negative balance from one
                            patient to another. The source patient&apos;s
                            balance will be set to zero.
                        </p>

                        {/* Transfer from patient */}
                        <div
                            className="space-y-2"
                            ref={(el) => {
                                transferFromContainerRef.current = el;
                            }}
                        >
                            <Label htmlFor="transfer-from-patient">
                                From patient{' '}
                                <span className="text-destructive">*</span>
                                <span className="ml-1 font-normal text-muted-foreground">
                                    (negative balance only)
                                </span>
                            </Label>
                            <div className="relative">
                                {transferFromPatient ? (
                                    <div className="flex items-center gap-2">
                                        <Input
                                            id="transfer-from-patient"
                                            value={getTransferFromLabel(
                                                transferFromPatient,
                                            )}
                                            readOnly
                                            className="flex-1 bg-muted/50"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="shrink-0"
                                            aria-label="Clear source patient"
                                            onClick={() => {
                                                setTransferFromPatient('');
                                                setTransferFromSearchQuery('');
                                                setTransferFromSearchResults(
                                                    [],
                                                );
                                            }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <Input
                                        id="transfer-from-patient"
                                        ref={(el) => {
                                            transferFromInputRef.current = el;
                                        }}
                                        placeholder="Search by hospital no or name..."
                                        value={transferFromSearchQuery}
                                        onClick={() => {
                                            setTransferFromSearchOpen(true);
                                        }}
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            setTransferFromSearchQuery(value);
                                            searchTransferFromPatients(value);
                                            setTransferFromSearchOpen(true);
                                        }}
                                    />
                                )}
                                {transferFromSearchOpen &&
                                    !transferFromPatient && (
                                        <div className="absolute right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover shadow-lg">
                                            {transferFromSearchLoading && (
                                                <div className="px-3 py-2 text-xs text-muted-foreground">
                                                    Searching…
                                                </div>
                                            )}
                                            {!transferFromSearchLoading &&
                                                transferFromSearchResults.length ===
                                                    0 &&
                                                transferFromSearchQuery?.trim() && (
                                                    <div className="px-3 py-2 text-xs text-muted-foreground">
                                                        No patients with
                                                        negative balance found.
                                                    </div>
                                                )}
                                            {transferFromSearchResults.map(
                                                (patient) => (
                                                    <button
                                                        key={patient.slug}
                                                        type="button"
                                                        className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                                                        onClick={() => {
                                                            setTransferFromPatient(
                                                                patient.slug,
                                                            );
                                                            setTransferFromSearchQuery(
                                                                '',
                                                            );
                                                            setTransferFromSearchOpen(
                                                                false,
                                                            );
                                                        }}
                                                    >
                                                        {patient.label}
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    )}
                            </div>
                            {transferFromPatient && (
                                <p className="text-sm text-destructive">
                                    Current balance:{' '}
                                    <span className="font-medium">
                                        ₦{transferFromBalance.toLocaleString()}
                                    </span>{' '}
                                    → will be set to ₦0
                                </p>
                            )}
                            <InputError
                                message={transferFieldErrors.from_patient_id}
                            />
                        </div>

                        {/* Arrow indicator */}
                        <div className="flex justify-center py-2">
                            <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
                        </div>

                        {/* Transfer to patient */}
                        <div
                            className="space-y-2"
                            ref={(el) => {
                                transferToContainerRef.current = el;
                            }}
                        >
                            <Label htmlFor="transfer-to-patient">
                                To patient{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <div className="relative">
                                {transferToPatient ? (
                                    <div className="flex items-center gap-2">
                                        <Input
                                            id="transfer-to-patient"
                                            value={getTransferToLabel(
                                                transferToPatient,
                                            )}
                                            readOnly
                                            className="flex-1 bg-muted/50"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="shrink-0"
                                            aria-label="Clear destination patient"
                                            onClick={() => {
                                                setTransferToPatient('');
                                                setTransferToSearchQuery('');
                                                setTransferToSearchResults([]);
                                            }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <Input
                                        id="transfer-to-patient"
                                        ref={(el) => {
                                            transferToInputRef.current = el;
                                        }}
                                        placeholder="Search by hospital no or name..."
                                        value={transferToSearchQuery}
                                        onClick={() => {
                                            setTransferToSearchOpen(true);
                                        }}
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            setTransferToSearchQuery(value);
                                            searchTransferToPatients(value);
                                            setTransferToSearchOpen(true);
                                        }}
                                    />
                                )}
                                {transferToSearchOpen && !transferToPatient && (
                                    <div className="absolute right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover shadow-lg">
                                        {transferToSearchLoading && (
                                            <div className="px-3 py-2 text-xs text-muted-foreground">
                                                Searching…
                                            </div>
                                        )}
                                        {!transferToSearchLoading &&
                                            transferToSearchResults.length ===
                                                0 &&
                                            transferToSearchQuery?.trim() && (
                                                <div className="px-3 py-2 text-xs text-muted-foreground">
                                                    No patients found.
                                                </div>
                                            )}
                                        {transferToSearchResults.map(
                                            (patient) => (
                                                <button
                                                    key={patient.slug}
                                                    type="button"
                                                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                                                    onClick={() => {
                                                        setTransferToPatient(
                                                            patient.slug,
                                                        );
                                                        setTransferToSearchQuery(
                                                            '',
                                                        );
                                                        setTransferToSearchOpen(
                                                            false,
                                                        );
                                                    }}
                                                >
                                                    {patient.label}
                                                </button>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>
                            {transferToPatient && (
                                <p className="text-sm text-muted-foreground">
                                    Current balance:{' '}
                                    <span className="font-medium text-foreground">
                                        ₦{transferToBalance.toLocaleString()}
                                    </span>
                                </p>
                            )}
                            <InputError
                                message={transferFieldErrors.to_patient_id}
                            />
                        </div>

                        {/* Transfer amount summary */}
                        {transferFromPatient && transferToPatient && (
                            <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-950/40">
                                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                                    Transfer amount: ₦
                                    {Math.abs(
                                        transferFromBalance,
                                    ).toLocaleString()}
                                </p>
                                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                    {getTransferFromLabel(transferFromPatient)}{' '}
                                    → {getTransferToLabel(transferToPatient)}
                                </p>
                            </div>
                        )}

                        {transferError && (
                            <div className="mt-3">
                                <AlertError
                                    errors={[transferError]}
                                    title="Unable to transfer balance"
                                />
                            </div>
                        )}

                        {/* Actions */}
                        <div className="mt-4 flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={transferProcessing}
                                onClick={() => setTransferOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={submitTransfer}
                                disabled={
                                    transferProcessing ||
                                    !transferFromPatient ||
                                    !transferToPatient
                                }
                            >
                                {transferProcessing
                                    ? 'Transferring...'
                                    : 'Confirm transfer'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Set exact wallet balance modal (administrators only) */}
            {canSetWalletBalance && setBalanceOpen && (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="w-full max-w-lg rounded-lg bg-background p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">
                                Set exact wallet balance
                            </h2>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSetBalanceOpen(false)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Search and add patients, then set each
                            patient&apos;s exact balance. The difference for
                            each wallet is recorded as an Adjustment.
                        </p>

                        <div
                            className="space-y-2"
                            ref={(el) => {
                                setBalanceContainerRef.current = el;
                            }}
                        >
                            <Label htmlFor="set-balance-patient">
                                Add patient{' '}
                                <span className="text-destructive">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    id="set-balance-patient"
                                    ref={(el) => {
                                        setBalanceInputRef.current = el;
                                    }}
                                    placeholder="Search by hospital no or name to add..."
                                    value={setBalanceSearchQuery}
                                    onClick={() => {
                                        setSetBalanceSearchOpen(true);
                                    }}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        setSetBalanceSearchQuery(value);
                                        searchSetBalancePatients(value);
                                        setSetBalanceSearchOpen(true);
                                    }}
                                />
                                {setBalanceSearchOpen && (
                                    <div className="absolute right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover shadow-lg">
                                        {setBalanceSearchLoading && (
                                            <div className="px-3 py-2 text-xs text-muted-foreground">
                                                Searching…
                                            </div>
                                        )}
                                        {!setBalanceSearchLoading &&
                                            setBalanceSearchResults.length ===
                                                0 &&
                                            setBalanceSearchQuery?.trim() && (
                                                <div className="px-3 py-2 text-xs text-muted-foreground">
                                                    No patients found.
                                                </div>
                                            )}
                                        {setBalanceSearchResults.map(
                                            (patient) => (
                                                <button
                                                    key={patient.slug}
                                                    type="button"
                                                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                                                    onClick={() =>
                                                        addSetBalancePatient(
                                                            patient,
                                                        )
                                                    }
                                                >
                                                    {patient.label} · ₦
                                                    {patient.wallet.toLocaleString()}
                                                </button>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>
                            <InputError
                                message={setBalanceFieldErrors.patient_id}
                            />
                            <InputError
                                message={setBalanceFieldErrors.wallets}
                            />
                        </div>

                        {setBalanceEntries.length > 0 && (
                            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">
                                {setBalanceEntries.map((entry, index) => {
                                    const target = parseSetBalanceAmount(
                                        entry.wallet,
                                    );
                                    const adjustment =
                                        target === null
                                            ? null
                                            : Math.round(
                                                  (target -
                                                      entry.currentWallet) *
                                                      100,
                                              ) / 100;

                                    return (
                                        <div
                                            key={entry.slug}
                                            className="space-y-2 rounded-md border p-3"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium">
                                                        {entry.label}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Current: ₦
                                                        {entry.currentWallet.toLocaleString()}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 shrink-0"
                                                    aria-label={`Remove ${entry.label}`}
                                                    onClick={() =>
                                                        setSetBalanceEntries(
                                                            (current) =>
                                                                current.filter(
                                                                    (item) =>
                                                                        item.slug !==
                                                                        entry.slug,
                                                                ),
                                                        )
                                                    }
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor={`set-balance-wallet-${entry.slug}`}
                                                >
                                                    Exact wallet balance (₦)
                                                </Label>
                                                <Input
                                                    id={`set-balance-wallet-${entry.slug}`}
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    value={entry.wallet}
                                                    onChange={(event) =>
                                                        setSetBalanceEntries(
                                                            (current) =>
                                                                current.map(
                                                                    (item) =>
                                                                        item.slug ===
                                                                        entry.slug
                                                                            ? {
                                                                                  ...item,
                                                                                  wallet: event
                                                                                      .target
                                                                                      .value,
                                                                              }
                                                                            : item,
                                                                ),
                                                        )
                                                    }
                                                />
                                                {adjustment !== null && (
                                                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                                        {adjustment > 0
                                                            ? `Adjustment: credit ₦${adjustment.toLocaleString()}`
                                                            : adjustment < 0
                                                              ? `Adjustment: debit ₦${Math.abs(adjustment).toLocaleString()}`
                                                              : 'No change — balance is already at this amount.'}
                                                    </p>
                                                )}
                                                <InputError
                                                    message={
                                                        setBalanceFieldErrors[
                                                            `wallets.${index}.wallet`
                                                        ]
                                                    }
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                                <p className="text-xs text-muted-foreground">
                                    Use a negative value to set a negative
                                    balance.
                                </p>
                            </div>
                        )}

                        {setBalanceError && (
                            <div className="mt-3">
                                <AlertError
                                    errors={[setBalanceError]}
                                    title="Unable to set wallet balance"
                                />
                            </div>
                        )}

                        <div className="mt-4 flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={setBalanceProcessing}
                                onClick={() => setSetBalanceOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={submitSetBalance}
                                disabled={
                                    setBalanceProcessing ||
                                    setBalanceEntries.length === 0 ||
                                    setBalanceEntriesInvalid
                                }
                            >
                                {setBalanceProcessing
                                    ? 'Setting...'
                                    : setBalanceEntries.length > 1
                                      ? `Set ${setBalanceEntries.length} balances`
                                      : 'Confirm set balance'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {deleteError ? (
                <div className="px-4 pb-4">
                    <AlertError
                        errors={[deleteError]}
                        title="Unable to delete transaction"
                    />
                </div>
            ) : null}
            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !deleteProcessing) {
                        setDeleting(null);
                        setDeleteError(null);
                    }
                }}
                title="Delete wallet transaction?"
                description="The transaction record will be removed from the history. This cannot be undone."
                confirmLabel={deleteProcessing ? 'Deleting...' : 'Delete'}
                processing={deleteProcessing}
                destructive
                onConfirm={remove}
            />
        </>
    );
}
