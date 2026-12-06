import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ShowcaseHeaderProps {
    title: string;
    description: ReactNode;
    badge?: string;
}

/**
 * Shared header for every `/components` showcase tab so typography, metadata
 * badges, and divider rhythm stay consistent across the lab.
 */
export function ShowcaseHeader({
    title,
    description,
    badge,
}: ShowcaseHeaderProps): React.ReactElement {
    return (
        <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-bold text-heading">{title}</h2>
                {badge ? (
                    <span className="inline-flex items-center rounded border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-wider text-primary">
                        {badge}
                    </span>
                ) : null}
            </div>
            <p className="text-content-muted mt-1.5 text-sm leading-relaxed">
                {description}
            </p>
            <div className="hairline-divider mt-4" />
        </div>
    );
}

interface ShowcaseStageProps {
    title: string;
    trailing?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
}

/**
 * Recessed dot-grid preview stage so `#2a2b30` surfaces, buttons, cards, and
 * badges pop with clear visual separation inside `/components`.
 */
export function ShowcaseStage({
    title,
    trailing,
    children,
    className,
    bodyClassName,
}: ShowcaseStageProps): React.ReactElement {
    return (
        <section
            className={cn(
                "surface-stage overflow-hidden rounded-xl",
                className
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--border-subtle) bg-surface-bar px-4 py-2">
                <h3 className="text-content-muted font-mono text-xs font-semibold uppercase tracking-wider">
                    {title}
                </h3>
                {trailing ? (
                    <div className="flex flex-wrap items-center gap-2">
                        {trailing}
                    </div>
                ) : null}
            </div>
            <div className={cn("p-5 sm:p-6", bodyClassName)}>{children}</div>
        </section>
    );
}
