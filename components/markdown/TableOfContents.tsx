import type { MouseEvent, MutableRefObject, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { HiChevronDown } from "react-icons/hi";
import { cn } from "@/lib/utils";
import type { TocHeading } from "@/src/server/markdown";

export type TocAccent = "primary" | "secondary";

interface TableOfContentsProps {
    headings: readonly TocHeading[];
    accent?: TocAccent;
    title?: string;
    header?: ReactNode;
    footer?: ReactNode;
}

const ACCENT_STYLES: Record<
    TocAccent,
    {
        eyebrow: string;
        activeLink: string;
        activeOrb: string;
        focusRing: string;
        badge: string;
        spotlightClass: string;
    }
> = {
    primary: {
        eyebrow: "text-primary",
        activeLink: "text-primary font-semibold",
        activeOrb:
            "bg-primary opacity-100 shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_20%,transparent),0_0_10px_color-mix(in_srgb,var(--color-primary)_75%,transparent)]",
        focusRing: "focus-visible:ring-primary/60",
        badge: "border-primary/25 bg-primary/10 text-primary",
        spotlightClass: "heading-spotlight",
    },
    secondary: {
        eyebrow: "text-secondary",
        activeLink: "text-secondary font-semibold",
        activeOrb:
            "bg-secondary opacity-100 shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-secondary)_20%,transparent),0_0_10px_color-mix(in_srgb,var(--color-secondary)_75%,transparent)]",
        focusRing: "focus-visible:ring-secondary/60",
        badge: "border-secondary/25 bg-secondary/10 text-secondary",
        spotlightClass: "heading-spotlight-secondary",
    },
};

const SPOTLIGHT_CLASSES = [
    "heading-spotlight",
    "heading-spotlight-secondary",
] as const;

let spotlightCleanupTimer: ReturnType<typeof setTimeout> | undefined;
let spotlightTriggerTimer: ReturnType<typeof setTimeout> | undefined;

function triggerHeadingSpotlight(target: HTMLElement, accent: TocAccent): void {
    const spotlightClass = ACCENT_STYLES[accent].spotlightClass;
    target.classList.remove(...SPOTLIGHT_CLASSES);
    // Force reflow so rapid consecutive clicks replay the CSS arrival highlight.
    void target.offsetWidth;
    target.classList.add(spotlightClass);

    if (spotlightCleanupTimer !== undefined) {
        clearTimeout(spotlightCleanupTimer);
    }
    spotlightCleanupTimer = setTimeout(() => {
        target.classList.remove(...SPOTLIGHT_CLASSES);
        spotlightCleanupTimer = undefined;
    }, 1600);
}

function navigateToSection(
    event: MouseEvent<HTMLAnchorElement>,
    headingId: string,
    accent: TocAccent,
    onSelect?: (id: string) => void,
    clickLockUntilRef?: MutableRefObject<number>
): void {
    const target = document.getElementById(headingId);
    if (!target) {
        return;
    }

    event.preventDefault();
    if (clickLockUntilRef) {
        clickLockUntilRef.current = Date.now() + 900;
    }
    onSelect?.(headingId);
    window.history.replaceState(null, "", `#${headingId}`);

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const distance = Math.abs(target.getBoundingClientRect().top - 96);

    target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
    });

    if (reducedMotion) {
        return;
    }

    if (spotlightTriggerTimer !== undefined) {
        clearTimeout(spotlightTriggerTimer);
        spotlightTriggerTimer = undefined;
    }

    if (distance < 240) {
        triggerHeadingSpotlight(target, accent);
        return;
    }

    // Fire arrival spotlight once scrolling settles (with a fallback timer).
    let fired = false;
    const fireOnce = (): void => {
        if (fired) {
            return;
        }
        fired = true;
        window.removeEventListener("scrollend", fireOnce);
        if (spotlightTriggerTimer !== undefined) {
            clearTimeout(spotlightTriggerTimer);
            spotlightTriggerTimer = undefined;
        }
        triggerHeadingSpotlight(target, accent);
    };

    window.addEventListener("scrollend", fireOnce, {
        once: true,
        passive: true,
    });
    spotlightTriggerTimer = setTimeout(fireOnce, 420);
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
 * guide rail, centered glowing active orb (zero double borders), tight
 * vertical rhythm, deterministic scroll-spy, and smooth arrival spotlight.
 */
export function TableOfContents({
    headings,
    accent = "primary",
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

    const styles = ACCENT_STYLES[accent];

    return (
        <aside className="hidden lg:sticky lg:top-24 lg:-mx-1.5 lg:flex lg:max-h-[calc(100dvh-7rem)] lg:flex-col lg:self-start lg:px-1.5 lg:py-1">
            {header ? <div className="shrink-0">{header}</div> : null}
            {hasToc ? (
                <nav
                    aria-label="On this page"
                    className="min-h-0 flex-1 overflow-y-auto px-1"
                >
                    <p
                        className={cn(
                            "font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em]",
                            styles.eyebrow
                        )}
                    >
                        {title}
                    </p>
                    <ul className="relative mt-2.5 ml-1.5 border-l-[1.5px] border-(--border)">
                        {headings.map((heading) => {
                            const isActive = activeId === heading.id;
                            return (
                                <li key={heading.id} className="relative">
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            "pointer-events-none absolute -left-[4.75px] top-1/2 size-2 -translate-y-1/2 rounded-full transition-[opacity,box-shadow] duration-150",
                                            isActive
                                                ? styles.activeOrb
                                                : "opacity-0"
                                        )}
                                    />
                                    <a
                                        href={`#${heading.id}`}
                                        onClick={(event) =>
                                            navigateToSection(
                                                event,
                                                heading.id,
                                                accent,
                                                setActiveId,
                                                clickLockUntilRef
                                            )
                                        }
                                        aria-current={
                                            isActive ? "location" : undefined
                                        }
                                        className={cn(
                                            "block rounded-r-md py-1.5 pr-2 pl-4 text-[0.8125rem] leading-snug transition-colors duration-150",
                                            "focus-visible:outline-hidden focus-visible:ring-2",
                                            styles.focusRing,
                                            isActive
                                                ? styles.activeLink
                                                : "font-medium text-content-muted hover:text-heading"
                                        )}
                                    >
                                        {heading.text}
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
    accent = "primary",
    title = "On this page",
}: Omit<TableOfContentsProps, "header" | "footer">): React.ReactElement | null {
    const detailsRef = useRef<HTMLDetailsElement>(null);

    if (headings.length < 2) {
        return null;
    }

    const styles = ACCENT_STYLES[accent];

    return (
        <details
            ref={detailsRef}
            className="group mb-6 rounded-lg border border-(--border) bg-surface-bar lg:hidden"
        >
            <summary
                className={cn(
                    "flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold text-heading select-none focus-visible:rounded-lg focus-visible:outline-hidden focus-visible:ring-2 [&::-webkit-details-marker]:hidden",
                    styles.focusRing
                )}
            >
                <span className="inline-flex items-center gap-2">
                    <span
                        className={cn(
                            "font-mono text-xs font-bold uppercase tracking-[0.09em]",
                            styles.eyebrow
                        )}
                    >
                        {title}
                    </span>
                    <span
                        className={cn(
                            "rounded border px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold tabular-nums",
                            styles.badge
                        )}
                    >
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
                                    navigateToSection(
                                        event,
                                        heading.id,
                                        accent
                                    );
                                    if (detailsRef.current) {
                                        detailsRef.current.open = false;
                                    }
                                }}
                                className={cn(
                                    "flex items-baseline gap-2 py-0.5 text-sm text-content-muted transition-colors hover:text-heading focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2",
                                    styles.focusRing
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
