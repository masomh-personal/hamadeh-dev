import { useMemo, useState } from "react";
import {
    addBusinessDays,
    addBusinessHours,
    createBusinessCalendar,
    holidaysInYear,
} from "stellar-time/business";
import { format } from "stellar-time/format";
import {
    instantInterval,
    intervalDuration,
    subtractAll,
} from "stellar-time/interval";
import {
    getTimeSubpathById,
    type TimeSubpathId,
} from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

interface IntervalBusinessWorkbenchProps {
    selected: TimeSubpathId;
    onSelect: (id: TimeSubpathId) => void;
}

const SUB_TABS: readonly { id: TimeSubpathId; label: string }[] = [
    { id: "interval", label: "Free-Busy Intervals" },
    { id: "business", label: "Business-Day SLA" },
];

const MEETINGS = [
    {
        id: "standup",
        label: "Standup 09:30–10:00",
        start: "09:30",
        end: "10:00",
    },
    {
        id: "design",
        label: "Design Review 11:00–12:30",
        start: "11:00",
        end: "12:30",
    },
    {
        id: "sync",
        label: "Customer Sync 14:00–15:00",
        start: "14:00",
        end: "15:00",
    },
    {
        id: "retro",
        label: "Sprint Retro 15:30–16:30",
        start: "15:30",
        end: "16:30",
    },
] as const;

export function IntervalBusinessWorkbench({
    selected,
    onSelect,
}: IntervalBusinessWorkbenchProps): React.ReactElement {
    const activeId: TimeSubpathId = SUB_TABS.some((t) => t.id === selected)
        ? selected
        : "interval";
    const meta = getTimeSubpathById(activeId);

    const [bookedIds, setBookedIds] = useState<string[]>([
        "standup",
        "design",
        "sync",
    ]);
    const [slaHours, setSlaHours] = useState<number>(3);
    const [bizDaysToAdd, setBizDaysToAdd] = useState<number>(2);

    const toggleMeeting = (id: string): void => {
        setBookedIds((prev) =>
            prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
        );
    };

    const freeBusy = useMemo(() => {
        const work = [
            instantInterval(
                Temporal.Instant.from("2026-06-15T09:00:00Z"),
                Temporal.Instant.from("2026-06-15T17:00:00Z")
            ),
        ];
        const busy = MEETINGS.filter((m) => bookedIds.includes(m.id)).map((m) =>
            instantInterval(
                Temporal.Instant.from(`2026-06-15T${m.start}:00Z`),
                Temporal.Instant.from(`2026-06-15T${m.end}:00Z`)
            )
        );
        const free = subtractAll(work, busy);
        const totalFreeMinutes = free.reduce(
            (sum, slot) =>
                sum +
                intervalDuration(slot).total({
                    unit: "minutes",
                }),
            0
        );
        return { free, totalFreeMinutes };
    }, [bookedIds]);

    const slaResult = useMemo(() => {
        const calendar = createBusinessCalendar({
            holidays: [
                {
                    kind: "fixed",
                    month: 1,
                    day: 1,
                    observance: "nearestWeekday",
                    name: "New Year's Day",
                },
                {
                    kind: "fixed",
                    month: 7,
                    day: 4,
                    observance: "nearestWeekday",
                    name: "Independence Day",
                },
                {
                    kind: "nthWeekday",
                    month: 11,
                    weekday: 4,
                    nth: 4,
                    name: "Thanksgiving",
                },
                {
                    kind: "fixed",
                    month: 12,
                    day: 25,
                    observance: "nearestWeekday",
                    name: "Christmas Day",
                },
            ],
            workingHours: {
                start: Temporal.PlainTime.from("09:00"),
                end: Temporal.PlainTime.from("17:00"),
                timeZone: "America/New_York",
            },
        });

        // Thursday 4:00 PM right before observed Independence Day (Friday 2026-07-03)
        const openedAt = Temporal.ZonedDateTime.from(
            "2026-07-02T16:00:00[America/New_York]"
        );
        const deadline = addBusinessHours(
            openedAt,
            { hours: slaHours },
            calendar
        );
        const settlement = addBusinessDays(
            openedAt.toPlainDate(),
            bizDaysToAdd,
            calendar
        );
        const holidays = holidaysInYear(2026, calendar);

        return { openedAt, deadline, settlement, holidays };
    }, [slaHours, bizDaysToAdd]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {SUB_TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onSelect(tab.id)}
                        className={timePillClasses(activeId === tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <TimeWorkbenchFrame
                meta={meta}
                metrics={
                    activeId === "interval"
                        ? [
                              {
                                  label: "Free Slots",
                                  value: freeBusy.free.length,
                              },
                              {
                                  label: "Available",
                                  value: `${(freeBusy.totalFreeMinutes / 60).toFixed(1)}h`,
                              },
                          ]
                        : [
                              {
                                  label: "2026 Holidays",
                                  value: slaResult.holidays.length,
                              },
                              {
                                  label: "SLA Budget",
                                  value: `${slaHours}h`,
                              },
                          ]
                }
            >
                {activeId === "interval" ? (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <div className="font-mono text-xs font-semibold text-content-muted">
                                Toggle Booked Meetings (Workday: 09:00–17:00
                                UTC)
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {MEETINGS.map((meeting) => {
                                    const active = bookedIds.includes(
                                        meeting.id
                                    );
                                    return (
                                        <button
                                            key={meeting.id}
                                            type="button"
                                            onClick={() =>
                                                toggleMeeting(meeting.id)
                                            }
                                            className={timePillClasses(active)}
                                        >
                                            {active ? "Booked: " : "Free: "}
                                            {meeting.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="rounded-lg border border-violet/35 bg-violet/8 p-4 font-mono text-xs">
                            <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                subtractAll(work, booked) — Open Windows
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                                {freeBusy.free.map((slot) => {
                                    const start = format(slot.start, "HH:mm", {
                                        timeZone: "UTC",
                                    });
                                    const end = format(slot.end, "HH:mm", {
                                        timeZone: "UTC",
                                    });
                                    const mins = intervalDuration(slot).total({
                                        unit: "minutes",
                                    });
                                    return (
                                        <span
                                            key={slot.start.toString()}
                                            className="rounded-md border border-secondary/40 bg-secondary/12 px-2.5 py-1 font-semibold text-heading"
                                        >
                                            {start}–{end} ({mins}m)
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ) : null}

                {activeId === "business" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="space-y-1">
                                <div className="font-mono text-[0.7rem] font-semibold text-content-muted">
                                    SLA Working Hours
                                </div>
                                <div className="flex gap-1.5">
                                    {[1, 3, 8, 12].map((h) => (
                                        <button
                                            key={h}
                                            type="button"
                                            onClick={() => setSlaHours(h)}
                                            className={timePillClasses(
                                                slaHours === h
                                            )}
                                        >
                                            +{h}h
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="font-mono text-[0.7rem] font-semibold text-content-muted">
                                    Business Days
                                </div>
                                <div className="flex gap-1.5">
                                    {[1, 2, 5].map((d) => (
                                        <button
                                            key={d}
                                            type="button"
                                            onClick={() => setBizDaysToAdd(d)}
                                            className={timePillClasses(
                                                bizDaysToAdd === d
                                            )}
                                        >
                                            +{d}d
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-violet/35 bg-violet/8 p-3.5 font-mono text-xs space-y-1.5">
                                <div className="text-[0.65rem] uppercase tracking-wider text-violet">
                                    addBusinessHours (Skips Fri Jul 3 Observed +
                                    Weekend)
                                </div>
                                <div className="text-content-muted">
                                    Ticket opened:{" "}
                                    <span className="text-heading">
                                        {format(
                                            slaResult.openedAt,
                                            "ddd, MMM D [at] h:mm A zzz"
                                        )}
                                    </span>
                                </div>
                                <div className="text-sm font-bold text-heading">
                                    SLA Due:{" "}
                                    {format(
                                        slaResult.deadline,
                                        "ddd, MMM D, YYYY [at] h:mm A zzz"
                                    )}
                                </div>
                            </div>

                            <div className="rounded-lg border border-(--border) bg-surface-bar p-3.5 font-mono text-xs space-y-1.5">
                                <div className="text-[0.65rem] uppercase tracking-wider text-content-muted">
                                    addBusinessDays &amp; holidaysInYear(2026)
                                </div>
                                <div className="text-heading font-semibold">
                                    +{bizDaysToAdd} business days:{" "}
                                    {format(
                                        slaResult.settlement,
                                        "ddd, MMM D, YYYY"
                                    )}
                                </div>
                                <div className="text-content-muted">
                                    Observed 2026:{" "}
                                    {slaResult.holidays
                                        .map((h) => h.toString())
                                        .join(", ")}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
            </TimeWorkbenchFrame>
        </div>
    );
}
