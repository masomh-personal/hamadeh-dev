import { Link as RouterLink } from "@tanstack/react-router";
import { type CSSProperties, useState } from "react";
import { FaTag } from "react-icons/fa6";
import { HiChevronDown } from "react-icons/hi";
import { cn } from "@/lib/utils";
import type { CardAccent } from "./Card";
import { parseInternalHref } from "./component-utils";

type FilterTagStyle = CSSProperties & {
    "--tag-color-dark": string;
    "--tag-bg-dark": string;
    "--tag-color-light"?: string;
    "--tag-bg-light"?: string;
};

export interface FilterOption {
    /** Raw value passed back to `getHref`. */
    value: string;
    /** Display label (e.g. uppercased, formatted). */
    label: string;
    /** Optional semantic foreground hex color for marker and active text (dark theme). */
    color?: string;
    /** Optional semantic active background hex color (dark theme). */
    bgColor?: string;
    /** Optional high-contrast foreground hex color for light theme. */
    lightColor?: string;
    /** Optional light-theme active background hex color. */
    lightBgColor?: string;
    /** Number of items that match this option. */
    count: number;
}

interface FilterListProps {
    options: FilterOption[];
    /** The selected option value, or `null` when showing everything. */
    activeValue: string | null;
    /** Count shown beside the "All" entry. */
    totalCount: number;
    /** Resolves the destination for an option, or for "All" when given `null`. */
    getHref: (value: string | null) => string;
    /** Accessible name for the navigation landmark. */
    ariaLabel: string;
    /**
     * `responsive` scrolls a row of pills on small screens and stacks a list
     * with counts from `lg` up. `row` scrolls on the smallest screens and wraps
     * from `sm` up, for short lists that do not need a sidebar.
     */
    orientation?: "responsive" | "row";
    /** Leading mark on each option: a tag icon or a plain dot. */
    marker?: "tag" | "dot";
    /** Section identity for neutral topic filters (matches listing route accent). */
    accent?: CardAccent;
    /** Folds options with a count of 1 behind a button when there are 3+. */
    foldSingles?: boolean;
    className?: string;
}

const neutralActiveByAccent: Record<CardAccent, string> = {
    primary: "border-primary/45 bg-primary-solid text-white",
    secondary: "border-secondary/45 bg-secondary-solid text-white",
    violet: "border-violet/45 bg-violet-solid text-white",
    tertiary: "border-tertiary/45 bg-tertiary-solid text-white",
};

const itemBase =
    "group inline-flex shrink-0 snap-start items-center gap-2 rounded-full border px-3 py-2 font-baloo text-xs font-semibold uppercase leading-none tracking-[0.03em] whitespace-nowrap transition-[color,background-color,border-color] duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--section-color)_60%,transparent)] focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)";
const itemIdle =
    "border-(--border) bg-(--surface-overlay) text-content-muted hover:border-(--border-strong) hover:bg-(--surface-overlay-hover) hover:text-heading";
const countClasses = "text-[0.8125rem] leading-none font-bold tabular-nums";

/**
 * Single-select filter made of real links, so the selection lives in the URL.
 * Neutral topic options highlight with the listing section accent when active;
 * semantic options (such as difficulty) can supply custom dark/light hexes.
 */
export function FilterList({
    options,
    activeValue,
    totalCount,
    getHref,
    ariaLabel,
    orientation = "responsive",
    marker = "tag",
    accent = "primary",
    foldSingles = false,
    className,
}: FilterListProps): React.ReactElement | null {
    const [isExpanded, setIsExpanded] = useState(false);
    const itemNeutralActive = neutralActiveByAccent[accent];
    if (options.length === 0) {
        return null;
    }

    const isStacked = orientation === "responsive";
    const isAllActive = activeValue === null;
    const itemLayout = isStacked
        ? "lg:flex lg:w-full lg:justify-between lg:rounded-md lg:whitespace-normal lg:text-left lg:leading-snug"
        : undefined;
    const idleLayout = isStacked
        ? "lg:border-transparent lg:bg-transparent"
        : undefined;

    const allHref = parseInternalHref(getHref(null));

    const singles = options.filter(({ count }) => count === 1);
    const isFoldable =
        foldSingles &&
        singles.length >= 3 &&
        !singles.some(({ value }) => value === activeValue);
    const primaryOptions = isFoldable
        ? options.filter(({ count }) => count !== 1)
        : options;
    const foldedOptions = isFoldable && isExpanded ? singles : [];

    function renderOption({
        value,
        label,
        color,
        bgColor,
        lightColor,
        lightBgColor,
        count,
    }: FilterOption): React.ReactElement {
        const isActive = value === activeValue;
        const optionHref = parseInternalHref(getHref(value));
        const hasCustomColor = Boolean(color && bgColor);
        const tagVars: FilterTagStyle | undefined =
            hasCustomColor && color && bgColor
                ? {
                      "--tag-color-dark": color,
                      "--tag-bg-dark": bgColor,
                      ...(lightColor !== undefined && {
                          "--tag-color-light": lightColor,
                      }),
                      ...(lightBgColor !== undefined && {
                          "--tag-bg-light": lightBgColor,
                      }),
                  }
                : undefined;

        return (
            <li key={value} className="contents">
                <RouterLink
                    to={optionHref.to}
                    search={optionHref.search}
                    hash={optionHref.hash}
                    preload={false}
                    resetScroll={false}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                        itemBase,
                        itemLayout,
                        isActive
                            ? hasCustomColor
                                ? "badge-custom-tag"
                                : itemNeutralActive
                            : cn(itemIdle, idleLayout)
                    )}
                    style={tagVars}
                >
                    <span className="inline-flex items-center gap-1.5 transition-transform duration-150 lg:group-hover:translate-x-0.5 motion-reduce:transform-none">
                        {marker === "tag" ? (
                            <FaTag
                                aria-hidden="true"
                                className={cn(
                                    "h-2.75 w-2.75 shrink-0",
                                    hasCustomColor
                                        ? "filter-marker-color"
                                        : "opacity-75"
                                )}
                            />
                        ) : (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "size-2 shrink-0 rounded-full",
                                    hasCustomColor
                                        ? "filter-marker-dot"
                                        : "bg-current opacity-70"
                                )}
                            />
                        )}
                        {label}
                    </span>
                    <span className={cn(countClasses, "opacity-90")}>
                        {count}
                    </span>
                </RouterLink>
            </li>
        );
    }

    return (
        <nav
            aria-label={ariaLabel}
            className={cn("section-tone", className)}
            data-accent={accent}
        >
            <ul
                className={cn(
                    "flex gap-2",
                    isStacked
                        ? "snap-x overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0"
                        : "snap-x overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0"
                )}
            >
                <li className="contents">
                    <RouterLink
                        to={allHref.to}
                        search={allHref.search}
                        hash={allHref.hash}
                        preload={false}
                        resetScroll={false}
                        aria-current={isAllActive ? "page" : undefined}
                        className={cn(
                            itemBase,
                            itemLayout,
                            isAllActive
                                ? itemNeutralActive
                                : cn(itemIdle, idleLayout)
                        )}
                    >
                        <span className="transition-transform duration-150 lg:group-hover:translate-x-0.5 motion-reduce:transform-none">
                            All
                        </span>
                        <span
                            className={cn(
                                countClasses,
                                isAllActive
                                    ? "text-white/90"
                                    : "text-content-muted"
                            )}
                        >
                            {totalCount}
                        </span>
                    </RouterLink>
                </li>
                {primaryOptions.map(renderOption)}
                {isFoldable ? (
                    <li className="contents">
                        <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => setIsExpanded(!isExpanded)}
                            className={cn(
                                itemBase,
                                itemLayout,
                                itemIdle,
                                idleLayout,
                                "cursor-pointer"
                            )}
                        >
                            More topics ({singles.length})
                            <HiChevronDown
                                aria-hidden="true"
                                className={cn(
                                    "h-3.5 w-3.5 shrink-0",
                                    isExpanded && "rotate-180"
                                )}
                            />
                        </button>
                    </li>
                ) : null}
                {foldedOptions.map(renderOption)}
            </ul>
        </nav>
    );
}
