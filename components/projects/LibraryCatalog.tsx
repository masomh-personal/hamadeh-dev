import { useMemo, useState } from "react";
import {
    HiChevronDown,
    HiExternalLink,
    HiPlay,
    HiSearch,
    HiX,
} from "react-icons/hi";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import { cn } from "@/lib/utils";

export interface CatalogCategoryOption {
    id: string;
    label: string;
}

export interface CatalogRowItem {
    id: string;
    name: string;
    subpath: string;
    category: string;
    detail: string;
    tldr: string;
    whenToUse: string;
    example: string;
    docsUrl: string;
    demoId?: string;
}

interface LibraryCatalogProps {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    accent: "primary" | "violet";
    categories: readonly CatalogCategoryOption[];
    items: readonly CatalogRowItem[];
    highlightedExamples?: Readonly<Record<string, string>>;
    onTryDemo?: (demoId: string) => void;
}

const ACCENT_STYLES = {
    primary: {
        activeChip: "border-primary/50 bg-primary/14 text-primary",
        subpath: "text-primary",
        tryBtn: "border-primary/40 bg-primary/10 text-primary hover:border-primary hover:bg-primary/18",
        focusRing: "focus-visible:ring-primary/60",
        hoverLink: "hover:text-primary",
        expandBorder: "border-l-primary/55",
        expandEyebrow: "text-primary",
    },
    violet: {
        activeChip: "border-violet/50 bg-violet/14 text-violet",
        subpath: "text-violet",
        tryBtn: "border-violet/40 bg-violet/10 text-violet hover:border-violet hover:bg-violet/18",
        focusRing: "focus-visible:ring-violet/60",
        hoverLink: "hover:text-violet",
        expandBorder: "border-l-violet/55",
        expandEyebrow: "text-violet",
    },
} as const;

export function LibraryCatalog({
    title,
    subtitle,
    searchPlaceholder,
    accent,
    categories,
    items,
    highlightedExamples,
    onTryDemo,
}: LibraryCatalogProps): React.ReactElement {
    const [query, setQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const styles = ACCENT_STYLES[accent];

    const filteredItems = useMemo(() => {
        const normalized = query.trim().toLowerCase();
        return items.filter((item) => {
            if (activeCategory !== "all" && item.category !== activeCategory) {
                return false;
            }
            if (!normalized) {
                return true;
            }
            return (
                item.name.toLowerCase().includes(normalized) ||
                item.subpath.toLowerCase().includes(normalized) ||
                item.detail.toLowerCase().includes(normalized) ||
                item.tldr.toLowerCase().includes(normalized) ||
                item.whenToUse.toLowerCase().includes(normalized)
            );
        });
    }, [items, activeCategory, query]);

    const toggleExpand = (id: string): void => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-bold text-heading">{title}</h2>
                <span className="font-mono text-xs text-content-muted">
                    {subtitle}
                </span>
            </div>

            <div className="surface-card radius-card overflow-hidden">
                <div className="space-y-3 border-b border-(--border) bg-surface-bar/60 p-4">
                    <div className="relative">
                        <HiSearch
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-content-muted"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={searchPlaceholder}
                            aria-label={searchPlaceholder}
                            className={cn(
                                "w-full rounded-lg border border-(--border) bg-surface py-2 pr-9 pl-9 text-sm text-heading placeholder:text-content-muted focus-visible:outline-hidden focus-visible:ring-2",
                                styles.focusRing
                            )}
                        />
                        {query ? (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label="Clear filter"
                                className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-content-muted hover:text-heading"
                            >
                                <HiX
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                />
                            </button>
                        ) : null}
                    </div>

                    <fieldset className="flex flex-wrap items-center gap-1.5 border-0 p-0">
                        <legend className="sr-only">Filter by category</legend>
                        <button
                            type="button"
                            onClick={() => setActiveCategory("all")}
                            aria-pressed={activeCategory === "all"}
                            className={cn(
                                "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2",
                                styles.focusRing,
                                activeCategory === "all"
                                    ? styles.activeChip
                                    : "border-(--border) bg-surface text-content-muted hover:text-heading"
                            )}
                        >
                            All ({items.length})
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setActiveCategory(cat.id)}
                                aria-pressed={activeCategory === cat.id}
                                className={cn(
                                    "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2",
                                    styles.focusRing,
                                    activeCategory === cat.id
                                        ? styles.activeChip
                                        : "border-(--border) bg-surface text-content-muted hover:text-heading"
                                )}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </fieldset>
                </div>

                {filteredItems.length === 0 ? (
                    <div className="p-8 text-center text-sm text-content-muted">
                        No matches for &ldquo;{query}&rdquo;.
                    </div>
                ) : (
                    <ul className="divide-y divide-(--border)">
                        {filteredItems.map((item) => {
                            const isExpanded = expandedId === item.id;
                            return (
                                <li
                                    key={item.id}
                                    className="transition-colors hover:bg-surface-bar/35"
                                >
                                    <div className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleExpand(item.id)
                                            }
                                            aria-expanded={isExpanded}
                                            className={cn(
                                                "min-w-0 flex-1 cursor-pointer text-left focus-visible:rounded focus-visible:outline-hidden focus-visible:ring-2",
                                                styles.focusRing
                                            )}
                                        >
                                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                                <span className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-heading">
                                                    <HiChevronDown
                                                        aria-hidden="true"
                                                        className={cn(
                                                            "h-3.5 w-3.5 shrink-0 text-content-muted transition-transform",
                                                            isExpanded &&
                                                                "rotate-180"
                                                        )}
                                                    />
                                                    <span>{item.name}</span>
                                                </span>
                                                <code
                                                    className={cn(
                                                        "font-mono text-xs",
                                                        styles.subpath
                                                    )}
                                                >
                                                    {item.subpath}
                                                </code>
                                                <span className="font-mono text-[0.7rem] text-content-muted">
                                                    {item.detail}
                                                </span>
                                            </div>
                                            <p className="mt-1 pl-5 text-xs leading-relaxed text-content-muted">
                                                {item.tldr}
                                            </p>
                                        </button>

                                        <div className="flex shrink-0 items-center gap-2 pl-5 sm:pl-0">
                                            {item.demoId && onTryDemo ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onTryDemo(item.demoId!)
                                                    }
                                                    className={cn(
                                                        "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[0.7rem] font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2",
                                                        styles.tryBtn,
                                                        styles.focusRing
                                                    )}
                                                >
                                                    <HiPlay
                                                        aria-hidden="true"
                                                        className="h-3 w-3"
                                                    />
                                                    <span>Try demo</span>
                                                </button>
                                            ) : null}
                                            <a
                                                href={item.docsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={cn(
                                                    "inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs font-medium text-content-muted no-underline transition-colors hover:no-underline focus-visible:outline-hidden focus-visible:ring-2",
                                                    styles.hoverLink,
                                                    styles.focusRing
                                                )}
                                            >
                                                <span>Docs</span>
                                                <HiExternalLink
                                                    aria-hidden="true"
                                                    className="h-3 w-3 opacity-70"
                                                />
                                            </a>
                                        </div>
                                    </div>

                                    {isExpanded ? (
                                        <div
                                            className={cn(
                                                "space-y-3 border-t border-l-2 border-t-(--border) bg-surface-bar/45 px-5 py-4 sm:pl-9",
                                                styles.expandBorder
                                            )}
                                        >
                                            <div className="space-y-1">
                                                <div
                                                    className={cn(
                                                        "font-mono text-[0.65rem] font-semibold uppercase tracking-wider",
                                                        styles.expandEyebrow
                                                    )}
                                                >
                                                    When to use it
                                                </div>
                                                <p className="text-sm leading-relaxed text-content">
                                                    {item.whenToUse}
                                                </p>
                                            </div>
                                            {highlightedExamples?.[item.id] ? (
                                                <div className="[&_.prose]:max-w-none [&_.prose_figure]:my-0">
                                                    <RichMarkdownContent
                                                        html={
                                                            highlightedExamples[
                                                                item.id
                                                            ]!
                                                        }
                                                    />
                                                </div>
                                            ) : (
                                                <pre className="overflow-x-auto rounded-lg border border-(--border) bg-surface p-3.5 font-mono text-xs leading-relaxed text-heading">
                                                    <code>{item.example}</code>
                                                </pre>
                                            )}
                                        </div>
                                    ) : null}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
