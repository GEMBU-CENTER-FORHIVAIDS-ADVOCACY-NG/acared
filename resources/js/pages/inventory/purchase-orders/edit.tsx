import { Head, Link, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import purchaseOrderRoutes from '@/routes/purchase-orders';
import type { Team } from '@/types';
import PurchaseOrderForm, {
    type InventoryOption,
    type MarkupOption,
    type PurchaseOrderFormData,
    type VendorOption,
} from './purchase-order-form';

export default function PurchaseOrderEdit({
    currencySymbol,
    purchaseOrder,
    vendors,
    markups,
    inventories,
}: {
    currencySymbol: string;
    purchaseOrder: PurchaseOrderFormData;
    vendors: VendorOption[];
    markups: MarkupOption[];
    inventories: InventoryOption[];
}) {
    const { currentTeam } = usePage<{ currentTeam?: Team | null }>().props;
    const teamSlug = currentTeam?.slug ?? '';

    return (
        <>
            <Head title="Edit purchase order" />
            <div className="flex w-full flex-col space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Heading
                        variant="small"
                        title="Edit purchase order"
                        description="Update the purchase order details and items."
                    />
                    <Button variant="outline" asChild>
                        <Link href={purchaseOrderRoutes.index.url(teamSlug)}>
                            Back to purchase orders
                        </Link>
                    </Button>
                </div>
                <PurchaseOrderForm
                    currencySymbol={currencySymbol}
                    purchaseOrder={purchaseOrder}
                    vendors={vendors}
                    markups={markups}
                    inventories={inventories}
                />
            </div>
        </>
    );
}

PurchaseOrderEdit.layout = (props: {
    currentTeam?: Team | null;
    purchaseOrder?: PurchaseOrderFormData;
}) => ({
    breadcrumbs: [
        {
            title: 'Purchase Orders',
            href: purchaseOrderRoutes.index.url(props.currentTeam?.slug),
        },
        {
            title: 'Edit',
            href:
                props.purchaseOrder?.id != null
                    ? purchaseOrderRoutes.edit.url({
                          current_team: props.currentTeam?.slug,
                          purchaseOrder: props.purchaseOrder.id,
                      })
                    : purchaseOrderRoutes.index.url(props.currentTeam?.slug),
        },
    ],
});
