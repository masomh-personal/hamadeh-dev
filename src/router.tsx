import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

type PageTransition = Exclude<
    NonNullable<Parameters<typeof createRouter>[0]["defaultViewTransition"]>,
    boolean
>;

/**
 * Navigating again mid-transition aborts the first one and rejects its `ready`
 * promise, which TanStack Router never reads. The navigation still succeeds, so
 * only that abort is ignored.
 */
function ignoreAbortedTransitions(): void {
    const start = document.startViewTransition.bind(document);

    document.startViewTransition = (options) => {
        const transition = start(options);
        transition.ready.catch((error: unknown) => {
            if (
                !(error instanceof DOMException) ||
                error.name !== "AbortError"
            ) {
                throw error;
            }
        });
        return transition;
    };
}

/**
 * Crossfades between pages only, never for search or filter changes. Browsers
 * without transition types would skip these checks, so they get none.
 */
function getPageTransition(): PageTransition | false {
    if (
        typeof window === "undefined" ||
        !window.CSS?.supports("selector(:active-view-transition-type(page))")
    ) {
        return false;
    }

    ignoreAbortedTransitions();

    return {
        // The first load has no previous page. Transitioning it would delay
        // hydration and cause React #418 on unknown URLs.
        types: ({ fromLocation, pathChanged }) =>
            fromLocation &&
            pathChanged &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? ["page"]
                : false,
    };
}

export function getRouter() {
    return createRouter({
        routeTree,
        scrollRestoration: true,
        defaultPreload: "intent",
        defaultViewTransition: getPageTransition(),
    });
}

declare module "@tanstack/react-router" {
    interface Register {
        router: ReturnType<typeof getRouter>;
    }
}
