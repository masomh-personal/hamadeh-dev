import type { ComponentProps, KeyboardEvent } from "react";
import { useId, useState } from "react";
import { FaMagnifyingGlass, FaTag, FaXmark } from "react-icons/fa6";
import { HiDocumentText, HiTerminal } from "react-icons/hi";
import type { SearchSuggestionOption } from "@/lib/search-suggestions";
import { cn } from "@/lib/utils";

export type SearchLoadingIndicator = "equalizer" | "terminal";

export type SearchInputSuggestion = string | SearchSuggestionOption;

export interface SearchInputProps extends Omit<
    ComponentProps<"input">,
    "type" | "value" | "onChange"
> {
    value: string;
    /** Screen-reader label for the input. */
    label: string;
    onValueChange?: (value: string) => void;
    onSubmitImmediate?: (value: string) => void;
    onClear?: () => void;
    onPrepareIndex?: () => void;
    isSearching?: boolean;
    /** Visual style of the inline searching indicator. */
    loadingIndicator?: SearchLoadingIndicator;
    /** Optional prefix autocomplete suggestions (e.g. from RadixTree). */
    suggestions?: readonly SearchInputSuggestion[];
    onSelectSuggestion?: (suggestion: string) => void;
}

const EQUALIZER_DELAYS_MS = [0, 140, 280] as const;

function normalizeSuggestion(
    item: SearchInputSuggestion
): SearchSuggestionOption {
    if (typeof item === "string") {
        return { label: item, kind: "title" };
    }
    return item;
}

function HighlightedLabel({
    label,
    query,
}: {
    label: string;
    query: string;
}): React.ReactElement {
    const trimmed = query.trim();
    if (!trimmed) {
        return <>{label}</>;
    }

    const matchIndex = label.toLowerCase().indexOf(trimmed.toLowerCase());
    if (matchIndex < 0) {
        return <>{label}</>;
    }

    const before = label.slice(0, matchIndex);
    const match = label.slice(matchIndex, matchIndex + trimmed.length);
    const after = label.slice(matchIndex + trimmed.length);

    return (
        <>
            {before}
            <span className="font-semibold text-primary">{match}</span>
            {after}
        </>
    );
}

export function SearchEqualizer({
    className,
}: {
    className?: string;
}): React.ReactElement {
    return (
        <span
            aria-hidden="true"
            className={cn("inline-flex h-3.5 items-end gap-[2px]", className)}
        >
            {EQUALIZER_DELAYS_MS.map((delay) => (
                <span
                    key={delay}
                    className="search-equalizer-bar h-full w-[2.5px] rounded-full bg-primary"
                    style={{ animationDelay: `${delay}ms` }}
                />
            ))}
        </span>
    );
}

function SearchingIndicator({
    variant,
}: {
    variant: SearchLoadingIndicator;
}): React.ReactElement {
    if (variant === "terminal") {
        return (
            <HiTerminal
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-[spin_1.2s_linear_infinite] text-primary motion-reduce:animate-none"
            />
        );
    }

    return <SearchEqualizer />;
}

/**
 * Compact search input with built-in keyboard shortcuts (Enter to submit
 * immediately, Escape to clear), optional RadixTree prefix suggestion dropdown,
 * and an inline searching indicator that replaces the clear button while searching.
 */
export function SearchInput({
    id,
    value,
    label,
    placeholder = "Search...",
    onValueChange,
    onSubmitImmediate,
    onClear,
    onPrepareIndex,
    isSearching = false,
    loadingIndicator = "equalizer",
    suggestions,
    onSelectSuggestion,
    disabled = false,
    className,
    onFocus,
    onBlur,
    onKeyDown,
    ...props
}: SearchInputProps): React.ReactElement {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const listboxId = `${inputId}-suggestions`;
    const [isFocused, setIsFocused] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const visibleSuggestions: SearchSuggestionOption[] =
        isFocused && !disabled && suggestions && suggestions.length > 0
            ? suggestions.map(normalizeSuggestion)
            : [];
    const safeActiveIndex =
        activeIndex >= visibleSuggestions.length ? -1 : activeIndex;

    function selectSuggestion(suggestion: string): void {
        setActiveIndex(-1);
        setIsFocused(false);
        if (onSelectSuggestion) {
            onSelectSuggestion(suggestion);
        } else {
            onValueChange?.(suggestion);
            onSubmitImmediate?.(suggestion);
        }
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
        onKeyDown?.(event);
        if (event.defaultPrevented) {
            return;
        }

        if (visibleSuggestions.length > 0) {
            if (event.key === "ArrowDown") {
                event.preventDefault();
                setActiveIndex(
                    (safeActiveIndex + 1) % visibleSuggestions.length
                );
                return;
            }
            if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex(
                    safeActiveIndex <= 0
                        ? visibleSuggestions.length - 1
                        : safeActiveIndex - 1
                );
                return;
            }
            if (event.key === "Enter" && safeActiveIndex >= 0) {
                const chosen = visibleSuggestions[safeActiveIndex];
                if (chosen !== undefined) {
                    event.preventDefault();
                    selectSuggestion(chosen.label);
                    return;
                }
            }
        }

        if (event.key === "Enter") {
            event.preventDefault();
            setIsFocused(false);
            onSubmitImmediate?.(value);
        } else if (event.key === "Escape") {
            if (visibleSuggestions.length > 0) {
                event.preventDefault();
                setIsFocused(false);
                setActiveIndex(-1);
            } else if (value) {
                event.preventDefault();
                onClear?.();
            }
        }
    }

    return (
        <search className={cn("relative block", className)}>
            <label htmlFor={inputId} className="sr-only">
                {label}
            </label>
            <FaMagnifyingGlass
                aria-hidden="true"
                className="text-content-muted pointer-events-none absolute top-1/2 left-3 h-3 w-3 -translate-y-1/2"
            />
            <input
                {...props}
                id={inputId}
                type="search"
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                autoComplete="off"
                spellCheck={false}
                aria-autocomplete={suggestions ? "list" : undefined}
                aria-busy={isSearching || undefined}
                onFocus={(event) => {
                    setIsFocused(true);
                    onPrepareIndex?.();
                    onFocus?.(event);
                }}
                onBlur={(event) => {
                    setIsFocused(false);
                    setActiveIndex(-1);
                    onBlur?.(event);
                }}
                onChange={(event) => {
                    setIsFocused(true);
                    setActiveIndex(-1);
                    onPrepareIndex?.();
                    onValueChange?.(event.target.value);
                }}
                onKeyDown={handleKeyDown}
                className={cn(
                    "w-full rounded-md border border-(--border) bg-surface-bar py-2 pr-8 pl-8 font-sans text-xs text-heading placeholder:text-content-muted shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)] transition-[border-color,background-color,box-shadow] duration-150",
                    "hover:border-(--border-strong) focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/25",
                    "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
                    disabled && "cursor-not-allowed opacity-60"
                )}
            />
            {isSearching && !disabled ? (
                <output
                    aria-label="Searching"
                    className="pointer-events-none absolute top-1/2 right-1.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center"
                >
                    <SearchingIndicator variant={loadingIndicator} />
                </output>
            ) : value && !disabled ? (
                <button
                    type="button"
                    onClick={() => onClear?.()}
                    aria-label="Clear search"
                    className="text-content-muted hover:text-content focus-visible:ring-primary/60 absolute top-1/2 right-1.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded transition-colors focus-visible:outline-hidden focus-visible:ring-2"
                >
                    <FaXmark aria-hidden="true" className="h-3 w-3" />
                </button>
            ) : null}

            {visibleSuggestions.length > 0 ? (
                <div className="animate-panel-in shadow-elevated absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-lg border border-primary/45 bg-surface-elevated ring-1 ring-primary/15">
                    <div className="flex items-center justify-between border-b border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-wider text-content-muted">
                        <span>Suggestions</span>
                        <span aria-hidden="true">↑↓ ↵</span>
                    </div>
                    <ul
                        id={listboxId}
                        aria-label="Search suggestions"
                        className="max-h-64 divide-y divide-(--border)/60 overflow-y-auto py-0.5"
                    >
                        {visibleSuggestions.map((suggestion, index) => {
                            const isActive = index === safeActiveIndex;
                            const isTag = suggestion.kind === "tag";
                            return (
                                <li
                                    key={`${suggestion.kind}:${suggestion.label}`}
                                >
                                    <button
                                        type="button"
                                        tabIndex={-1}
                                        onMouseDown={(event) => {
                                            event.preventDefault();
                                            selectSuggestion(suggestion.label);
                                        }}
                                        className={cn(
                                            "flex w-full cursor-pointer items-start gap-2 border-l-2 px-2.5 py-2 text-left text-xs leading-snug transition-colors",
                                            isActive
                                                ? "border-primary bg-primary/16 text-heading"
                                                : "border-transparent text-content hover:border-primary/60 hover:bg-surface-bar hover:text-heading"
                                        )}
                                    >
                                        {isTag ? (
                                            <FaTag
                                                aria-hidden="true"
                                                className="mt-0.5 h-3 w-3 shrink-0 text-secondary"
                                            />
                                        ) : (
                                            <HiDocumentText
                                                aria-hidden="true"
                                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/80"
                                            />
                                        )}
                                        <span className="min-w-0 flex-1">
                                            <span
                                                className={cn(
                                                    "line-clamp-2 block",
                                                    isTag &&
                                                        "font-mono text-[0.72rem] uppercase tracking-wide"
                                                )}
                                            >
                                                <HighlightedLabel
                                                    label={suggestion.label}
                                                    query={value}
                                                />
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ) : null}
        </search>
    );
}
