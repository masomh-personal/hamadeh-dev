import { compareTemporal } from "stellar-time/compare";
import { parsePlainDate } from "stellar-time/parse";

export interface RecencySortable {
    title: string;
    publishedAt?: string;
}

function tryParsePublishedDate(value?: string): Temporal.PlainDate | null {
    if (!value) {
        return null;
    }
    try {
        return parsePlainDate(value, "YYYY-MM-DD");
    } catch {
        return null;
    }
}

/**
 * Comparator that sorts dated items newest-first using `stellar-time/parse`
 * and `stellar-time/compare`, puts undated items last, and breaks same-day
 * ties alphabetically by title for deterministic builds.
 */
export function compareByRecency<T extends RecencySortable>(
    a: T,
    b: T
): number {
    const dateA = tryParsePublishedDate(a.publishedAt);
    const dateB = tryParsePublishedDate(b.publishedAt);

    if (dateA && dateB) {
        const dateDiff = compareTemporal(dateB, dateA);
        if (dateDiff !== 0) {
            return dateDiff;
        }
    } else if (a.publishedAt && b.publishedAt) {
        const dateDiff = b.publishedAt.localeCompare(a.publishedAt);
        if (dateDiff !== 0) {
            return dateDiff;
        }
    } else if (a.publishedAt) {
        return -1;
    } else if (b.publishedAt) {
        return 1;
    }

    return a.title.localeCompare(b.title);
}

/**
 * Selects the `count` most recently published items.
 * Dated items sort newest-first using `stellar-time/parse` and
 * `stellar-time/compare`, undated items sort last, and same-day ties break
 * alphabetically by title for deterministic builds.
 */
export function selectMostRecent<T extends RecencySortable>(
    items: readonly T[],
    count: number
): T[] {
    if (count <= 0) {
        return [];
    }

    return [...items].sort(compareByRecency).slice(0, count);
}
