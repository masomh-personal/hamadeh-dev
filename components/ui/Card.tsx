import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ActionChip } from "./ActionChip";
import { Button, type ThoughtfulButtonProps } from "./Button";

const baseClasses =
    "surface-card radius-card card-chrome accent-bar-static flex h-full min-w-0 flex-col p-4 pl-5 text-content sm:p-5 sm:pl-6";
type CardActionBase = Omit<
    ThoughtfulButtonProps,
    "children" | "variant" | "enforceMinWidth" | "asChild"
>;

type CardActionWithTextLabel = CardActionBase & {
    label: string;
};

type CardActionWithCustomLabel = CardActionBase & {
    label: ReactNode;
    "aria-label": string;
};

type CardAction = CardActionWithTextLabel | CardActionWithCustomLabel;

type CardActions = [] | [CardAction] | [CardAction, CardAction];

export type CardAccent = "primary" | "secondary" | "violet" | "tertiary";

export interface ThoughtfulCardProps extends Omit<
    ComponentProps<"article">,
    "children" | "title"
> {
    title: ReactNode;
    subtitle?: string;
    icon?: ReactNode;
    iconClassName?: string;
    accent?: CardAccent;
    actions?: CardActions;
    actionVariant?: "button" | "chip";
    children: ReactNode;
}

/**
 * Generic Card component with fixed structure:
 * title (+ optional icon), optional subtitle, always-on divider, body content,
 * and optional 0-2 actions.
 */
export function Card({
    title,
    subtitle,
    icon,
    iconClassName,
    accent = "primary",
    actions,
    actionVariant = "button",
    className,
    children,
    ...props
}: ThoughtfulCardProps) {
    const visibleActions = actions ?? [];
    const hasActions = visibleActions.length;
    const hasTwoActions = visibleActions.length === 2;

    return (
        <article
            data-accent={accent}
            className={cn(baseClasses, className)}
            {...props}
        >
            <header className="relative z-10 min-w-0 shrink-0">
                <h3 className="font-heading flex min-w-0 items-center gap-1.5 text-xl font-semibold text-heading">
                    {icon ? (
                        <span
                            aria-hidden="true"
                            className={cn(
                                "text-content-muted shrink-0 [&_svg]:h-5 [&_svg]:w-5",
                                iconClassName
                            )}
                        >
                            {icon}
                        </span>
                    ) : null}
                    <span
                        className="truncate"
                        title={typeof title === "string" ? title : undefined}
                    >
                        {title}
                    </span>
                </h3>
                {subtitle ? (
                    <p
                        title={subtitle}
                        className="text-content-muted mt-1.5 truncate text-xs leading-relaxed"
                    >
                        {subtitle}
                    </p>
                ) : null}
            </header>

            <div className="hairline-divider relative z-10 my-3" />

            <div className="text-content relative z-10 flex flex-1 items-center">
                {children}
            </div>

            {hasActions ? (
                <div className="relative z-10 pt-3">
                    {actionVariant === "chip" ? (
                        <div className="flex flex-wrap items-center gap-2">
                            {visibleActions.map((action) => {
                                const {
                                    label,
                                    href,
                                    className: actionClassName,
                                    "aria-label": ariaLabel,
                                } = action;
                                if (!href) {
                                    return null;
                                }
                                return (
                                    <ActionChip
                                        key={
                                            typeof label === "string"
                                                ? label
                                                : ariaLabel
                                        }
                                        href={href}
                                        accent={accent}
                                        aria-label={ariaLabel}
                                        className={actionClassName}
                                    >
                                        {label}
                                    </ActionChip>
                                );
                            })}
                        </div>
                    ) : (
                        <div
                            className={cn(
                                hasTwoActions
                                    ? "grid grid-cols-2 gap-2"
                                    : "flex w-full"
                            )}
                        >
                            {visibleActions.map((action, index) => {
                                const variantForPosition =
                                    hasTwoActions && index === 1
                                        ? "secondary"
                                        : "primary";
                                const {
                                    label,
                                    className: actionClassName,
                                    ...actionProps
                                } = action;

                                return (
                                    <Button
                                        key={
                                            typeof label === "string"
                                                ? label
                                                : actionProps["aria-label"]
                                        }
                                        {...actionProps}
                                        size="sm"
                                        enforceMinWidth={false}
                                        asChild={false}
                                        variant={variantForPosition}
                                        className={cn(
                                            "w-full whitespace-nowrap text-center text-[0.75rem] leading-none tracking-[0.038em]",
                                            actionClassName
                                        )}
                                    >
                                        {label}
                                    </Button>
                                );
                            })}
                        </div>
                    )}
                </div>
            ) : null}
        </article>
    );
}
