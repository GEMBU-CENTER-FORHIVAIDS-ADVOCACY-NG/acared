import { useEffect, useState } from 'react';
import Pagination from '@/components/pagination';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ConsultationDailyTimelineEvent } from '@/types';

type Props = {
    events: ConsultationDailyTimelineEvent[];
    onEventClick?: (event: ConsultationDailyTimelineEvent) => void;
};

type LaneKey = 'nursing' | 'consultation' | 'admission';

type Lane = {
    key: LaneKey;
    title: string;
    description: string;
    headerClass: string;
    countClass: string;
    emptyText: string;
};

const LANES: Lane[] = [
    {
        key: 'nursing',
        title: 'Nursing',
        description: 'Vital signs and nursing triage',
        headerClass:
            'border-sky-300 text-sky-800 dark:border-sky-500/40 dark:text-sky-300',
        countClass:
            'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
        emptyText: 'No patients in nursing',
    },
    {
        key: 'consultation',
        title: 'Consultation',
        description: 'Doctor consultations',
        headerClass:
            'border-amber-300 text-amber-800 dark:border-amber-500/40 dark:text-amber-300',
        countClass:
            'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
        emptyText: 'No patients in consultation',
    },
    {
        key: 'admission',
        title: 'Admission',
        description: 'Patients sent directly to a ward',
        headerClass:
            'border-violet-300 text-violet-800 dark:border-violet-500/40 dark:text-violet-300',
        countClass:
            'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
        emptyText: 'No patients for admission',
    },
];

const CATEGORY_BADGE: Record<string, string> = {
    art: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300',
    employee:
        'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300',
    'employee relation':
        'bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300',
    general: 'bg-muted text-muted-foreground',
};

function laneForEvent(event: ConsultationDailyTimelineEvent): LaneKey {
    if (
        event.type === 'admission' ||
        event.type === 'anc' ||
        event.type === 'nursing'
    ) {
        return event.type === 'admission' ? 'admission' : 'nursing';
    }

    return 'consultation';
}

function categoryBadge(categoryName: string | null): {
    label: string;
    className: string;
} {
    if (!categoryName) {
        return { label: 'General', className: CATEGORY_BADGE.general };
    }

    const lower = categoryName.toLowerCase();

    if (lower.includes('art')) {
        return { label: categoryName, className: CATEGORY_BADGE.art };
    }

    if (lower.includes('employee relation')) {
        return {
            label: categoryName,
            className: CATEGORY_BADGE['employee relation'],
        };
    }

    if (lower.includes('employee')) {
        return { label: categoryName, className: CATEGORY_BADGE.employee };
    }

    return { label: categoryName, className: CATEGORY_BADGE.general };
}

function parseTime(time: string): number {
    const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);

    if (!match) {
        return 0;
    }

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3].toUpperCase();

    if (period === 'AM' && hours === 12) {
        hours = 0;
    }

    if (period === 'PM' && hours !== 12) {
        hours += 12;
    }

    return hours * 60 + minutes;
}

export default function ReceptionScheduleBoard({
    events,
    onEventClick,
}: Props) {
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const sortedEvents = [...events].sort(
        (a, b) => parseTime(a.startsAt) - parseTime(b.startsAt),
    );
    const lastPage = Math.max(1, Math.ceil(sortedEvents.length / perPage));
    const activePage = Math.min(currentPage, lastPage);
    const pageEvents = sortedEvents.slice(
        (activePage - 1) * perPage,
        activePage * perPage,
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [events]);

    return (
        <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
                {LANES.map((lane) => {
                    const laneEvents = sortedEvents.filter(
                        (event) => laneForEvent(event) === lane.key,
                    );
                    const pageLaneEvents = pageEvents.filter(
                        (event) => laneForEvent(event) === lane.key,
                    );

                    return (
                        <section
                            key={lane.key}
                            aria-label={lane.title}
                            className="flex min-h-48 flex-col rounded-lg border bg-muted/20 p-3"
                        >
                            <header className="mb-3 border-l-[3px] pl-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <h3
                                        className={`text-sm font-semibold ${lane.headerClass}`}
                                    >
                                        {lane.title}
                                    </h3>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${lane.countClass}`}
                                    >
                                        {laneEvents.length}
                                    </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    {lane.description}
                                </p>
                            </header>

                            <div className="flex flex-1 flex-col gap-2">
                                {pageLaneEvents.length === 0 ? (
                                    <p className="rounded-md border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                                        {laneEvents.length === 0
                                            ? lane.emptyText
                                            : 'No patients in this category on this page'}
                                    </p>
                                ) : (
                                    pageLaneEvents.map((event) => {
                                        const clickable =
                                            lane.key !== 'admission' &&
                                            Boolean(onEventClick);
                                        const badge = categoryBadge(
                                            event.categoryName,
                                        );
                                        const targetLabel =
                                            event.type === 'admission'
                                                ? 'Ward'
                                                : event.type === 'nursing' ||
                                                    event.type === 'anc'
                                                  ? 'Nurse'
                                                  : 'Consultant';
                                        const handleClick = clickable
                                            ? onEventClick
                                            : undefined;

                                        const content = (
                                            <div className="w-full min-w-0">
                                                <div className="flex flex-wrap items-baseline gap-x-1 text-xs text-muted-foreground">
                                                    <span className="font-semibold text-foreground">
                                                        {event.startsAt}
                                                    </span>
                                                    {event.endsAt ? (
                                                        <span>
                                                            – {event.endsAt}
                                                        </span>
                                                    ) : null}
                                                </div>

                                                <div className="mt-1 w-full min-w-0">
                                                    <div className="text-sm leading-snug font-medium break-words text-foreground">
                                                        {event.title}
                                                    </div>
                                                </div>
                                            </div>
                                        );

                                        const className = [
                                            'group flex flex-col items-start rounded-lg border-l-[3px] bg-card px-2.5 py-2 shadow-sm',
                                            clickable
                                                ? 'cursor-pointer transition-shadow hover:shadow-md'
                                                : '',
                                        ]
                                            .filter(Boolean)
                                            .join(' ');

                                        const style = {
                                            backgroundColor: `${event.color || '#64748b'}15`,
                                            borderLeftColor:
                                                event.color || '#64748b',
                                        };

                                        return (
                                            <Tooltip key={event.id}>
                                                <TooltipTrigger asChild>
                                                    <div
                                                        role={
                                                            handleClick
                                                                ? 'button'
                                                                : undefined
                                                        }
                                                        tabIndex={0}
                                                        onClick={
                                                            handleClick
                                                                ? () =>
                                                                      handleClick(
                                                                          event,
                                                                      )
                                                                : undefined
                                                        }
                                                        onKeyDown={
                                                            handleClick
                                                                ? (
                                                                      keyboardEvent,
                                                                  ) => {
                                                                      if (
                                                                          keyboardEvent.key ===
                                                                              'Enter' ||
                                                                          keyboardEvent.key ===
                                                                              ' '
                                                                      ) {
                                                                          keyboardEvent.preventDefault();
                                                                          handleClick(
                                                                              event,
                                                                          );
                                                                      }
                                                                  }
                                                                : undefined
                                                        }
                                                        className={className}
                                                        style={style}
                                                    >
                                                        {content}
                                                    </div>
                                                </TooltipTrigger>
                                                <TooltipContent
                                                    align="start"
                                                    side="bottom"
                                                    className="space-y-2 border bg-popover p-3 text-popover-foreground shadow-md"
                                                >
                                                    <p className="font-semibold">
                                                        Patient information
                                                    </p>
                                                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                                                        <dt className="text-muted-foreground">
                                                            DOB
                                                        </dt>
                                                        <dd>
                                                            {event.birthDate ??
                                                                'Not recorded'}
                                                        </dd>
                                                        <dt className="text-muted-foreground">
                                                            Age
                                                        </dt>
                                                        <dd>
                                                            {event.age ??
                                                                'Not recorded'}
                                                        </dd>
                                                        <dt className="text-muted-foreground">
                                                            Gender
                                                        </dt>
                                                        <dd>
                                                            {event.gender ??
                                                                'Not recorded'}
                                                        </dd>
                                                        <dt className="text-muted-foreground">
                                                            Category
                                                        </dt>
                                                        <dd>
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                                                            >
                                                                {badge.label}
                                                            </span>
                                                        </dd>
                                                        <dt className="text-muted-foreground">
                                                            Destination
                                                        </dt>
                                                        <dd>
                                                            {event.destination}
                                                        </dd>
                                                        <dt className="text-muted-foreground">
                                                            {targetLabel}
                                                        </dt>
                                                        <dd>
                                                            {event.target ??
                                                                'Not assigned'}
                                                        </dd>
                                                    </dl>
                                                </TooltipContent>
                                            </Tooltip>
                                        );
                                    })
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>
            <Pagination
                meta={{
                    currentPage: activePage,
                    lastPage,
                    perPage,
                    total: sortedEvents.length,
                }}
                onPageChange={setCurrentPage}
                onPerPageChange={(value) => {
                    setPerPage(value);
                    setCurrentPage(1);
                }}
            />
        </div>
    );
}
