import { createContext, type ReactNode, useContext } from "react";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import { Badge } from "@/components/ui";
import type { TimeSubpathMeta } from "@/lib/stellar-time-catalog";

export const StellarTimeSnippetsContext = createContext<
    Readonly<Record<string, string>>
>({});

interface TimeWorkbenchFrameProps {
    meta: TimeSubpathMeta;
    metrics?: readonly { label: string; value: string | number }[];
    children: ReactNode;
}

export function TimeWorkbenchFrame({
    meta,
    metrics,
    children,
}: TimeWorkbenchFrameProps): React.ReactElement {
    const snippets = useContext(StellarTimeSnippetsContext);
    const highlightedHtml = snippets[meta.id];

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-(--border) pb-4">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-lg font-bold text-heading sm:text-xl">
                            {meta.name}
                        </h3>
                        <Badge text={meta.subpath} variant="violet" size="sm" />
                    </div>
                    <p className="text-content-muted text-xs sm:text-sm">
                        <span className="font-medium text-content">
                            {meta.summary}
                        </span>
                    </p>
                    <p className="text-content-muted font-mono text-[0.7rem]">
                        Exports: {meta.keyExports}
                    </p>
                </div>

                {metrics && metrics.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {metrics.map((metric) => (
                            <div
                                key={metric.label}
                                className="rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 text-right"
                            >
                                <div className="font-mono text-[0.65rem] uppercase tracking-wider text-content-muted">
                                    {metric.label}
                                </div>
                                <div className="font-mono text-sm font-bold text-heading tabular-nums">
                                    {metric.value}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : null}
            </div>

            <div>{children}</div>

            {highlightedHtml ? (
                <div className="[&_.prose]:max-w-none [&_.prose_figure]:my-0">
                    <RichMarkdownContent html={highlightedHtml} />
                </div>
            ) : (
                <pre className="overflow-x-auto rounded-lg border border-(--border) bg-surface-bar p-3 font-mono text-xs leading-relaxed text-heading">
                    <code>{meta.snippet}</code>
                </pre>
            )}
        </div>
    );
}

export const timePillClasses = (active: boolean): string =>
    active
        ? "cursor-pointer rounded-md border border-violet/50 bg-violet/14 px-3 py-1.5 font-mono text-xs font-semibold text-violet transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-violet/60"
        : "cursor-pointer rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs font-medium text-content-muted transition-colors hover:border-(--border-strong) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-violet/60";
