import { useEffect, useRef, useState } from "react";
import {
    HiArrowRight,
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiCube,
} from "react-icons/hi";
import { ActionChip } from "@/components/ui";
import { handleCardSpotlightMove } from "@/components/ui/component-utils";
import { getProjectBySlug } from "@/lib/projects";
import { cn } from "@/lib/utils";

interface SidebarProjectPromoProps {
    accent?: "primary" | "secondary";
}

const ACCENT_STYLES = {
    primary: {
        eyebrow: "text-primary",
        dot: "bg-primary",
        iconBox: "border-primary/30 bg-primary/12 text-primary",
        hoverText: "hover:text-primary",
        copyHover: "hover:border-primary/45 hover:text-primary",
    },
    secondary: {
        eyebrow: "text-secondary",
        dot: "bg-secondary",
        iconBox: "border-secondary/30 bg-secondary/12 text-secondary",
        hoverText: "hover:text-secondary",
        copyHover: "hover:border-secondary/45 hover:text-secondary",
    },
} as const;

/**
 * Compact editorial project CTA rendered beneath the "On This Page" sidebar
 * on blog posts and coding practice entries to surface `stellar-ds`.
 */
export function SidebarProjectPromo({
    accent = "primary",
}: SidebarProjectPromoProps): React.ReactElement | null {
    const project = getProjectBySlug("stellar-ds");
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

    if (!project) {
        return null;
    }

    const styles = ACCENT_STYLES[accent];
    const installCmd = project.installCommand ?? "bun add stellar-ds@next";

    const handleCopy = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(installCmd);
            setCopied(true);
            if (timerRef.current !== undefined) {
                clearTimeout(timerRef.current);
            }
            timerRef.current = setTimeout(() => {
                setCopied(false);
                timerRef.current = undefined;
            }, 2000);
        } catch {
            // Clipboard API may be unavailable in restricted contexts.
        }
    };

    return (
        <aside
            aria-label="Featured open-source library"
            data-accent={accent}
            onPointerMove={handleCardSpotlightMove}
            className="surface-card card-chrome accent-bar-static mt-5 rounded-xl p-4 pl-5"
        >
            <p
                className={cn(
                    "inline-flex items-center gap-1.5 font-mono text-[0.65rem] font-bold uppercase tracking-widest",
                    styles.eyebrow
                )}
            >
                <span
                    aria-hidden="true"
                    className={cn("h-1.5 w-1.5 rounded-full", styles.dot)}
                />
                <span>Open Source</span>
            </p>

            <div className="mt-2 flex items-center gap-2">
                <span
                    aria-hidden="true"
                    className={cn(
                        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                        styles.iconBox
                    )}
                >
                    <HiCube className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                    <p className="font-heading truncate text-sm font-bold text-heading">
                        {project.name}
                    </p>
                    <p className="font-mono text-[0.625rem] text-content-muted">
                        18 TypeScript DS · 0 deps
                    </p>
                </div>
            </div>

            <p className="text-content-muted mt-2.5 text-xs leading-relaxed">
                Pure-ESM, tree-shakeable data structures built for Node, Bun,
                and browsers.
            </p>

            <div className="mt-3 flex items-center justify-between gap-1.5 rounded-md border border-(--border) bg-surface-bar px-2 py-1.5 font-mono text-[0.65rem] text-heading">
                <code className="truncate">{installCmd}</code>
                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={
                        copied
                            ? "Copied install command"
                            : "Copy stellar-ds install command"
                    }
                    className={cn(
                        "inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-transparent text-content-muted transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60",
                        styles.copyHover
                    )}
                >
                    {copied ? (
                        <HiCheck
                            aria-hidden="true"
                            className="h-3.5 w-3.5 text-secondary"
                        />
                    ) : (
                        <HiClipboardCopy
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                        />
                    )}
                </button>
            </div>

            <div className="mt-3 flex flex-col gap-2">
                <ActionChip
                    href={project.href ?? "/projects/stellar-ds"}
                    accent={accent}
                    className="w-full justify-center text-[0.7rem]"
                >
                    Try Live Lab
                </ActionChip>
                {project.docsUrl ? (
                    <a
                        href={project.docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            "inline-flex items-center justify-center gap-1.5 whitespace-nowrap py-1 font-mono text-[0.6875rem] text-content-muted no-underline transition-colors hover:no-underline focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60",
                            styles.hoverText
                        )}
                    >
                        <HiBookOpen
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0"
                        />
                        <span>API Docs</span>
                        <HiArrowRight
                            aria-hidden="true"
                            className="h-3 w-3 shrink-0 opacity-75"
                        />
                    </a>
                ) : null}
            </div>
        </aside>
    );
}
