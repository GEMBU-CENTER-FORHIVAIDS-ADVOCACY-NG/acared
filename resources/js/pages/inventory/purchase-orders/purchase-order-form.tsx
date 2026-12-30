import { Link, router, usePage } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import AlertError from '@/components/alert-error';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import purchaseOrderRoutes from '@/routes/purchase-orders';
import type { Team } from '@/types';

export type VendorOption = {
    id: number;
    name: string;
};

export type MarkupOption = {
    id: number;
    name: string;
    value: number;
};

export type InventoryOption = {
    id: number;
    label: string;
    priceListName: string;
    drugFormName: string;
    priceListPrice: number | null;
};

export type PurchaseOrderFormData = {
    id: number;
    slug: string;
    vendor_id: number;
    discount: number;
    status: string;
    items: {
        id: number;
        inventory_id: number;
        markup_id: number;
        quantity: number;
        unitPrice: number;
        unitCost: number;
    }[];
};

type FormItem = {
    id: string;
    inventory_id: string;
    markup_id: string;
    // True when markup_id was derived from unit cost/price, not picked manually.
    markupAuto: boolean;
    quantity: string;
    unitCost: string;
    unitPrice: string;
};

function generateId() {
    return Math.random().toString(36).slice(2, 9);
}

function createEmptyItem(): FormItem {
    return {
        id: generateId(),
        inventory_id: '',
        markup_id: '',
        markupAuto: false,
        quantity: '',
        unitCost: '',
        unitPrice: '',
    };
}

export default function PurchaseOrderForm({
    currencySymbol,
    nextSlug,
    purchaseOrder,
    vendors,
    markups,
    inventories,
}: {
    currencySymbol: string;
    nextSlug?: string;
    purchaseOrder?: PurchaseOrderFormData | null;
    vendors: VendorOption[];
    markups: MarkupOption[];
    inventories: InventoryOption[];
}) {
    const { currentTeam } = usePage<{ currentTeam?: Team | null }>().props;
    const teamSlug = currentTeam?.slug ?? '';
    const editing = purchaseOrder ?? null;
    const [slug] = useState(editing?.slug ?? nextSlug ?? '');
    const [vendorId, setVendorId] = useState(
        editing ? String(editing.vendor_id) : '',
    );
    const [discount, setDiscount] = useState(
        editing ? String(editing.discount) : '0',
    );
    const [items, setItems] = useState<FormItem[]>(() =>
        editing && editing.items.length
            ? editing.items.map((item) => ({
                  id: String(item.id),
                  inventory_id: String(item.inventory_id),
                  markup_id: String(item.markup_id ?? ''),
                  markupAuto: false,
                  quantity: String(item.quantity),
                  unitCost: String(item.unitCost),
                  unitPrice: String(item.unitPrice),
              }))
            : [createEmptyItem()],
    );
    const [processing, setProcessing] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [formFieldErrors, setFormFieldErrors] = useState<
        Record<string, string>
    >({});

    const { subPrice, subCost } = useMemo(() => {
        let sp = 0;
        let sc = 0;
        items.forEach((item) => {
            const qty = parseFloat(item.quantity) || 0;
            const price = parseFloat(item.unitPrice) || 0;
            const cost = parseFloat(item.unitCost) || 0;
            sp += qty * price;
            sc += qty * cost;
        });
        return { subPrice: sp, subCost: sc };
    }, [items]);

    const total = useMemo(() => {
        const disc = parseFloat(discount) || 0;
        return Math.max(0, subCost - disc);
    }, [subCost, discount]);

    function formatCurrency(value: number) {
        return `${currencySymbol}${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function addItem() {
        setItems([...items, createEmptyItem()]);
    }

    function removeItem(id: string) {
        setItems(items.filter((item) => item.id !== id));
    }

    // Select the markup closest to the one implied by the unit price and cost.
    function applyDerivedMarkup(target: FormItem, price: number, cost: number) {
        if (price <= 0 || cost <= 0 || markups.length === 0) {
            return;
        }

        const implied = ((price - cost) / cost) * 100;

        if (implied < 0) {
            target.markup_id = '';
            target.markupAuto = true;
            return;
        }

        const closest = markups.reduce((best, markup) =>
            Math.abs(markup.value - implied) < Math.abs(best.value - implied)
                ? markup
                : best,
        );
        target.markup_id = String(closest.id);
        target.markupAuto = true;
    }

    function updateItem(id: string, field: keyof FormItem, value: string) {
        setItems(
            items.map((item) => {
                if (item.id !== id) return item;

                const updated = { ...item, [field]: value };

                if (field === 'markup_id') {
                    // A manually picked markup is no longer auto-derived.
                    updated.markupAuto = false;
                }

                if (
                    field === 'inventory_id' ||
                    field === 'markup_id' ||
                    field === 'unitCost'
                ) {
                    const markupId =
                        parseInt(
                            field === 'markup_id' ? value : item.markup_id,
                        ) || 0;
                    const cost =
                        parseFloat(
                            field === 'unitCost' ? value : item.unitCost,
                        ) || 0;
                    const markup = markups.find((m) => m.id === markupId);
                    const markupIsAuto =
                        field !== 'markup_id' &&
                        item.markupAuto === true &&
                        !!markup;

                    if (markup && !markupIsAuto && cost > 0) {
                        // Keep the unit price in step with the markup.
                        updated.unitPrice = String(
                            cost + (cost * markup.value) / 100,
                        );
                    } else if (field === 'inventory_id') {
                        // Show the item's price list price as its unit price.
                        const inventory = inventories.find(
                            (inv) => inv.id === parseInt(value),
                        );
                        updated.unitPrice =
                            inventory?.priceListPrice != null
                                ? String(inventory.priceListPrice)
                                : '';

                        if (cost > 0 && (!markup || markupIsAuto)) {
                            applyDerivedMarkup(
                                updated,
                                parseFloat(updated.unitPrice) || 0,
                                cost,
                            );
                        }
                    } else if (
                        field === 'unitCost' &&
                        (!markup || markupIsAuto) &&
                        cost > 0
                    ) {
                        // Auto-update the markup from the entered unit cost
                        // and the current (price list) unit price.
                        applyDerivedMarkup(
                            updated,
                            parseFloat(item.unitPrice) || 0,
                            cost,
                        );
                    }
                }

                return updated;
            }),
        );
    }

    function submit() {
        setProcessing(true);
        setFormError(null);
        setFormFieldErrors({});

        // Filter out empty items
        const validItems = items
            .filter((item) => item.inventory_id && item.quantity)
            .map((item) => ({
                inventory_id: parseInt(item.inventory_id),
                markup_id: parseInt(item.markup_id),
                quantity: parseFloat(item.quantity),
                unitPrice: parseFloat(item.unitPrice) || 0,
                unitCost: parseFloat(item.unitCost) || 0,
            }));

        // Validate that all items have a markup selected
        const missingMarkup = validItems.find((item) => !item.markup_id);
        if (missingMarkup) {
            setFormError('Please select a markup for all order items.');
            setFormFieldErrors({
                items: 'Select a markup for every order item.',
            });
            setProcessing(false);
            return;
        }

        const payload = {
            slug,
            vendor_id: Number(vendorId),
            discount: parseFloat(discount) || 0,
            status: editing ? editing.status : 'pending',
            items: validItems,
        };

        const options = {
            onError: (errors: Record<string, string>) => {
                setFormFieldErrors(errors);
                setFormError(
                    Object.values(errors)[0] ??
                        'Unable to save purchase order.',
                );
            },
            onFinish: () => setProcessing(false),
        };

        if (editing) {
            router.patch(
                purchaseOrderRoutes.update.url({
                    current_team: teamSlug,
                    purchaseOrder: editing.id,
                }),
                payload,
                options,
            );
        } else {
            router.post(
                purchaseOrderRoutes.store.url(teamSlug),
                payload,
                options,
            );
        }
    }

    return (
        <div className="flex flex-col gap-4">
            {/* Vendor */}
            <div className="space-y-2">
                <Label htmlFor="po-vendor">Vendor</Label>
                <Select value={vendorId} onValueChange={setVendorId}>
                    <SelectTrigger
                        id="po-vendor"
                        aria-invalid={!!formFieldErrors.vendor_id}
                    >
                        <SelectValue placeholder="Select a vendor" />
                    </SelectTrigger>
                    <SelectContent>
                        {vendors.map((v) => (
                            <SelectItem key={v.id} value={String(v.id)}>
                                {v.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={formFieldErrors.vendor_id} />
            </div>

            {/* Items Table */}
            <div className="space-y-2">
                <Label>Items</Label>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">#</TableHead>
                                <TableHead className="min-w-[280px]">
                                    Item
                                </TableHead>
                                <TableHead className="min-w-[160px]">
                                    Markup{' '}
                                    <span className="text-destructive">*</span>
                                </TableHead>
                                <TableHead className="w-28 min-w-28 text-right">
                                    Qty
                                </TableHead>
                                <TableHead className="w-28 text-right">
                                    Unit Cost
                                </TableHead>
                                <TableHead className="w-28 text-right">
                                    Unit Price
                                </TableHead>
                                <TableHead className="w-32 min-w-32 text-right">
                                    Subtotal
                                </TableHead>
                                <TableHead className="w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.map((item, index) => (
                                <TableRow key={item.id}>
                                    <TableCell className="text-muted-foreground">
                                        {index + 1}
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            value={item.inventory_id}
                                            onValueChange={(value) =>
                                                updateItem(
                                                    item.id,
                                                    'inventory_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                className="h-8 w-full"
                                                aria-label={`Inventory item ${index + 1}`}
                                            >
                                                <SelectValue placeholder="Select item" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {inventories.map((inv) => (
                                                    <SelectItem
                                                        key={inv.id}
                                                        value={String(inv.id)}
                                                    >
                                                        {inv.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            required
                                            value={item.markup_id}
                                            onValueChange={(value) =>
                                                updateItem(
                                                    item.id,
                                                    'markup_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                className="h-8 w-full"
                                                aria-label={`Markup for item ${index + 1}`}
                                                aria-invalid={
                                                    !!formFieldErrors.items
                                                }
                                            >
                                                <SelectValue placeholder="Markup" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {markups.map((m) => (
                                                    <SelectItem
                                                        key={m.id}
                                                        value={String(m.id)}
                                                    >
                                                        {m.name} ({m.value}%)
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            id={`po-quantity-${index}`}
                                            type="number"
                                            min="1"
                                            aria-label={`Quantity for item ${index + 1}`}
                                            value={item.quantity}
                                            onChange={(e) =>
                                                updateItem(
                                                    item.id,
                                                    'quantity',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-8 w-full text-right"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            id={`po-unit-cost-${index}`}
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            aria-label={`Unit cost for item ${index + 1}`}
                                            value={item.unitCost}
                                            onChange={(e) =>
                                                updateItem(
                                                    item.id,
                                                    'unitCost',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-8 w-full text-right"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            id={`po-unit-price-${index}`}
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            aria-label={`Unit price for item ${index + 1}`}
                                            value={item.unitPrice}
                                            onChange={(e) =>
                                                updateItem(
                                                    item.id,
                                                    'unitPrice',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-8 w-full text-right"
                                        />
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                        {formatCurrency(
                                            (parseFloat(item.quantity) || 0) *
                                                (parseFloat(item.unitCost) ||
                                                    0),
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {items.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                aria-label={`Remove item ${index + 1}`}
                                                onClick={() =>
                                                    removeItem(item.id)
                                                }
                                                className="h-8 w-8 p-0"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <InputError message={formFieldErrors.items} />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addItem}
                    className="w-full"
                >
                    <Plus className="mr-1 h-4 w-4" /> Add item
                </Button>
            </div>

            {/* Summary */}
            <div className="space-y-2 rounded-lg border p-3">
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                        Subtotal (Cost)
                    </span>
                    <span className="font-medium">
                        {formatCurrency(subCost)}
                    </span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                        Subtotal (Price)
                    </span>
                    <span className="font-medium">
                        {formatCurrency(subPrice)}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                    <Label
                        htmlFor="po-discount"
                        className="text-muted-foreground"
                    >
                        Discount
                    </Label>
                    <Input
                        id="po-discount"
                        type="number"
                        min="0"
                        step="0.01"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className="h-8 w-24 text-right"
                    />
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                </div>
            </div>

            <InputError message={formFieldErrors.discount} />
            {formError ? (
                <AlertError
                    errors={[formError]}
                    title="Unable to save purchase order"
                />
            ) : null}

            <div className="flex items-center gap-2">
                <Button variant="outline" disabled={processing} asChild>
                    <Link href={purchaseOrderRoutes.index.url(teamSlug)}>
                        Cancel
                    </Link>
                </Button>
                <Button disabled={processing || !vendorId} onClick={submit}>
                    {processing
                        ? 'Saving...'
                        : editing
                          ? 'Save purchase order'
                          : 'Create purchase order'}
                </Button>
            </div>
        </div>
    );
}
