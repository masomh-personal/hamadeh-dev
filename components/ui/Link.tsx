import { Slot } from "@radix-ui/react-slot";
import { Link as RouterLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { FiArrowRight } from "react-icons/fi";
import { HiExternalLink } from "react-icons/hi";
import { cn } from "@/lib/utils";
import {
    mergeRel,
    parseInternalHref,
    shouldOpenInNewTab,
    shouldUseNativeAnchor,
} from "./component-utils";

type LinkVariant = "primary" | "secondary" | "tertiary" | "muted";
type LinkIconPosition = "left" | "right";

const variantClasses: Record<LinkVariant, string> = {
    primary:
        "text-primary hover:text-primary-hover font-heading font-bold text-[0.9rem]",
    secondary:
        "text-secondary hover:text-secondary-hover font-heading font-bold text-[0.9rem]",
    tertiary:
        "text-tertiary hover:text-tertiary-hover font-heading font-bold text-[0.9rem]",
    muted: "text-content-muted hover:text-primary font-heading font-bold text-[0.9rem]",
};

interface ThoughtfulLinkBaseProps extends Omit<ComponentProps<"a">, "href"> {
    variant?: LinkVariant;
    external?: boolean;
    showIcon?: boolean;
    icon?: React.ReactNode;
    iconPosition?: LinkIconPosition;
}

/**
 * asChild=true: render via Radix Slot and let the child own href.
 * asChild=false: render internal/native link directly and require href.
 */
type ThoughtfulLinkAsChildProps = ThoughtfulLinkBaseProps & {
    asChild: true;
    href?: string;
};

type ThoughtfulLinkWithHrefProps = ThoughtfulLinkBaseProps & {
    asChild?: false;
    href: string;
};

export type ThoughtfulLinkProps =
    | ThoughtfulLinkAsChildProps
    | ThoughtfulLinkWithHrefProps;

function getDefaultLinkIcon({
    openInNewTab,
    isInternalNavigation,
}: {
    openInNewTab: boolean;
    isInternalNavigation: boolean;
}): React.ReactNode {
    if (openInNewTab) {
        return (
            <HiExternalLink
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            />
        );
    }

    if (isInternalNavigation) {
        return (
            <FiArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
        );
    }

    return null;
}

function getLinkContent({
    children,
    icon,
    iconPosition,
    shouldRenderIcon,
}: {
    children: React.ReactNode;
    icon: React.ReactNode;
    iconPosition: LinkIconPosition;
    shouldRenderIcon: boolean;
}): React.ReactNode {
    return (
        <>
            {iconPosition === "left" && shouldRenderIcon ? icon : null}
            <span>{children}</span>
            {iconPosition === "right" && shouldRenderIcon ? icon : null}
        </>
    );
}

/**
 * Link component for internal (TanStack Router) and external navigation.
 * Uses TanStack Router Link for internal routes and anchor tags for external links.
 */
export function Link({
    href,
    variant = "primary",
    external = false,
    asChild = false,
    showIcon = true,
    icon,
    iconPosition = "left",
    className,
    children,
    rel,
    ...props
}: ThoughtfulLinkProps) {
    const baseClasses =
        "group relative inline-flex items-center gap-0.75 rounded-sm px-0.5 -mx-0.5 underline decoration-transparent underline-offset-4 decoration-[1.5px] hover:decoration-current transition-[color,text-decoration-color,background-color,box-shadow] duration-200 ease-out focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)";
    const classes = cn(variantClasses[variant], baseClasses, className);
    if (asChild) {
        return (
            <Slot className={classes} {...props}>
                {children}
            </Slot>
        );
    }

    if (!href) {
        return <span className={classes}>{children}</span>;
    }

    const useNativeAnchor = external || shouldUseNativeAnchor(href);
    const openInNewTab = external || shouldOpenInNewTab(href);
    const isInternalNavigation = !useNativeAnchor;
    const shouldRenderIcon = showIcon && !asChild;
    const resolvedIcon =
        icon !== undefined ? (
            <span aria-hidden="true" className="inline-flex shrink-0">
                {icon}
            </span>
        ) : (
            getDefaultLinkIcon({ openInNewTab, isInternalNavigation })
        );
    const content = getLinkContent({
        children,
        icon: resolvedIcon,
        iconPosition,
        shouldRenderIcon,
    });

    if (useNativeAnchor) {
        return (
            <a
                href={href}
                target={openInNewTab ? "_blank" : undefined}
                rel={openInNewTab ? mergeRel(rel) : rel}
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
