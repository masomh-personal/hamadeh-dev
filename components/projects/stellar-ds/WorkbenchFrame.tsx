import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { HiCheck, HiClipboardCopy, HiCode } from "react-icons/hi";
import { Badge } from "@/components/ui";
import type { StructureMeta } from "@/lib/stellar-ds-catalog";

interface WorkbenchFrameProps {
    meta: StructureMeta;
    metrics?: readonly { label: string; value: string | number }[];
    children: ReactNode;
}

export function WorkbenchFrame({
    meta,
    metrics,
    children,
}: WorkbenchFrameProps): React.ReactElement {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );

    useEffect(() => {
        return () => {
            if (timerRef.current !== undefined) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    const handleCopySnippet = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(meta.snippet);
            setCopied(true);
            if (timerRef.current !== undefined) {
                clearTimeout(timerRef.current);
            }
            timerRef.current = setTimeout(() => {
                setCopied(false);
                timerRef.current = undefined;
            }, 2000);
        } catch {
            // Clipboard may be unavailable in restricted contexts.
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-(--border) pb-4">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-lg font-bold text-heading sm:text-xl">
                            {meta.name}
                        </h3>
                        <Badge
                            text={meta.subpath}
                            variant="primary"
                            size="sm"
                        />
                    </div>
                    <p className="text-content-muted text-xs sm:text-sm">
                        <span className="font-medium text-content">
                            {meta.backing}
                        </span>{" "}
                        · {meta.complexity}
                    </p>
                    <p className="text-content-muted text-xs">
                        Best for: {meta.useCase}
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

            <div className="rounded-lg border border-(--border) bg-surface-bar">
                <div className="flex items-center justify-between gap-2 border-b border-(--border) px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-content-muted">
                        <HiCode
                            aria-hidden="true"
                            className="h-3.5 w-3.5 text-primary"
                        />
                        <span>Usage ({meta.subpath})</span>
                    </span>
                    <button
                        type="button"
                        onClick={handleCopySnippet}
                        aria-label={`Copy ${meta.name} code snippet`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-(--border) bg-surface px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-content-muted transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        {copied ? (
                            <>
                                <HiCheck
                                    aria-hidden="true"
                                    className="h-3 w-3 text-secondary"
                                />
                                <span className="text-secondary">Copied</span>
                            </>
                        ) : (
                            <>
                                <HiClipboardCopy
                                    aria-hidden="true"
                                    className="h-3 w-3"
                                />
                                <span>Copy</span>
                            </>
                        )}
                    </button>
                </div>
                <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-heading">
                    <code>{meta.snippet}</code>
                </pre>
            </div>
        </div>
    );
}

export const controlButtonClasses =
    "inline-flex cursor-pointer items-center justify-center rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs font-semibold text-heading transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50";

export const primaryControlButtonClasses =
    "inline-flex cursor-pointer items-center justify-center rounded-md border border-primary/45 bg-primary/14 px-3 py-1.5 font-mono text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/22 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50";

export const pillSelectorClasses = (active: boolean): string =>
    active
        ? "cursor-pointer rounded-md border border-primary/50 bg-primary/14 px-3 py-1.5 font-mono text-xs font-semibold text-primary transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
        : "cursor-pointer rounded-md border border-(--border) bg-surface-bar px-3 py-1.5 font-mono text-xs font-medium text-content-muted transition-colors hover:border-(--border-strong) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60";
