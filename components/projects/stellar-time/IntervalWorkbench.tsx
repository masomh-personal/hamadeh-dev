import { useMemo, useState } from "react";
import { format } from "stellar-time/format";
import {
    dateRange,
    eachInterval,
    instantInterval,
    intervalDuration,
    subtractAll,
} from "stellar-time/interval";
import { getStellarTimeDemoById } from "@/lib/stellar-time-catalog";
import { TimeWorkbenchFrame, timePillClasses } from "./TimeWorkbenchFrame";

const MEETINGS = [
    {
        id: "standup",
        label: "09:30–10:00 Standup",
        start: "09:30",
        end: "10:00",
    },
    { id: "design", label: "11:00–12:30 Design", start: "11:00", end: "12:30" },
    { id: "sync", label: "14:00–15:00 Sync", start: "14:00", end: "15:00" },
    { id: "retro", label: "15:30–16:30 Retro", start: "15:30", end: "16:30" },
] as const;

export function IntervalWorkbench(): React.ReactElement {
    const [bookedIds, setBookedIds] = useState<string[]>([
        "standup",
        "design",
        "sync",
    ]);

    const meta = getStellarTimeDemoById("intervals");

    const toggleMeeting = (id: string): void => {
        setBookedIds((prev) =>
            prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
        );
    };

    const { freeSlots, totalFreeMinutes, billingCycles } = useMemo(() => {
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
        const freeMinutes = free.reduce(
            (sum, slot) =>
                sum + intervalDuration(slot).total({ unit: "minutes" }),
            0
        );

        const billingRange = dateRange(
            Temporal.PlainDate.from("2026-01-31"),
            Temporal.PlainDate.from("2026-04-30"),
            "[)"
        );
        const cycles = [...eachInterval(billingRange, { months: 1 })].map(
            (part) => `${part.start.toString()} → ${part.end.toString()}`
        );

        return {
            freeSlots: free,
            totalFreeMinutes: freeMinutes,
            billingCycles: cycles,
        };
    }, [bookedIds]);

    return (
        <TimeWorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Booked", value: bookedIds.length },
                { label: "Free Slots", value: freeSlots.length },
                { label: "Free Time", value: `${totalFreeMinutes}m` },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    {MEETINGS.map((meeting) => (
                        <button
                            key={meeting.id}
                            type="button"
                            onClick={() => toggleMeeting(meeting.id)}
                            aria-pressed={bookedIds.includes(meeting.id)}
                            className={timePillClasses(
                                bookedIds.includes(meeting.id)
                            )}
                        >
                            {meeting.label}
                        </button>
                    ))}
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    Toggle meetings above to subtract them from a 09:00–17:00
                    UTC workday ({bookedIds.length} booked, {freeSlots.length}{" "}
                    open slots totaling {totalFreeMinutes} minutes). On the
                    right, v2 <code className="font-mono">eachInterval</code>{" "}
                    splits month-end billing cycles without drifting from the
                    31st.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <p className="font-mono text-xs font-bold text-violet">
                            subtractAll(work, booked)
                        </p>
                        <ul className="space-y-1.5">
                            {freeSlots.map((slot) => (
                                <li
                                    key={slot.start.toString()}
                                    className="flex items-center justify-between rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs"
                                >
                                    <span className="text-heading">
                                        {format(slot.start, "HH:mm", {
                                            timeZone: "UTC",
                                        })}
                                        –
                                        {format(slot.end, "HH:mm", {
                                            timeZone: "UTC",
                                        })}{" "}
                                        UTC
                                    </span>
                                    <span className="text-content-muted">
                                        {intervalDuration(slot).total({
                                            unit: "minutes",
                                        })}
                                        m
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <p className="font-mono text-xs font-bold text-secondary">
                            v2 eachInterval (non-drifting month-ends)
                        </p>
                        <p className="text-xs text-content-muted">
                            Splitting Jan 31 by 1 month computes{" "}
                            <code className="font-mono">start + n * step</code>{" "}
                            so Mar 31 never drifts to Mar 28:
                        </p>
                        <ul className="space-y-1.5">
                            {billingCycles.map((cycle) => (
                                <li
                                    key={cycle}
                                    className="rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading"
                                >
                                    {cycle}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </TimeWorkbenchFrame>
    );
}
