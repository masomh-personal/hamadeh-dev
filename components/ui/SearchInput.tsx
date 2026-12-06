import type { ComponentProps, KeyboardEvent } from "react";
import { useId, useState } from "react";
import { FaMagnifyingGlass, FaXmark } from "react-icons/fa6";
import { HiTerminal } from "react-icons/hi";
import { cn } from "@/lib/utils";

export type SearchLoadingIndicator = "equalizer" | "terminal";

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
    /** Optional prefix autocomplete suggestions (e.g. from TrieMap). */
    suggestions?: readonly string[];
    onSelectSuggestion?: (suggestion: string) => void;
}

const EQUALIZER_DELAYS_MS = [0, 140, 280] as const;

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
 * immediately, Escape to clear) and an inline searching indicator that
 * replaces the clear button while searching.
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

    const visibleSuggestions =
        isFocused && !disabled && suggestions && suggestions.length > 0
            ? suggestions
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
                    selectSuggestion(chosen);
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
                <ul
                    id={listboxId}
                    aria-label="Search suggestions"
                    className="shadow-elevated absolute right-0 left-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-md border border-(--border) bg-surface p-1"
                >
                    {visibleSuggestions.map((suggestion, index) => {
                        const isActive = index === safeActiveIndex;
                        return (
                            <li key={suggestion}>
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onMouseDown={(event) => {
                                        event.preventDefault();
                                        selectSuggestion(suggestion);
                                    }}
                                    className={cn(
                                        "block w-full cursor-pointer truncate rounded px-2.5 py-1.5 text-left font-sans text-xs transition-colors",
                                        isActive
                                            ? "bg-primary/14 font-semibold text-primary"
                                            : "text-content hover:bg-surface-bar hover:text-heading"
                                    )}
                                >
                                    {suggestion}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            ) : null}
        </search>
    );
}
