import type { MouseEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { HiChevronDown } from "react-icons/hi";
import { cn } from "@/lib/utils";
import type { TocHeading } from "@/src/server/markdown";

export type TocAccent = "primary" | "secondary";

interface TableOfContentsProps {
    headings: readonly TocHeading[];
    accent?: TocAccent;
    title?: string;
    footer?: ReactNode;
}

const ACCENT_STYLES: Record<
    TocAccent,
    {
        eyebrow: string;
        activeLink: string;
        badge: string;
        spotlightClass: string;
    }
> = {
    primary: {
        eyebrow: "text-primary",
        activeLink:
            "border-primary/40 bg-primary/14 text-primary shadow-[0_0_16px_-4px_rgba(142,202,230,0.35)] before:bg-primary before:opacity-100",
        badge: "border-primary/25 bg-primary/10 text-primary",
        spotlightClass: "heading-spotlight",
    },
    secondary: {
        eyebrow: "text-secondary",
        activeLink:
            "border-secondary/40 bg-secondary/14 text-secondary shadow-[0_0_16px_-4px_rgba(149,213,178,0.35)] before:bg-secondary before:opacity-100",
        badge: "border-secondary/25 bg-secondary/10 text-secondary",
        spotlightClass: "heading-spotlight-secondary",
    },
};

const SPOTLIGHT_CLASSES = [
    "heading-spotlight",
    "heading-spotlight-secondary",
] as const;

let spotlightCleanupTimer: ReturnType<typeof setTimeout> | undefined;

function navigateToSection(
    event: MouseEvent<HTMLAnchorElement>,
    headingId: string,
    accent: TocAccent,
    onSelect?: (id: string) => void
): void {
    const target = document.getElementById(headingId);
    if (!target) {
        return;
    }

    event.preventDefault();
    onSelect?.(headingId);
    window.history.replaceState(null, "", `#${headingId}`);

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
    });

    if (reducedMotion) {
        return;
    }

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

function useActiveHeadingId(headings: readonly TocHeading[]): {
    activeId: string | null;
    setActiveId: (id: string) => void;
} {
    const firstId = headings[0]?.id ?? null;
    const [selectedId, setSelectedId] = useState<string | null>(firstId);
    const activeId = headings.some((h) => h.id === selectedId)
        ? selectedId
        : firstId;

    useEffect(() => {
        if (headings.length < 2) {
            return;
        }

        const elements = headings
            .map((h) => document.getElementById(h.id))
            .filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) {
            return;
        }

        const visibleIds = new Set<string>();

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        visibleIds.add(entry.target.id);
                    } else {
                        visibleIds.delete(entry.target.id);
                    }
                }

                if (visibleIds.size > 0) {
                    const topVisible = headings.find((h) =>
                        visibleIds.has(h.id)
                    );
                    if (topVisible) {
                        setSelectedId(topVisible.id);
                    }
                }
            },
            {
                rootMargin: "-96px 0px -65% 0px",
                threshold: 0,
            }
        );

        for (const el of elements) {
            observer.observe(el);
        }

        const handleScroll = (): void => {
            const atBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 24;
            if (atBottom) {
                const lastHeading = headings[headings.length - 1];
                if (lastHeading) {
                    setSelectedId(lastHeading.id);
                }
                return;
            }

            if (window.scrollY < 48 && firstId) {
                setSelectedId(firstId);
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", handleScroll);
        };
    }, [headings, firstId]);

    return { activeId, setActiveId: setSelectedId };
}

/**
 * Sticky desktop right-rail table of contents with scroll-spy glowing pill
 * indicator, phantom bold width reservation (prevents bold-induced wrapping),
 * smooth scroll + heading arrival spotlight, and optional footer slot.
 */
export function TableOfContents({
    headings,
    accent = "primary",
    title = "On this page",
    footer,
}: TableOfContentsProps): React.ReactElement | null {
    const hasToc = headings.length >= 2;
    const { activeId, setActiveId } = useActiveHeadingId(
        hasToc ? headings : []
    );

    if (!hasToc && !footer) {
        return null;
    }

    const styles = ACCENT_STYLES[accent];

    return (
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
            {hasToc ? (
                <nav aria-label="On this page">
                    <p
                        className={cn(
                            "px-1 font-mono text-[0.7rem] font-bold uppercase tracking-widest",
                            styles.eyebrow
                        )}
                    >
                        {title}
                    </p>
                    <ul className="mt-2.5 space-y-1">
                        {headings.map((heading) => {
                            const isActive = activeId === heading.id;
                            return (
                                <li key={heading.id}>
                                    <a
                                        href={`#${heading.id}`}
                                        aria-label={heading.text}
                                        onClick={(event) =>
                                            navigateToSection(
                                                event,
                                                heading.id,
                                                accent,
                                                setActiveId
                                            )
                                        }
                                        aria-current={
                                            isActive ? "location" : undefined
                                        }
                                        className={cn(
                                            "relative block rounded-md border py-1.5 pr-3 pl-4.5 text-[0.8125rem] leading-snug transition-[color,background-color,border-color,box-shadow] duration-150",
                                            "before:pointer-events-none before:absolute before:left-1.5 before:top-1/2 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded-full before:transition-opacity before:duration-150",
                                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                                            isActive
                                                ? styles.activeLink
                                                : "border-transparent text-content-muted before:opacity-0 hover:border-white/10 hover:bg-white/5 hover:text-heading"
                                        )}
                                    >
                                        <span className="grid">
                                            <span
                                                aria-hidden="true"
                                                className="invisible col-start-1 row-start-1 font-semibold select-none"
                                            >
                                                {heading.text}
                                            </span>
                                            <span
                                                className={cn(
                                                    "col-start-1 row-start-1",
                                                    isActive && "font-semibold"
                                                )}
                                            >
                                                {heading.text}
                                            </span>
                                        </span>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            ) : null}
            {footer}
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
}: Omit<TableOfContentsProps, "footer">): React.ReactElement | null {
    const detailsRef = useRef<HTMLDetailsElement>(null);

    if (headings.length < 2) {
        return null;
    }

    const styles = ACCENT_STYLES[accent];

    return (
        <details
            ref={detailsRef}
            className="group mb-6 rounded-lg border border-white/10 bg-surface-bar/70 lg:hidden"
        >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold text-heading select-none focus-visible:rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 [&::-webkit-details-marker]:hidden">
                <span className="inline-flex items-center gap-2">
                    <span
                        className={cn(
                            "font-mono text-xs uppercase tracking-wider",
                            styles.eyebrow
                        )}
                    >
                        {title}
                    </span>
                    <span
                        className={cn(
                            "rounded border px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold",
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
                className="border-t border-white/8 px-4 py-3"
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
                                className="flex items-baseline gap-2 py-0.5 text-sm text-content-muted transition-colors hover:text-heading focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                            >
                                <span className="font-mono text-xs text-content-subtle">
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
