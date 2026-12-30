import type { MouseEvent, MutableRefObject, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { HiChevronDown } from "react-icons/hi";
import { cn } from "@/lib/utils";
import type { TocHeading } from "@/src/server/markdown";

interface TableOfContentsProps {
    headings: readonly TocHeading[];
    title?: string;
    header?: ReactNode;
    footer?: ReactNode;
}

const FOCUS_RING_CLASS = "focus-visible:ring-(--section-color)";

let spotlightCleanupTimer: ReturnType<typeof setTimeout> | undefined;
let activeScrollCancel: (() => void) | undefined;

function triggerHeadingSpotlight(target: HTMLElement): void {
    target.classList.remove("heading-spotlight");
    // Force reflow so rapid consecutive clicks replay the CSS arrival highlight.
    void target.offsetWidth;
    target.classList.add("heading-spotlight");

    if (spotlightCleanupTimer !== undefined) {
        clearTimeout(spotlightCleanupTimer);
    }
    spotlightCleanupTimer = setTimeout(() => {
        target.classList.remove("heading-spotlight");
        spotlightCleanupTimer = undefined;
    }, 1600);
}

/**
 * Smoothly glides the viewport to `target` using cubic-out easing over
 * 320–520ms. Avoids TanStack Router's `scrollRestoration` hash-snap by
 * updating the URL hash on arrival and cancels immediately on user input.
 */
function smoothScrollToTarget(target: HTMLElement, onArrive: () => void): void {
    activeScrollCancel?.();

    const scrollMarginTop =
        Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) ||
        96;
    const startY = window.scrollY;
    const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = Math.min(
        maxScrollY,
        Math.max(
            0,
            target.getBoundingClientRect().top + startY - scrollMarginTop
        )
    );
    const delta = targetY - startY;

    if (Math.abs(delta) < 2) {
        onArrive();
        return;
    }

    const duration = Math.min(520, Math.max(300, Math.abs(delta) * 0.25));
    const startTime = performance.now();
    let rafId = 0;

    const cleanup = (): void => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("wheel", cancelOnInput);
        window.removeEventListener("touchstart", cancelOnInput);
        window.removeEventListener("keydown", cancelOnInput);
        activeScrollCancel = undefined;
    };

    const cancelOnInput = (): void => {
        cleanup();
    };

    activeScrollCancel = cleanup;
    window.addEventListener("wheel", cancelOnInput, { passive: true });
    window.addEventListener("touchstart", cancelOnInput, { passive: true });
    window.addEventListener("keydown", cancelOnInput, { passive: true });

    const step = (now: number): void => {
        const progress = Math.min(1, (now - startTime) / duration);
        // Cubic ease-out for a crisp, decelerating arrival
        const eased = 1 - Math.pow(1 - progress, 3);
        window.scrollTo({ top: startY + delta * eased, behavior: "instant" });

        if (progress < 1) {
            rafId = window.requestAnimationFrame(step);
            return;
        }

        cleanup();
        onArrive();
    };

    rafId = window.requestAnimationFrame(step);
}

function navigateToSection(
    event: MouseEvent<HTMLAnchorElement>,
    headingId: string,
    onSelect?: (id: string) => void,
    clickLockUntilRef?: MutableRefObject<number>
): void {
    const target = document.getElementById(headingId);
    if (!target) {
        return;
    }

    event.preventDefault();
    if (clickLockUntilRef) {
        clickLockUntilRef.current = Date.now() + 700;
    }
    onSelect?.(headingId);

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        window.history.replaceState(null, "", `#${headingId}`);
        return;
    }

    smoothScrollToTarget(target, () => {
        window.history.replaceState(null, "", `#${headingId}`);
        triggerHeadingSpotlight(target);
    });
}

function useActiveHeadingId(headings: readonly TocHeading[]): {
    activeId: string | null;
    setActiveId: (id: string) => void;
    clickLockUntilRef: MutableRefObject<number>;
} {
    const firstId = headings[0]?.id ?? null;
    const [selectedId, setSelectedId] = useState<string | null>(firstId);
    const clickLockUntilRef = useRef(0);
    const activeId = headings.some((h) => h.id === selectedId)
        ? selectedId
        : firstId;

    useEffect(() => {
        if (headings.length < 2) {
            return;
        }

        let rafId: number | null = null;

        const resolveActiveHeading = (): void => {
            rafId = null;
            if (Date.now() < clickLockUntilRef.current) {
                return;
            }

            const atBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 32;
            if (atBottom) {
                const lastHeading = headings[headings.length - 1];
                if (lastHeading) {
                    setSelectedId(lastHeading.id);
                }
                return;
            }

            let nextId = firstId;
            for (const heading of headings) {
                const el = document.getElementById(heading.id);
                if (!el) {
                    continue;
                }
                if (el.getBoundingClientRect().top <= 130) {
                    nextId = heading.id;
                } else {
                    break;
                }
            }

            if (nextId) {
                setSelectedId(nextId);
            }
        };

        const scheduleResolve = (): void => {
            if (rafId !== null) {
                return;
            }
            rafId = window.requestAnimationFrame(resolveActiveHeading);
        };

        const handleScrollEnd = (): void => {
            clickLockUntilRef.current = 0;
            scheduleResolve();
        };

        window.addEventListener("scroll", scheduleResolve, { passive: true });
        window.addEventListener("resize", scheduleResolve, { passive: true });
        window.addEventListener("scrollend", handleScrollEnd, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", scheduleResolve);
            window.removeEventListener("resize", scheduleResolve);
            window.removeEventListener("scrollend", handleScrollEnd);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [headings, firstId]);

    return { activeId, setActiveId: setSelectedId, clickLockUntilRef };
}

/**
 * Sticky desktop right-rail table of contents with a unified 1.5px vertical
 * guide rail, highlighted current section, tight
 * vertical rhythm, deterministic scroll-spy, and smooth arrival spotlight.
 */
export function TableOfContents({
    headings,
    title = "On this page",
    header,
    footer,
}: TableOfContentsProps): React.ReactElement | null {
    const hasToc = headings.length >= 2;
    const { activeId, setActiveId, clickLockUntilRef } = useActiveHeadingId(
        hasToc ? headings : []
    );

    if (!hasToc && !header && !footer) {
        return null;
    }

    return (
        <aside className="hidden lg:sticky lg:top-22 lg:-mx-1.5 lg:flex lg:max-h-[calc(100dvh-7rem)] lg:flex-col lg:self-start lg:px-1.5 lg:pb-1">
            {header ? <div className="shrink-0">{header}</div> : null}
            {hasToc ? (
                <nav
                    aria-label="On this page"
                    className="min-h-0 flex-1 overflow-y-auto px-1"
                >
                    <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-content-muted">
                        {title}
                    </p>
                    <ul className="relative mt-2.5 ml-1.5 border-l-[1.5px] border-(--border)">
                        {headings.map((heading) => {
                            const isActive = activeId === heading.id;
                            return (
                                <li key={heading.id} className="relative">
                                    {isActive ? (
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-y-0 -left-[1.5px] w-[3px] bg-(--section-color)"
                                        />
                                    ) : null}
                                    <a
                                        href={`#${heading.id}`}
                                        onClick={(event) =>
                                            navigateToSection(
                                                event,
                                                heading.id,
                                                setActiveId,
                                                clickLockUntilRef
                                            )
                                        }
                                        aria-current={
                                            isActive ? "location" : undefined
                                        }
                                        data-label={heading.text}
                                        className={cn(
                                            "grid rounded-r-md py-1.5 pr-2 pl-4 text-[0.8125rem] leading-snug transition-colors duration-150 motion-reduce:transition-none",
                                            // A hidden semibold copy holds the active height, so items never move.
                                            "after:invisible after:font-semibold after:content-[attr(data-label)] after:[grid-area:1/1]",
                                            "focus-visible:outline-hidden focus-visible:ring-2",
                                            FOCUS_RING_CLASS,
                                            isActive
                                                ? "bg-(--section-color)/(--active-strength) font-semibold text-(--section-color)"
                                                : "font-medium text-content-muted hover:text-heading"
                                        )}
                                    >
                                        <span className="[grid-area:1/1]">
                                            {heading.text}
                                        </span>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            ) : null}
            {footer ? <div className="shrink-0">{footer}</div> : null}
        </aside>
    );
}

/**
 * Compact collapsible table of contents rendered at the top of articles on
 * mobile/tablet viewports (`< lg`) so reading remains uncluttered.
 */
export function MobileTableOfContents({
    headings,
    title = "On this page",
}: Omit<TableOfContentsProps, "header" | "footer">): React.ReactElement | null {
    const detailsRef = useRef<HTMLDetailsElement>(null);

    if (headings.length < 2) {
        return null;
    }

    return (
        <details
            ref={detailsRef}
            className="group mb-6 rounded-lg border border-(--border) bg-surface-bar lg:hidden"
        >
            <summary
                className={cn(
                    "flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold text-heading select-none focus-visible:rounded-lg focus-visible:outline-hidden focus-visible:ring-2 [&::-webkit-details-marker]:hidden",
                    FOCUS_RING_CLASS
                )}
            >
                <span className="inline-flex items-center gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.09em] text-content-muted">
                        {title}
                    </span>
                    <span className="rounded border border-(--border) bg-(--surface-overlay) px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-content-muted tabular-nums">
                        {headings.length} sections
                    </span>
                </span>
                <HiChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-content-muted transition-transform duration-150 group-open:rotate-180 motion-reduce:transform-none"
                />
            </summary>
            <nav
                aria-label="Article sections"
                className="border-t border-(--border-subtle) px-4 py-3"
            >
                <ol className="space-y-1.5">
                    {headings.map((heading, index) => (
                        <li key={heading.id}>
                            <a
                                href={`#${heading.id}`}
                                onClick={(event) => {
                                    navigateToSection(event, heading.id);
                                    if (detailsRef.current) {
                                        detailsRef.current.open = false;
                                    }
                                }}
                                className={cn(
                                    "flex items-baseline gap-2 py-0.5 text-sm text-content-muted transition-colors hover:text-heading focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2",
                                    FOCUS_RING_CLASS
                                )}
                            >
                                <span className="font-mono text-xs text-content-muted tabular-nums">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <span>{heading.text}</span>
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>
        </details>
    );
}
