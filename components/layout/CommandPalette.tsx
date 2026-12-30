import { Link as RouterLink, useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    HiCode,
    HiCube,
    HiDocumentText,
    HiLightningBolt,
    HiOutlineFolder,
    HiSearch,
    HiX,
} from "react-icons/hi";
import {
    buildCommandIndex,
    buildCommandItems,
    type CommandCategory,
    type CommandIndexPayload,
    type CommandItem,
    groupCommandItems,
    searchCommands,
} from "@/lib/command-palette";
import { AUTHOR_EMAIL } from "@/lib/site";
import { getResolvedTheme, setTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { sections } from "./sections";

let cachedPayload: CommandIndexPayload | null = null;
let inflightRequest: Promise<CommandIndexPayload | null> | null = null;

/**
 * Lazy-fetches `/command-index.json` once and caches it for subsequent opens.
 * Safe to call on hover/focus of the header search trigger.
 */
export function prefetchCommandIndex(): Promise<CommandIndexPayload | null> {
    if (cachedPayload) {
        return Promise.resolve(cachedPayload);
    }
    if (inflightRequest) {
        return inflightRequest;
    }
    if (typeof window === "undefined") {
        return Promise.resolve(null);
    }

    inflightRequest = fetch("/command-index.json")
        .then((response) => {
            if (!response.ok) {
                return null;
            }
            return response.json() as Promise<CommandIndexPayload>;
        })
        .then((data) => {
            if (data) {
                cachedPayload = data;
            }
            return data;
        })
        .catch(() => null)
        .finally(() => {
            inflightRequest = null;
        });

    return inflightRequest;
}

function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
        return false;
    }
    const tag = target.tagName;
    return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
    );
}

const SECTION_BY_HREF: Partial<
    Record<string, (typeof sections)[keyof typeof sections]>
> = {
    "/projects": sections.projects,
    "/components": sections.components,
    "/blog": sections.blog,
    "/practice": sections.practice,
    "/about": sections.about,
};

/** A section page shows that section's icon and color. */
function ItemIcon({ item }: { item: CommandItem }): React.ReactElement {
    const section = item.href ? SECTION_BY_HREF[item.href] : undefined;
    if (!section) {
        return <CategoryIcon category={item.category} />;
    }

    const Icon = section.icon;
    return (
        <Icon
            aria-hidden="true"
            data-accent={section.accent}
            className="section-tone h-4 w-4 shrink-0 text-(--section-color)"
        />
    );
}

function CategoryIcon({
    category,
}: {
    category: CommandCategory;
}): React.ReactElement {
    const iconClass = "h-4 w-4 shrink-0 text-content-muted";
    switch (category) {
        case "projects":
            return <HiCube aria-hidden="true" className={iconClass} />;
        case "pages":
            return <HiOutlineFolder aria-hidden="true" className={iconClass} />;
        case "writing":
            return <HiDocumentText aria-hidden="true" className={iconClass} />;
        case "practice":
            return <HiCode aria-hidden="true" className={iconClass} />;
        case "actions":
            return <HiLightningBolt aria-hidden="true" className={iconClass} />;
    }
}

interface CommandPaletteProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CommandPalette({
    isOpen,
    onOpenChange,
}: CommandPaletteProps): React.ReactElement | null {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const [payload, setPayload] = useState<CommandIndexPayload | null>(
        () => cachedPayload
    );
    const [fetchSettled, setFetchSettled] = useState(
        () => cachedPayload !== null
    );
    const [announcement, setAnnouncement] = useState("");

    const inputRef = useRef<HTMLInputElement>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);
    const activeItemRef = useRef<HTMLButtonElement | null>(null);

    const resolvedPayload = payload ?? cachedPayload;
    const isLoading = isOpen && resolvedPayload === null && !fetchSettled;

    const searchIndex = useMemo(
        () => buildCommandIndex(buildCommandItems(resolvedPayload)),
        [resolvedPayload]
    );

    const results = useMemo(
        () => searchCommands(searchIndex, query, 24),
        [searchIndex, query]
    );

    const groups = useMemo(() => groupCommandItems(results), [results]);

    // Flatten grouped order so ArrowUp/ArrowDown follow visual order exactly
    const orderedItems = useMemo(
        () => groups.flatMap((group) => group.items),
        [groups]
    );

    const itemIndexById = useMemo(() => {
        const map = new Map<string, number>();
        for (let i = 0; i < orderedItems.length; i += 1) {
            const item = orderedItems[i];
            if (item) {
                map.set(item.id, i);
            }
        }
        return map;
    }, [orderedItems]);

    const safeActiveIndex =
        orderedItems.length === 0
            ? -1
            : Math.min(activeIndex, orderedItems.length - 1);
    const activeItem =
        safeActiveIndex >= 0 ? orderedItems[safeActiveIndex] : undefined;

    const closePalette = useCallback((): void => {
        onOpenChange(false);
        setQuery("");
        setActiveIndex(0);
    }, [onOpenChange]);

    // Global Cmd/Ctrl+K and Escape shortcuts
    useEffect(() => {
        function handleGlobalKeyDown(event: KeyboardEvent): void {
            if (isOpen && event.key === "Escape") {
                event.preventDefault();
                closePalette();
                return;
            }
            if (
                (event.metaKey || event.ctrlKey) &&
                !event.altKey &&
                event.key.toLowerCase() === "k"
            ) {
                const insideDialog = Boolean(
                    dialogRef.current?.contains(event.target as Node | null)
                );
                if (!insideDialog && isEditableElement(event.target)) {
                    return;
                }
                event.preventDefault();
                if (isOpen) {
                    closePalette();
                } else {
                    onOpenChange(true);
                }
            }
        }

        document.addEventListener("keydown", handleGlobalKeyDown);
        return () => {
            document.removeEventListener("keydown", handleGlobalKeyDown);
        };
    }, [isOpen, onOpenChange, closePalette]);

    // Focus management, scroll lock, and lazy index fetch when opened
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        previousFocusRef.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const focusTimer = window.requestAnimationFrame(() => {
            inputRef.current?.focus();
        });

        let cancelled = false;
        if (!resolvedPayload) {
            void prefetchCommandIndex().then((data) => {
                if (!cancelled) {
                    if (data) {
                        setPayload(data);
                    }
                    setFetchSettled(true);
                }
            });
        }

        return () => {
            cancelled = true;
            window.cancelAnimationFrame(focusTimer);
            document.body.style.overflow = previousOverflow;
            previousFocusRef.current?.focus();
        };
    }, [isOpen, resolvedPayload]);

    useEffect(() => {
        activeItemRef.current?.scrollIntoView({ block: "nearest" });
    }, [safeActiveIndex]);

    const executeItem = useCallback(
        (item: CommandItem): void => {
            switch (item.action) {
                case "navigate": {
                    closePalette();
                    if (item.href) {
                        void router.navigate({ to: item.href });
                    }
                    break;
                }
                case "external": {
                    closePalette();
                    if (item.href) {
                        window.open(item.href, "_blank", "noopener,noreferrer");
                    }
                    break;
                }
                case "toggle-theme": {
                    const next =
                        getResolvedTheme() === "light" ? "dark" : "light";
                    setTheme(next);
                    setAnnouncement(`Switched to ${next} theme.`);
                    closePalette();
                    break;
                }
                case "copy-email": {
                    void navigator.clipboard
                        ?.writeText(AUTHOR_EMAIL)
                        .then(() => {
                            setAnnouncement(
                                `Copied ${AUTHOR_EMAIL} to clipboard.`
                            );
                        })
                        .catch(() => {
                            setAnnouncement(`Email: ${AUTHOR_EMAIL}`);
                        });
                    closePalette();
                    break;
                }
            }
        },
        [closePalette, router]
    );

    function handleInputKeyDown(
        event: React.KeyboardEvent<HTMLInputElement>
    ): void {
        if (event.key === "Escape") {
            event.preventDefault();
            closePalette();
            return;
        }

        if (orderedItems.length === 0) {
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex((current) => (current + 1) % orderedItems.length);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(
                (current) =>
                    (current - 1 + orderedItems.length) % orderedItems.length
            );
        } else if (event.key === "Home") {
            event.preventDefault();
            setActiveIndex(0);
        } else if (event.key === "End") {
            event.preventDefault();
            setActiveIndex(orderedItems.length - 1);
        } else if (event.key === "Enter" && activeItem) {
            event.preventDefault();
            executeItem(activeItem);
        }
    }

    if (!isOpen) {
        return (
            <span className="sr-only" aria-live="polite">
                {announcement}
            </span>
        );
    }

    return (
        <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]">
            {/* Fading the parent would isolate the backdrop from the page. */}
            <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={closePalette}
                className="animate-panel-in fixed inset-0 bg-black/55 backdrop-blur-sm"
            />
            <dialog
                ref={dialogRef}
                open
                aria-modal="true"
                aria-label="Command palette"
                className="animate-panel-in surface-card modal-glow radius-card relative z-10 m-0 flex max-h-[72vh] w-full max-w-xl flex-col overflow-hidden p-0 text-content"
            >
                {/* Search Input Row */}
                <div className="flex items-center gap-3 border-b border-(--border) px-4 py-3">
                    <HiSearch
                        aria-hidden="true"
                        className="h-4.5 w-4.5 shrink-0 text-content-muted"
                    />
                    <input
                        ref={inputRef}
                        type="text"
                        role="combobox"
                        aria-label="Search site"
                        aria-expanded="true"
                        aria-controls="command-palette-listbox"
                        aria-autocomplete="list"
                        aria-activedescendant={
                            activeItem
                                ? `command-option-${activeItem.id}`
                                : undefined
                        }
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActiveIndex(0);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Search projects, writing, practice, or actions..."
                        className="w-full bg-transparent text-sm text-heading placeholder:text-content-muted focus:outline-hidden"
                    />
                    {query ? (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery("");
                                setActiveIndex(0);
                                inputRef.current?.focus();
                            }}
                            aria-label="Clear search query"
                            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-content-muted hover:bg-(--surface-overlay) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            <HiX aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                    ) : null}
                    <button
                        type="button"
                        onClick={closePalette}
                        aria-label="Close command palette"
                        className="hidden shrink-0 cursor-pointer rounded border border-(--border) bg-(--surface-overlay) px-1.5 py-0.5 font-mono text-[0.6875rem] text-content-muted hover:border-(--border-strong) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 sm:inline-flex"
                    >
                        Esc
                    </button>
                </div>

                {/* Results Listbox (WAI-ARIA 1.2 combobox popup; native select/datalist cannot render rich command rows) */}
                {/* oxlint-disable jsx-a11y/prefer-tag-over-role */}
                <div
                    id="command-palette-listbox"
                    role="listbox"
                    aria-label="Command results"
                    className="flex-1 overflow-y-auto p-2"
                >
                    {groups.length > 0 ? (
                        groups.map((group) => (
                            <div
                                key={group.category}
                                role="group"
                                aria-label={group.label}
                                className="mb-2 last:mb-0"
                            >
                                <div className="px-2.5 py-1.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-content-muted">
                                    {group.label}
                                </div>
                                <div className="space-y-0.5">
                                    {group.items.map((item) => {
                                        const itemIndex =
                                            itemIndexById.get(item.id) ?? -1;
                                        const isActive =
                                            itemIndex === safeActiveIndex;

                                        return (
                                            <button
                                                key={item.id}
                                                ref={
                                                    isActive
                                                        ? activeItemRef
                                                        : null
                                                }
                                                id={`command-option-${item.id}`}
                                                type="button"
                                                role="option"
                                                aria-selected={isActive}
                                                onMouseEnter={() =>
                                                    setActiveIndex(itemIndex)
                                                }
                                                onClick={() =>
                                                    executeItem(item)
                                                }
                                                className={cn(
                                                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-100 focus:outline-hidden",
                                                    isActive
                                                        ? "bg-primary/14 text-heading"
                                                        : "text-content hover:bg-(--surface-overlay)"
                                                )}
                                            >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                    <ItemIcon item={item} />
                                                    <span className="min-w-0">
                                                        <span
                                                            className={cn(
                                                                "block truncate text-sm font-medium",
                                                                isActive
                                                                    ? "text-primary"
                                                                    : "text-heading"
                                                            )}
                                                        >
                                                            {item.title}
                                                        </span>
                                                        {item.subtitle ? (
                                                            <span className="block truncate text-xs text-content-muted">
                                                                {item.subtitle}
                                                            </span>
                                                        ) : null}
                                                    </span>
                                                </span>
                                                {item.meta ? (
                                                    <span className="shrink-0 rounded border border-(--border) bg-(--surface-overlay) px-1.5 py-0.5 font-mono text-[0.65rem] text-content-muted">
                                                        {item.meta}
                                                    </span>
                                                ) : null}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="px-4 py-10 text-center">
                            <p className="text-sm font-medium text-heading">
                                {isLoading
                                    ? "Loading command index..."
                                    : `No results for "${query}"`}
                            </p>
                            <p className="mt-1 text-xs text-content-muted">
                                Try searching for stellar-ds, temporal, cache,
                                or theme.
                            </p>
                        </div>
                    )}
                </div>
                {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}

                {/* Footer Hints & Attribution */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--border) bg-surface-bar px-4 py-2 text-[0.7rem] text-content-muted">
                    <div className="hidden items-center gap-3 font-mono sm:flex">
                        <span>↑↓ Navigate</span>
                        <span>↵ Open</span>
                        <span>Esc Close</span>
                    </div>
                    <RouterLink
                        to="/projects/stellar-ds"
                        onClick={closePalette}
                        className="ml-auto font-mono text-[0.7rem] text-content-muted transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        Search powered by{" "}
                        <span className="text-primary">
                            stellar-ds RadixTree
                        </span>
                    </RouterLink>
                </div>
            </dialog>
            <span className="sr-only" aria-live="polite">
                {announcement}
            </span>
        </div>
    );
}
