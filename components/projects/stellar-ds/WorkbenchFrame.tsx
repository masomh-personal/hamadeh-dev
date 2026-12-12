import { createContext, type ReactNode, useContext } from "react";
import { RichMarkdownContent } from "@/components/markdown/RichMarkdownContent";
import type { StellarDsDemoMeta } from "@/lib/stellar-ds-catalog";

export const StellarSnippetsContext = createContext<
    Readonly<Record<string, string>>
>({});

interface WorkbenchFrameProps {
    meta: StellarDsDemoMeta;
    metrics?: readonly { label: string; value: string | number }[];
    children: ReactNode;
}

export function WorkbenchFrame({
    meta,
    metrics,
    children,
}: WorkbenchFrameProps): React.ReactElement {
    const snippets = useContext(StellarSnippetsContext);
    const highlightedHtml = snippets[meta.id];

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-(--border) pb-4">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                        <h3 className="font-heading text-lg font-bold text-heading sm:text-xl">
                            {meta.title}
                        </h3>
                        <code className="font-mono text-xs text-primary">
                            {meta.subpath}
                        </code>
                    </div>
                    <p className="text-content-muted text-xs sm:text-sm">
                        {meta.summary}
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

export const controlButtonClasses =
    "inline-flex cursor-pointer items-center justify-center rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs font-semibold text-heading transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50";

export const primaryControlButtonClasses =
    "inline-flex cursor-pointer items-center justify-center rounded-md border border-primary/45 bg-primary/14 px-3 py-1.5 font-mono text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/22 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50";
