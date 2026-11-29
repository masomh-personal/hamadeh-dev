import { Slot } from "@radix-ui/react-slot";
import { Link as RouterLink } from "@tanstack/react-router";
import type { ComponentProps, MouseEvent } from "react";
import { HiCode } from "react-icons/hi";
import { cn } from "@/lib/utils";
import {
    mergeRel,
    parseInternalHref,
    shouldUseNativeAnchor,
} from "./component-utils";

type ButtonVariant =
    | "primary"
    | "secondary"
    | "tertiary"
    | "outline"
    | "danger"
    | "danger-soft";
type ButtonSize = "xs" | "sm" | "md" | "lg";
type IconSize = "xs" | "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-primary-solid border border-[#89b4fa] hover:border-[#a6c5fb] hover:bg-primary-solid-hover text-[#11111b] font-heading",
    secondary:
        "bg-secondary-solid border border-[#94e2d5] hover:border-[#b0ebe1] hover:bg-secondary-solid-hover text-[#11111b] font-heading",
    tertiary:
        "bg-tertiary-solid border border-[#fab387] hover:border-[#fbc4a1] hover:bg-tertiary-solid-hover text-[#11111b] font-heading",
    outline:
        "border border-[#363640] bg-[#1b1b21] text-zinc-100 hover:border-[#89b4fa]/75 hover:bg-[#23232b] hover:text-white font-heading",
    danger: "bg-[#f38ba8] border border-[#f38ba8] hover:border-[#f6a6bc] hover:bg-[#f6a6bc] text-[#11111b] font-heading",
    "danger-soft":
        "bg-[#f38ba8]/15 border border-[#f38ba8]/55 text-[#f8b4c7] hover:border-[#f38ba8] hover:bg-[#f38ba8]/25 hover:text-white font-heading",
};

const sizeClasses: Record<ButtonSize, string> = {
    xs: "text-[0.65625rem] min-h-8 gap-[0.25rem] px-2.5 py-1.25 tracking-[0.028em]",
    sm: "text-[0.6875rem] min-h-9 gap-1 px-3 py-1.5 tracking-[0.03em]",
    md: "text-[0.8125rem] min-h-10 gap-[0.3125rem] px-4 py-2 tracking-[0.045em]",
    lg: "text-[0.9375rem] min-h-11 gap-[0.375rem] px-5 py-2.5 tracking-[0.05em]",
};

const minWidthClasses: Record<ButtonSize, string> = {
    xs: "min-w-22",
    sm: "min-w-24",
    md: "min-w-32",
    lg: "min-w-36",
};

const iconSizeClasses: Record<IconSize, string> = {
    xs: "[&_svg]:h-3 [&_svg]:w-3",
    sm: "[&_svg]:h-3.5 [&_svg]:w-3.5",
    md: "[&_svg]:h-4 [&_svg]:w-4",
    lg: "[&_svg]:h-4.5 [&_svg]:w-4.5",
};

type ButtonClickEvent = MouseEvent<HTMLButtonElement | HTMLAnchorElement>;
type IconPosition = "left" | "right";

export interface ThoughtfulButtonProps extends Omit<
    ComponentProps<"button">,
    "children" | "onClick" | "target" | "rel"
> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    href?: string;
    children?: React.ReactNode;
    icon?: React.ReactNode;
    iconOnly?: boolean;
    iconPosition?: IconPosition;
    iconSize?: IconSize;
    isLoading?: boolean;
    loadingText?: string;
    loadingIcon?: React.ReactNode;
    asChild?: boolean;
    enforceMinWidth?: boolean;
    target?: string;
    rel?: string;
    onClick?: (event: ButtonClickEvent) => void;
}

const baseClasses = `relative rounded-md font-bold uppercase transition-colors duration-150 inline-flex items-center justify-center
[&_svg]:block [&_svg]:shrink-0
cursor-pointer disabled:cursor-not-allowed disabled:opacity-60
focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]`;

function getButtonClasses({
    variant,
    size,
    iconSize,
    isLoading,
    isDisabled,
    enforceMinWidth,
    iconOnly,
    className,
}: {
    variant: ButtonVariant;
    size: ButtonSize;
    iconSize: IconSize;
    isLoading: boolean;
    isDisabled: boolean;
    enforceMinWidth: boolean;
    iconOnly: boolean;
    className?: string;
}): string {
    const iconOnlySizeClasses: Record<ButtonSize, string> = {
        xs: "size-8 p-0 gap-0",
        sm: "size-9 p-0 gap-0",
        md: "size-10 p-0 gap-0",
        lg: "size-11 p-0 gap-0",
    };

    return cn(
        variantClasses[variant],
        sizeClasses[size],
        enforceMinWidth && !iconOnly && minWidthClasses[size],
        iconSizeClasses[iconSize],
        iconOnly && iconOnlySizeClasses[size],
        baseClasses,
        isLoading && "cursor-wait",
        isDisabled && "pointer-events-none",
        className
    );
}

function getButtonContent({
    isLoading,
    loadingIcon,
    loadingText,
    icon,
    iconPosition = "left",
    iconOnly,
    children,
}: {
    isLoading: boolean;
    loadingIcon?: React.ReactNode;
    loadingText?: string;
    icon?: React.ReactNode;
    iconPosition?: IconPosition;
    iconOnly: boolean;
    children?: React.ReactNode;
}): React.ReactNode {
    if (isLoading) {
        const loadingIconNode = loadingIcon ?? (
            <HiCode
                className="animate-[spin_1.6s_linear_infinite] motion-reduce:animate-none"
                aria-hidden="true"
            />
        );

        if (iconOnly && !loadingText) {
            return loadingIconNode;
        }

        return (
            <>
                {loadingIconNode}
                <span>{loadingText ?? "Loading..."}</span>
            </>
        );
    }

    const iconNode = icon ? <span aria-hidden="true">{icon}</span> : null;
    if (iconOnly) {
        return iconNode;
    }

    return (
        <>
            {iconPosition === "left" && iconNode}
            {children}
            {iconPosition === "right" && iconNode}
        </>
    );
}

/**
 * Button component with hamadeh.io design system.
 * Primary = Sky, Secondary = Emerald, Tertiary = Amber.
 * Pass href to render as a link-style button.
 */
export function Button({
    variant = "primary",
    size = "md",
    className,
    href,
    disabled,
    onClick,
    type = "button",
    icon,
    iconPosition = "left",
    iconSize,
    iconOnly = false,
    isLoading = false,
    loadingText,
    loadingIcon,
    children,
    asChild = false,
    enforceMinWidth = true,
    target,
    rel,
    ...props
}: ThoughtfulButtonProps) {
    const isDisabled = Boolean(disabled || isLoading);
    const resolvedIconSize: IconSize =
        iconSize ?? (size === "xs" ? "xs" : "md");
    // For icon-only buttons, pass an aria-label at call site for accessibility.

    const classes = getButtonClasses({
        variant,
        size,
        iconSize: resolvedIconSize,
        isLoading,
        isDisabled,
        enforceMinWidth,
        iconOnly,
        className,
    });
    const content = getButtonContent({
        isLoading,
        loadingIcon,
        loadingText,
        icon,
        iconPosition,
        iconOnly,
        children,
    });
    const resolvedRel = target === "_blank" ? mergeRel(rel) : rel;

    if (asChild) {
        return (
            <Slot
                className={classes}
                aria-disabled={isDisabled || undefined}
                aria-busy={isLoading || undefined}
                data-disabled={isDisabled ? "" : undefined}
                onClick={
                    onClick as
                        | ((event: MouseEvent<HTMLElement>) => void)
                        | undefined
                }
                {...props}
            >
                {children}
            </Slot>
        );
    }

    if (href && isDisabled) {
        return (
            <span
                role="link"
                aria-disabled="true"
                aria-busy={isLoading || undefined}
                data-disabled=""
                className={classes}
            >
                {content}
            </span>
        );
    }

    const linkProps = {
        "aria-busy": isLoading || undefined,
        ...(target !== undefined && { target }),
        ...(resolvedRel !== undefined && { rel: resolvedRel }),
        ...(onClick !== undefined && {
            onClick: onClick as (event: MouseEvent<HTMLAnchorElement>) => void,
        }),
    };

    if (href && !shouldUseNativeAnchor(href)) {
        const { to, search, hash } = parseInternalHref(href);
        return (
            <RouterLink
                to={to}
                search={search}
                hash={hash}
                className={classes}
                {...linkProps}
            >
                {content}
            </RouterLink>
        );
    }

    if (href) {
        return (
            <a href={href} className={classes} {...linkProps}>
                {content}
            </a>
        );
    }

    return (
        <button
            type={type}
            className={classes}
            disabled={isDisabled}
            aria-busy={isLoading || undefined}
            data-disabled={isDisabled ? "" : undefined}
            onClick={
                onClick as
                    | ((event: MouseEvent<HTMLButtonElement>) => void)
                    | undefined
            }
            {...props}
        >
            {content}
        </button>
    );
}
