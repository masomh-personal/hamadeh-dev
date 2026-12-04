import type { ReactNode } from "react";
import { useEffect, useState } from "react";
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
    }
> = {
    primary: {
        eyebrow: "text-primary",
        activeLink: "border-primary text-primary font-semibold",
        badge: "border-primary/25 bg-primary/10 text-primary",
    },
    secondary: {
        eyebrow: "text-secondary",
        activeLink: "border-secondary text-secondary font-semibold",
        badge: "border-secondary/25 bg-secondary/10 text-secondary",
    },
};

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
 * Sticky desktop right-rail table of contents with scroll-spy active indicator
 * and optional footer slot (e.g., series overview card).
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
                            "font-mono text-[0.7rem] font-bold uppercase tracking-widest",
                            styles.eyebrow
                        )}
                    >
                        {title}
                    </p>
                    <ul className="mt-3 space-y-1 border-l border-white/10">
                        {headings.map((heading) => {
                            const isActive = activeId === heading.id;
                            return (
                                <li key={heading.id}>
                                    <a
                                        href={`#${heading.id}`}
                                        onClick={() => setActiveId(heading.id)}
                                        aria-current={
                                            isActive ? "location" : undefined
                                        }
                                        className={cn(
                                            "-ml-px block border-l-2 py-1 pl-3 text-[0.8125rem] leading-snug transition-colors duration-150 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                                            isActive
                                                ? styles.activeLink
                                                : "border-transparent text-content-muted hover:border-white/25 hover:text-heading"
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
    if (headings.length < 2) {
        return null;
    }

    const styles = ACCENT_STYLES[accent];

    return (
        <details className="group mb-6 rounded-lg border border-white/10 bg-surface-bar/70 lg:hidden">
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
