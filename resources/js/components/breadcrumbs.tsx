import { Link, usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function Breadcrumbs({
    breadcrumbs,
}: {
    breadcrumbs: BreadcrumbItemType[];
}) {
    const page = usePage();
    const { currentTeam } = page.props;
    const pageSegments = page.component.split('/');
    const lastSegment = pageSegments.at(-1) ?? page.component;
    const resourceSegment = pageSegments.at(-2) ?? lastSegment;
    const resourceTitles: Record<string, string> = {
        admissions: 'Admission',
        billings: 'Billing',
        consultations: 'Consultation',
        patients: 'Patient',
        'purchase-orders': 'Purchase Order',
        'ward-rounds': 'Ward Round',
    };
    const resourceTitle =
        resourceTitles[resourceSegment] ??
        resourceSegment
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (letter) => letter.toUpperCase());
    const currentTitle =
        lastSegment === 'create'
            ? `New ${resourceTitle}`
            : lastSegment === 'edit'
              ? `Edit ${resourceTitle}`
              : lastSegment === 'show' || lastSegment === 'view'
                ? `${resourceTitle} details`
                : lastSegment === 'index'
                  ? resourceTitle
                  : lastSegment
                        .replace(/[-_]/g, ' ')
                        .replace(/\b\w/g, (letter) => letter.toUpperCase());
    const normalizeUrl = (url: string) =>
        url.split('?')[0].replace(/\/$/, '') || '/';
    const hasCurrentPage =
        breadcrumbs.length > 0 &&
        normalizeUrl(toUrl(breadcrumbs[breadcrumbs.length - 1].href)) ===
            normalizeUrl(page.url);
    const dashboardItem: BreadcrumbItemType = {
        title: 'Dashboard',
        href: currentTeam ? dashboard.url(currentTeam.slug) : '/',
    };
    const items: BreadcrumbItemType[] = [
        ...(breadcrumbs[0]?.title === 'Dashboard'
            ? breadcrumbs
            : [dashboardItem, ...breadcrumbs]),
        ...(!hasCurrentPage ? [{ title: currentTitle, href: page.url }] : []),
    ];

    return (
        <>
            {items.length > 0 && (
                <Breadcrumb className="min-w-0">
                    <BreadcrumbList className="min-w-0">
                        {items.map((item, index) => {
                            const isLast = index === items.length - 1;

                            return (
                                <Fragment key={index}>
                                    <BreadcrumbItem className="min-w-0">
                                        {isLast ? (
                                            <BreadcrumbPage className="break-words">
                                                {item.title}
                                            </BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink
                                                asChild
                                                className="break-words"
                                            >
                                                <Link href={item.href}>
                                                    {item.title}
                                                </Link>
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                    {!isLast && <BreadcrumbSeparator />}
                                </Fragment>
                            );
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            )}
        </>
    );
}
