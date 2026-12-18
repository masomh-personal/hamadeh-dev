import { Link as RouterLink } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";
import { HiArrowRight } from "react-icons/hi";
import { cn } from "@/lib/utils";
import {
    mergeRel,
    parseInternalHref,
    shouldOpenInNewTab,
    shouldUseNativeAnchor,
} from "./component-utils";

export type ActionChipAccent =
    | "primary"
    | "secondary"
    | "neutral"
    | "violet"
    | "tertiary";

const accentClasses: Record<ActionChipAccent, string> = {
    primary:
        "border-primary/35 bg-primary/10 text-primary hover:border-primary/70 hover:bg-primary/16 focus-visible:ring-primary/70",
    secondary:
        "border-secondary/35 bg-secondary/10 text-secondary hover:border-secondary/70 hover:bg-secondary/16 focus-visible:ring-secondary/70",
    neutral:
        "border-(--border) bg-(--surface-overlay) text-content-muted hover:border-(--border-strong) hover:bg-(--surface-overlay-hover) hover:text-heading focus-visible:ring-primary/70",
    violet: "border-violet/35 bg-violet/10 text-violet hover:border-violet/70 hover:bg-violet/16 focus-visible:ring-violet/70",
    tertiary:
        "border-tertiary/35 bg-tertiary/10 text-tertiary hover:border-tertiary/70 hover:bg-tertiary/16 focus-visible:ring-tertiary/70",
};

const baseClasses =
    "group inline-flex min-h-8 items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-bold tracking-[0.04em] whitespace-nowrap shadow-[inset_0_1px_0_var(--specular-top)] transition-[color,background-color,border-color,transform] duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)";

export interface ActionChipProps extends Omit<
    ComponentProps<"a">,
    "href" | "children"
> {
    href: string;
    accent?: ActionChipAccent;
    external?: boolean;
    showArrow?: boolean;
    children: ReactNode;
}

/**
 * Accent-tinted bold monospace action chip with a subtle 2px right-sliding
 * arrow on hover (e.g. `View all posts ->`, `Read Post ->`, `View Source ->`).
 */
export function ActionChip({
    href,
    accent = "primary",
    external = false,
    showArrow = true,
    className,
    rel,
    target,
    children,
    ...props
}: ActionChipProps): React.ReactElement {
    const classes = cn(baseClasses, accentClasses[accent], className);
    const useNativeAnchor = external || shouldUseNativeAnchor(href);
    const openInNewTab = external || shouldOpenInNewTab(href);
    const resolvedTarget = target ?? (openInNewTab ? "_blank" : undefined);
    const resolvedRel = resolvedTarget === "_blank" ? mergeRel(rel) : rel;

    const content = (
        <>
            <span>{children}</span>
            {showArrow ? (
                <HiArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-[2px] motion-reduce:transform-none"
                />
            ) : null}
        </>
    );

    if (useNativeAnchor) {
        return (
            <a
                href={href}
                target={resolvedTarget}
                rel={resolvedRel}
                className={classes}
                {...props}
            >
                {content}
            </a>
        );
    }

    const { to, search, hash } = parseInternalHref(href);
    return (
        <RouterLink
            to={to}
            search={search}
            hash={hash}
            className={classes}
            {...props}
        >
            {content}
        </RouterLink>
    );
}
