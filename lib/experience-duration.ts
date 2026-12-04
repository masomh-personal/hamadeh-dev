export interface YearMonth {
    year: number;
    /** 1-indexed calendar month (`1` = January, `12` = December). */
    month: number;
}

const FULL_MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
] as const;

export function formatMonthYear({ year, month }: YearMonth): string {
    const monthName = FULL_MONTH_NAMES[month - 1] ?? "";
    return `${monthName} ${year}`;
}

export function formatDuration(start: YearMonth, end: YearMonth): string {
    const totalMonths = Math.max(
        0,
        (end.year - start.year) * 12 + (end.month - start.month)
    );

    if (totalMonths === 0) {
        return "< 1 month";
    }

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const parts: string[] = [];

    if (years > 0) {
        parts.push(`${years} ${years === 1 ? "year" : "years"}`);
    }
    if (months > 0) {
        parts.push(`${months} ${months === 1 ? "month" : "months"}`);
    }

    return parts.join(", ");
}

export function formatTenureRange(
    start: YearMonth,
    end: YearMonth | "present",
    now: YearMonth
): string {
    const startLabel = formatMonthYear(start);
    const endDate = end === "present" ? now : end;
    const endLabel = end === "present" ? "Present" : formatMonthYear(endDate);
    return `${startLabel} – ${endLabel} (${formatDuration(start, endDate)})`;
}
