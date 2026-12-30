import type { ComponentProps, KeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { FaMagnifyingGlass, FaTag, FaXmark } from "react-icons/fa6";
import { HiDocumentText, HiTerminal } from "react-icons/hi";
import type { SearchSuggestionOption } from "@/lib/search-suggestions";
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
    /** Providing this (even empty) turns the input into an ARIA combobox. */
    suggestions?: readonly SearchSuggestionOption[];
    onSelectSuggestion?: (suggestion: SearchSuggestionOption) => void;
    /** Names what the last panel row searches, as in `Search all posts`. */
    searchScope?: string;
}

const EQUALIZER_DELAYS_MS = [0, 140, 280] as const;

const OPTION_CLASS =
    "group flex w-full cursor-pointer items-center gap-3 border-l-2 px-3 py-2.5 text-left text-sm leading-snug transition-colors";
const OPTION_ACTIVE_CLASS = "border-primary bg-primary/16 text-heading";
const OPTION_IDLE_CLASS =
    "border-transparent text-content hover:border-primary/60 hover:bg-surface-bar hover:text-heading";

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
            <span className="font-semibold text-primary group-aria-selected:font-bold group-aria-selected:text-heading">
                {match}
            </span>
            {after}
        </>
    );
}

function SearchEqualizer({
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
 * Search input with keyboard shortcuts (Enter to search, Escape to close then
 * clear), an optional suggestion combobox, and an inline searching indicator
 * that replaces the clear button while searching.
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
    searchScope = "results",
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
    const [isDismissed, setIsDismissed] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [prevValue, setPrevValue] = useState(value);
    const activeOptionRef = useRef<HTMLButtonElement | null>(null);

    // Also covers changes from outside, such as Back and Forward.
    if (value !== prevValue) {
        setPrevValue(value);
        setActiveIndex(-1);
    }

    const isCombobox = suggestions !== undefined;
    const query = value.trim();
    const isOpen =
        isCombobox && isFocused && !isDismissed && !disabled && query !== "";
    const options = suggestions ?? [];
    // The last row, after every suggestion, runs the full search.
    const rowCount = options.length + 1;
    const safeActiveIndex = isOpen && activeIndex < rowCount ? activeIndex : -1;
    const optionId = (index: number): string => `${listboxId}-${index}`;

    useEffect(() => {
        activeOptionRef.current?.scrollIntoView({ block: "nearest" });
    }, [safeActiveIndex]);

    function closePanel(): void {
        setIsDismissed(true);
        setActiveIndex(-1);
    }

    function selectRow(index: number): void {
        closePanel();
        const suggestion = options[index];
        if (suggestion) {
            onSelectSuggestion?.(suggestion);
        } else {
            onSubmitImmediate?.(value);
        }
    }

    function moveActive(step: 1 | -1): void {
        if (!isOpen) {
            setIsDismissed(false);
            return;
        }
        const from = safeActiveIndex < 0 && step < 0 ? 0 : safeActiveIndex;
        setActiveIndex((from + step + rowCount) % rowCount);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
        onKeyDown?.(event);
        if (event.defaultPrevented) {
            return;
        }
        // These keys belong to an open IME composition. Safari reports the
        // Enter that ends one only through key code 229.
        if (event.nativeEvent.isComposing || event.keyCode === 229) {
            return;
        }

        if (
            isCombobox &&
            query !== "" &&
            (event.key === "ArrowDown" || event.key === "ArrowUp")
        ) {
            event.preventDefault();
            moveActive(event.key === "ArrowDown" ? 1 : -1);
        } else if (event.key === "Enter") {
            event.preventDefault();
            selectRow(safeActiveIndex < 0 ? options.length : safeActiveIndex);
        } else if (event.key === "Escape") {
            if (isOpen) {
                event.preventDefault();
                closePanel();
            } else if (value) {
                event.preventDefault();
                onClear?.();
            }
        }
    }

    function optionProps(index: number): React.ComponentProps<"button"> & {
        ref: React.Ref<HTMLButtonElement>;
    } {
        const isActive = index === safeActiveIndex;
        return {
            id: optionId(index),
            ref: isActive ? activeOptionRef : null,
            type: "button",
            role: "option",
            tabIndex: -1,
            "aria-selected": isActive,
            // Keeps focus in the input, so the panel survives until the click.
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => selectRow(index),
            className: cn(
                OPTION_CLASS,
                isActive ? OPTION_ACTIVE_CLASS : OPTION_IDLE_CLASS
            ),
        };
    }

    function renderTrailingControl(): React.ReactElement | null {
        if (disabled) {
            return null;
        }
        if (isSearching) {
            return (
                <output
                    aria-label="Searching"
                    className="pointer-events-none absolute top-6 right-3 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center"
                >
                    <SearchingIndicator variant={loadingIndicator} />
                </output>
            );
        }
        if (!value) {
            return null;
        }
        return (
            <button
                type="button"
                onClick={() => {
                    onClear?.();
                    // This button unmounts, which would drop focus.
                    document.getElementById(inputId)?.focus();
                }}
                aria-label="Clear search"
                className="text-content-muted hover:text-content focus-visible:ring-primary/60 absolute top-6 right-3 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded transition-colors focus-visible:outline-hidden focus-visible:ring-2"
            >
                <FaXmark aria-hidden="true" className="h-4 w-4" />
            </button>
        );
    }

    return (
        <search className={cn("relative block", className)}>
            <label htmlFor={inputId} className="sr-only">
                {label}
            </label>
            <FaMagnifyingGlass
                aria-hidden="true"
                className="text-content-muted pointer-events-none absolute top-6 left-4 h-4 w-4 -translate-y-1/2"
            />
            <input
                {...props}
                id={inputId}
                type="search"
                role={isCombobox ? "combobox" : undefined}
                aria-expanded={isCombobox ? isOpen : undefined}
                aria-controls={isCombobox ? listboxId : undefined}
                aria-activedescendant={
                    safeActiveIndex >= 0 ? optionId(safeActiveIndex) : undefined
                }
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                autoComplete="off"
                spellCheck={false}
                aria-autocomplete={isCombobox ? "list" : undefined}
                aria-busy={isSearching || undefined}
                onFocus={(event) => {
                    setIsFocused(true);
                    setIsDismissed(false);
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
                    setIsDismissed(false);
                    onPrepareIndex?.();
                    onValueChange?.(event.target.value);
                }}
                onKeyDown={handleKeyDown}
                className={cn(
                    "h-12 w-full rounded-xl border border-(--border) bg-surface pr-12 pl-11 font-sans text-base text-heading shadow-(--shadow-card) placeholder:text-content-muted transition-[border-color,box-shadow] duration-150",
                    "hover:border-(--border-strong) focus-visible:border-[var(--section-color,var(--color-primary))] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--section-color,var(--color-primary))_40%,transparent)]",
                    "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
                    disabled && "cursor-not-allowed opacity-60"
                )}
            />
            {renderTrailingControl()}

            {isCombobox ? (
                <>
                    {/* A native select or datalist cannot render rich rows. */}
                    {/* oxlint-disable jsx-a11y/prefer-tag-over-role */}
                    <div
                        id={listboxId}
                        role="listbox"
                        aria-label="Search suggestions"
                        hidden={!isOpen}
                        className="animate-panel-in shadow-elevated absolute right-0 left-0 z-40 mt-1.5 max-h-[min(26rem,60vh)] overflow-y-auto rounded-xl border border-(--border-strong) bg-surface-elevated py-1"
                    >
                        {isOpen ? (
                            <>
                                {options.map((suggestion, index) => {
                                    const isTag = suggestion.kind === "tag";
                                    return (
                                        <button
                                            key={suggestion.href}
                                            {...optionProps(index)}
                                        >
                                            {isTag ? (
                                                <FaTag
                                                    aria-hidden="true"
                                                    className="h-3.5 w-3.5 shrink-0 text-secondary"
                                                />
                                            ) : (
                                                <HiDocumentText
                                                    aria-hidden="true"
                                                    className="h-4 w-4 shrink-0 text-primary"
                                                />
                                            )}
                                            <span className="line-clamp-2 min-w-0 flex-1">
                                                <HighlightedLabel
                                                    label={suggestion.label}
                                                    query={value}
                                                />
                                            </span>
                                            {suggestion.meta ? (
                                                <span className="shrink-0 font-mono text-xs text-content-muted">
                                                    {suggestion.meta}
                                                </span>
                                            ) : null}
                                        </button>
                                    );
                                })}
                                <button {...optionProps(options.length)}>
                                    <FaMagnifyingGlass
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-content-muted"
                                    />
                                    <span className="min-w-0 flex-1 break-words">
                                        Search all {searchScope} for &ldquo;
                                        {query}&rdquo;
                                    </span>
                                </button>
                            </>
                        ) : null}
                    </div>
                    {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
                    <span className="sr-only" aria-live="polite">
                        {isOpen
                            ? `${options.length} ${options.length === 1 ? "suggestion" : "suggestions"}`
                            : ""}
                    </span>
                </>
            ) : null}
        </search>
    );
}
