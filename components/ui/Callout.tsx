import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CalloutAccent =
    | "primary"
    | "secondary"
    | "violet"
    | "tertiary"
    | "danger";

const titleAccentClasses: Record<CalloutAccent, string> = {
    primary: "text-primary",
    secondary: "text-secondary",
    violet: "text-violet",
    tertiary: "text-tertiary",
    danger: "text-danger",
};

export interface CalloutProps extends Omit<ComponentProps<"aside">, "title"> {
    title: string;
    accent?: CalloutAccent;
    icon?: ReactNode;
    children: ReactNode;
}

/**
 * Solid accent-tinted callout with a 30% tinted border, 3px left accent bar,
 * and uppercase monospace title.
 */
export function Callout({
    title,
    accent = "primary",
    icon,
    className,
    children,
    ...props
}: CalloutProps): React.ReactElement {
    return (
        <aside
            data-accent={accent}
            className={cn("callout-surface px-4 py-3.5 sm:px-5", className)}
            {...props}
        >
            <p
                className={cn(
                    "flex items-center gap-1.5 font-mono text-[0.74rem] font-bold uppercase tracking-[0.09em]",
                    titleAccentClasses[accent]
                )}
            >
                {icon ? (
                    <span
                        aria-hidden="true"
                        className="inline-flex shrink-0 [&_svg]:h-3.5 [&_svg]:w-3.5"
                    >
                        {icon}
                    </span>
                ) : null}
                <span>{title}</span>
            </p>
            <div className="text-content mt-1.5 text-sm leading-relaxed">
                {children}
            </div>
        </aside>
    );
}
