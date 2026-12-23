import { useMemo, useState } from "react";
import {
    addBusinessDays,
    addBusinessHours,
    createBusinessCalendar,
    holidaysInYear,
    nextWorkingTime,
    subtractBusinessHours,
} from "stellar-time/business";
import { format } from "stellar-time/format";
import { getStellarTimeDemoById } from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

export function BusinessSlaWorkbench(): React.ReactElement {
    const [slaHours, setSlaHours] = useState(3);
    const meta = getStellarTimeDemoById("business");

    const sla = useMemo(() => {
        const calendar = createBusinessCalendar({
            holidays: [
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
            ],
            workingHours: {
                start: Temporal.PlainTime.from("09:00"),
                end: Temporal.PlainTime.from("17:00"),
                timeZone: "America/New_York",
            },
        });

        const ticketStart = Temporal.ZonedDateTime.from(
            "2026-07-02T16:00[America/New_York]"
        );
        const due = addBusinessHours(
            ticketStart,
            { hours: slaHours },
            calendar
        );
        const back = subtractBusinessHours(
            ticketStart,
            { hours: slaHours },
            calendar
        );
        const afterClose = ticketStart.add({ hours: 2 });
        const nextWork = nextWorkingTime(afterClose, calendar);
        const plus2Days = addBusinessDays(
            Temporal.PlainDate.from("2026-07-02"),
            2,
            calendar
        );
        const holidays = holidaysInYear(2026, calendar).map((d) =>
            d.toString()
        );

        return { ticketStart, due, back, nextWork, plus2Days, holidays };
    }, [slaHours]);

    return (
        <TimeWorkbenchFrame
            meta={meta}
            metrics={[
                { label: "SLA Window", value: `${slaHours}h` },
                { label: "Observed Holiday", value: "2026-07-03" },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    <span className="font-mono text-xs text-content-muted">
                        Working hours:
                    </span>
                    {[1, 3, 6, 10].map((hours) => (
                        <button
                            key={hours}
                            type="button"
                            onClick={() => setSlaHours(hours)}
                            className={timePillClasses(slaHours === hours)}
                        >
                            {hours}h SLA
                        </button>
                    ))}
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    A support ticket opens Thu Jul 2, 2026 at 4:00 PM EDT (1
                    hour before closing). Because Fri Jul 3 is observed
                    Independence Day, adding {slaHours} working hours skips the
                    holiday and weekend automatically.
                </p>

                <div className="space-y-3 rounded-lg border border-(--border) bg-surface-bar p-4">
                    <p className="font-mono text-xs text-content-muted">
                        Ticket opened{" "}
                        <strong className="text-heading">
                            {format(
                                sla.ticketStart,
                                "ddd MMM D, YYYY h:mm A zzz"
                            )}
                        </strong>{" "}
                        (Fri Jul 3 is observed Independence Day).
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-md border border-violet/45 bg-violet/10 p-3 font-mono text-xs">
                            <div className="text-[0.65rem] uppercase text-violet">
                                SLA Due (+{slaHours}h)
                            </div>
                            <div className="mt-1 font-semibold text-heading">
                                {format(sla.due, "ddd MMM D, h:mm A zzz")}
                            </div>
                        </div>

                        <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs">
                            <div className="text-[0.65rem] uppercase text-content-muted">
                                v2 subtractBusinessHours (-{slaHours}h)
                            </div>
                            <div className="mt-1 font-semibold text-heading">
                                {format(sla.back, "ddd MMM D, h:mm A zzz")}
                            </div>
                        </div>

                        <div className="rounded-md border border-(--border) bg-surface p-3 font-mono text-xs">
                            <div className="text-[0.65rem] uppercase text-content-muted">
                                v2 nextWorkingTime (after 6 PM Thu)
                            </div>
                            <div className="mt-1 font-semibold text-heading">
                                {format(sla.nextWork, "ddd MMM D, h:mm A zzz")}
                            </div>
                        </div>
                    </div>

                    <p className="font-mono text-xs text-content-muted">
                        2026 observed holidays:{" "}
                        <span className="text-heading">
                            {sla.holidays.join(", ")}
                        </span>{" "}
                        · +2 business days from Jul 2:{" "}
                        <span className="text-heading">
                            {sla.plus2Days.toString()}
                        </span>
                    </p>
                </div>
            </div>
        </TimeWorkbenchFrame>
    );
}
