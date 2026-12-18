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
    | "violet"
    | "tertiary"
    | "outline"
    | "danger"
    | "danger-soft";
type ButtonSize = "xs" | "sm" | "md" | "lg";
type IconSize = "xs" | "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-primary-solid border border-primary/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.24)] hover:border-primary/80 hover:bg-primary-solid-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_0_1px_color-mix(in_srgb,var(--color-primary)_22%,transparent),0_4px_16px_color-mix(in_srgb,var(--color-primary)_30%,transparent)] text-white",
    secondary:
        "bg-secondary-solid border border-secondary/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.24)] hover:border-secondary/80 hover:bg-secondary-solid-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_0_1px_color-mix(in_srgb,var(--color-secondary)_22%,transparent),0_4px_16px_color-mix(in_srgb,var(--color-secondary)_30%,transparent)] text-white",
    violet: "bg-violet-solid border border-violet/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.24)] hover:border-violet/80 hover:bg-violet-solid-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_0_1px_color-mix(in_srgb,var(--color-violet)_22%,transparent),0_4px_16px_color-mix(in_srgb,var(--color-violet)_30%,transparent)] text-white",
    tertiary:
        "bg-tertiary-solid border border-tertiary/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.24)] hover:border-tertiary/80 hover:bg-tertiary-solid-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_0_1px_color-mix(in_srgb,var(--color-tertiary)_22%,transparent),0_4px_16px_color-mix(in_srgb,var(--color-tertiary)_30%,transparent)] text-white",
    outline:
        "border border-(--border-strong) bg-surface text-heading shadow-(--shadow-card) hover:border-primary/75 hover:bg-surface-elevated hover:text-primary hover:shadow-[inset_0_1px_0_var(--specular-top-hover),0_0_0_1px_color-mix(in_srgb,var(--color-primary)_20%,transparent),0_4px_14px_color-mix(in_srgb,var(--color-primary)_18%,transparent)]",
    danger: "bg-danger-solid border border-danger/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.24)] hover:border-danger/80 hover:bg-danger-solid-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_0_1px_color-mix(in_srgb,var(--color-danger)_24%,transparent),0_4px_16px_color-mix(in_srgb,var(--color-danger)_28%,transparent)] text-white",
    "danger-soft":
        "bg-danger/14 border border-danger/45 text-danger shadow-(--shadow-card) hover:border-danger/80 hover:bg-danger/22 hover:text-danger hover:shadow-[inset_0_1px_0_var(--specular-top-hover),0_0_0_1px_color-mix(in_srgb,var(--color-danger)_20%,transparent),0_4px_14px_color-mix(in_srgb,var(--color-danger)_18%,transparent)]",
};

const sizeClasses: Record<ButtonSize, string> = {
    xs: "text-[0.6875rem] min-h-8 gap-[0.25rem] px-2.5 py-1.25",
    sm: "text-[0.75rem] min-h-9 gap-1.5 px-3 py-1.5",
    md: "text-[0.8125rem] min-h-10 gap-1.5 px-4 py-2",
    lg: "text-[0.9375rem] min-h-11 gap-2 px-5 py-2.5",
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

const baseClasses = `relative rounded-md font-baloo font-bold uppercase tracking-[0.055em] transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out inline-flex items-center justify-center
hover:-translate-y-px active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none
[&_svg]:block [&_svg]:shrink-0
cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:active:scale-100
focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)`;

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

// Optically center Baloo 2 capitals without shifting icons or changing padding.
const labelClasses = "relative top-px";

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
                <span className={labelClasses}>
                    {loadingText ?? "Loading..."}
                </span>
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
            {children != null && (
                <span className={labelClasses}>{children}</span>
            )}
            {iconPosition === "right" && iconNode}
        </>
    );
}

/**
 * Button component with hamadeh.dev design system.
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

    const anchorProps = props as Omit<ComponentProps<"a">, "href" | "children">;

    if (href && isDisabled) {
        return (
            <a
                aria-disabled="true"
                aria-busy={isLoading || undefined}
                data-disabled=""
                {...anchorProps}
                className={classes}
            >
                {content}
            </a>
        );
    }

    const linkProps = {
        ...anchorProps,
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
                {...linkProps}
                className={classes}
            >
                {content}
            </RouterLink>
        );
    }

    if (href) {
        return (
            <a href={href} {...linkProps} className={classes}>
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
