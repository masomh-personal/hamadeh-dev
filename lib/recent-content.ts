export interface RecencySortable {
    title: string;
    publishedAt?: string;
}

/**
 * Selects the `count` most recently published items.
 * Dated items sort newest-first (YYYY-MM-DD), undated items sort last,
 * and same-day ties break alphabetically by title for deterministic builds.
 */
export function selectMostRecent<T extends RecencySortable>(
    items: readonly T[],
    count: number
): T[] {
    if (count <= 0) {
        return [];
    }

    return [...items]
        .sort((a, b) => {
            if (a.publishedAt && b.publishedAt) {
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
        })
        .slice(0, count);
}
