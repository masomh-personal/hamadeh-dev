import { useEffect, useRef, useState } from "react";
import {
    HiArrowRight,
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
} from "react-icons/hi";
import { ActionChip } from "@/components/ui";
import {
    getLibraryProjects,
    type LibraryProject,
    STELLAR_DS,
} from "@/lib/projects";
import { cn } from "@/lib/utils";

interface SidebarProjectPromoProps {
    accent?: "primary" | "secondary";
}

const PROMO_PROJECTS = getLibraryProjects();

/**
 * Compact dual-library editorial CTA rendered beneath the "On This Page"
 * sidebar on blog posts and coding practice entries to surface both
 * `stellar-ds` and `stellar-time` in a single 230px-friendly tabbed card.
 */
export function SidebarProjectPromo(
    _props: SidebarProjectPromoProps
): React.ReactElement | null {
    const [activeProject, setActiveProject] =
        useState<LibraryProject>(STELLAR_DS);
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

    const installCmd = activeProject.installCommand;

    const handleSelectProject = (project: LibraryProject): void => {
        setActiveProject(project);
        setCopied(false);
    };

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
            aria-label="Featured open-source libraries"
            className="surface-card mt-5 rounded-xl p-4"
        >
            <p className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] font-bold uppercase tracking-widest text-content-muted">
                <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-primary"
                />
                <span>Open Source</span>
            </p>

            <div
                role="tablist"
                aria-label="Switch open-source library"
                className="mt-2.5 grid grid-cols-2 gap-1 rounded-md border border-(--border) bg-surface-bar p-0.5"
            >
                {PROMO_PROJECTS.map((project) => {
                    const isActive = activeProject.slug === project.slug;
                    return (
                        <button
                            key={project.slug}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => handleSelectProject(project)}
                            className={cn(
                                "cursor-pointer truncate rounded px-1.5 py-1 font-mono text-[0.625rem] font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60",
                                isActive
                                    ? "border border-primary/45 bg-primary/14 text-primary"
                                    : "border border-transparent text-content-muted hover:text-heading"
                            )}
                        >
                            {project.name}
                        </button>
                    );
                })}
            </div>

            <div className="mt-3 flex items-center gap-2">
                <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-(--border) bg-(--surface-overlay) text-primary"
                >
                    <img
                        src={activeProject.logo}
                        alt=""
                        width={18}
                        height={18}
                    />
                </span>
                <p className="font-heading min-w-0 truncate text-sm font-bold text-heading">
                    {activeProject.name}
                </p>
            </div>

            <p className="text-content-muted mt-2.5 text-xs leading-relaxed">
                {activeProject.tagline}
            </p>

            <div className="mt-3 flex items-center justify-between gap-1.5 rounded-md border border-(--border) bg-surface-bar px-2 py-1.5 font-mono text-[0.65rem] text-heading">
                <code className="truncate">{installCmd}</code>
                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={
                        copied
                            ? "Copied install command"
                            : `Copy ${activeProject.name} install command`
                    }
                    className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-transparent text-content-muted transition-colors hover:border-(--border-strong) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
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
                    href={activeProject.href}
                    accent="primary"
                    className="w-full justify-center text-[0.7rem]"
                >
                    Learn more
                </ActionChip>
                <a
                    href={activeProject.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap py-1 font-mono text-[0.6875rem] text-content-muted no-underline transition-colors hover:text-primary hover:no-underline focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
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
            </div>
        </aside>
    );
}
