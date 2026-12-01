/**
 * Coordinates the two-stage search lifecycle:
 * 1. Debounce while the user is typing (`debounceMs`).
 * 2. Minimum searching state (`searchDelayMs`) synced with optional async
 *    preparation (`prepare`, e.g., lazy index loading) so the indicator covers
 *    real latency on cold fetches and stays crisp rather than abrupt when cached.
 *
 * Timers are injectable so unit tests can verify every timing edge case
 * deterministically without real sleeps.
 */

export const SEARCH_DEBOUNCE_MS = 400;
export const SEARCH_DELAY_MS = 650;

export interface SearchTimerAdapter {
    setTimeout: (
        callback: () => void,
        ms: number
    ) => ReturnType<typeof setTimeout>;
    clearTimeout: (id: ReturnType<typeof setTimeout>) => void;
}

export interface BlogSearchSchedulerOptions {
    debounceMs?: number;
    searchDelayMs?: number;
    timers?: SearchTimerAdapter;
    prepare?: () => Promise<unknown>;
    onSearchingChange: (isSearching: boolean) => void;
    onCommit: (query: string) => void;
}

export interface BlogSearchScheduler {
    /** Schedules a debounced search for the latest input value. */
    schedule: (query: string) => void;
    /** Skips the debounce wait and enters the searching phase immediately. */
    submitImmediate: (query: string) => void;
    /** Cancels all pending timers and clears the searching state. */
    cancel: () => void;
}

const defaultTimers: SearchTimerAdapter = {
    setTimeout: (callback, ms) => globalThis.setTimeout(callback, ms),
    clearTimeout: (id) => globalThis.clearTimeout(id),
};

export function createBlogSearchScheduler({
    debounceMs = SEARCH_DEBOUNCE_MS,
    searchDelayMs = SEARCH_DELAY_MS,
    timers = defaultTimers,
    prepare,
    onSearchingChange,
    onCommit,
}: BlogSearchSchedulerOptions): BlogSearchScheduler {
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let searchTimer: ReturnType<typeof setTimeout> | null = null;
    let isSearching = false;
    let generation = 0;

    function setSearching(next: boolean): void {
        if (isSearching !== next) {
            isSearching = next;
            onSearchingChange(next);
        }
    }

    function clearTimers(): void {
        generation += 1;
        if (debounceTimer !== null) {
            timers.clearTimeout(debounceTimer);
            debounceTimer = null;
        }
        if (searchTimer !== null) {
            timers.clearTimeout(searchTimer);
            searchTimer = null;
        }
    }

    function beginSearch(query: string): void {
        clearTimers();

        if (!query) {
            setSearching(false);
            onCommit("");
            return;
        }

        const runId = generation;
        let timerDone = false;
        let prepareDone = !prepare;

        const maybeFinish = (): void => {
            if (runId !== generation) {
                return;
            }
            if (timerDone && prepareDone) {
                setSearching(false);
                onCommit(query);
            }
        };

        setSearching(true);
        searchTimer = timers.setTimeout(() => {
            searchTimer = null;
            timerDone = true;
            maybeFinish();
        }, searchDelayMs);

        if (prepare) {
            void Promise.resolve()
                .then(() => prepare())
                .catch(() => undefined)
                .finally(() => {
                    prepareDone = true;
                    maybeFinish();
                });
        }
    }

    return {
        schedule(query: string): void {
            clearTimers();
            setSearching(false);

            debounceTimer = timers.setTimeout(() => {
                debounceTimer = null;
                beginSearch(query);
            }, debounceMs);
        },

        submitImmediate(query: string): void {
            beginSearch(query);
        },

        cancel(): void {
            clearTimers();
            setSearching(false);
        },
    };
}
