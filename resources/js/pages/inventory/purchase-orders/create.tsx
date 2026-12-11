import { Head, Link, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import purchaseOrderRoutes from '@/routes/purchase-orders';
import type { Team } from '@/types';
import PurchaseOrderForm, {
    type InventoryOption,
    type MarkupOption,
    type VendorOption,
} from './purchase-order-form';

export default function PurchaseOrderCreate({
    currencySymbol,
    nextSlug,
    vendors,
    markups,
    inventories,
}: {
    currencySymbol: string;
    nextSlug: string;
    vendors: VendorOption[];
    markups: MarkupOption[];
    inventories: InventoryOption[];
}) {
    const { currentTeam } = usePage<{ currentTeam?: Team | null }>().props;
    const teamSlug = currentTeam?.slug ?? '';

    return (
        <>
            <Head title="Create purchase order" />
            <div className="flex w-full flex-col space-y-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Heading
                        variant="small"
                        title="Create purchase order"
                        description="Add a new purchase order with items from a vendor."
                    />
                    <Button variant="outline" asChild>
                        <Link href={purchaseOrderRoutes.index.url(teamSlug)}>
                            Back to purchase orders
                        </Link>
                    </Button>
                </div>
                <PurchaseOrderForm
                    currencySymbol={currencySymbol}
                    nextSlug={nextSlug}
                    vendors={vendors}
                    markups={markups}
                    inventories={inventories}
                />
            </div>
        </>
    );
}

PurchaseOrderCreate.layout = (props: { currentTeam?: Team | null }) => ({
    breadcrumbs: [
        {
            title: 'Purchase Orders',
            href: purchaseOrderRoutes.index.url(props.currentTeam?.slug),
        },
        {
            title: 'Create',
            href: purchaseOrderRoutes.create.url(props.currentTeam?.slug),
        },
    ],
});
