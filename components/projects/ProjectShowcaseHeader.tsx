import { useEffect, useRef, useState } from "react";
import {
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiExternalLink,
    HiTerminal,
} from "react-icons/hi";
import { SiGithub, SiNpm } from "react-icons/si";
import { cn } from "@/lib/utils";

type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

interface ProjectShowcaseHeaderProps {
    packageName: string;
    docsUrl: string;
    repoUrl: string;
    npmUrl: string;
    /** Rendered inside the card, below the install row. */
    children?: React.ReactNode;
}

const PACKAGE_MANAGERS: readonly PackageManager[] = [
    "bun",
    "npm",
    "pnpm",
    "yarn",
];

const PM_COMMANDS: Record<PackageManager, (pkg: string) => string> = {
    bun: (pkg) => `bun add ${pkg}`,
    npm: (pkg) => `npm install ${pkg}`,
    pnpm: (pkg) => `pnpm add ${pkg}`,
    yarn: (pkg) => `yarn add ${pkg}`,
};

const linkClasses =
    "inline-flex items-center gap-1.5 rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs font-semibold text-heading no-underline transition-colors hover:border-(--border-strong) hover:text-primary hover:no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60";

export function ProjectShowcaseHeader({
    packageName,
    docsUrl,
    repoUrl,
    npmUrl,
    children,
}: ProjectShowcaseHeaderProps): React.ReactElement {
    const [pkgManager, setPkgManager] = useState<PackageManager>("bun");
    const [copied, setCopied] = useState(false);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );

    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== undefined) {
                clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

    const installCommand = PM_COMMANDS[pkgManager](packageName);

    const handleCopyInstall = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(installCommand);
            setCopied(true);
            if (copyTimerRef.current !== undefined) {
                clearTimeout(copyTimerRef.current);
            }
            copyTimerRef.current = setTimeout(() => {
                setCopied(false);
                copyTimerRef.current = undefined;
            }, 2000);
        } catch {
            // Clipboard API may be unavailable in restricted contexts.
        }
    };

    return (
        <div className="surface-card radius-card overflow-hidden">
            <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                    <fieldset className="inline-flex w-fit shrink-0 rounded border border-(--border) bg-surface p-0.5 font-mono text-[0.6875rem] sm:hidden">
                        <legend className="sr-only">Package manager</legend>
                        {PACKAGE_MANAGERS.map((pm) => (
                            <button
                                key={pm}
                                type="button"
                                onClick={() => setPkgManager(pm)}
                                aria-pressed={pkgManager === pm}
                                className={cn(
                                    "cursor-pointer rounded px-1.5 py-0.5 font-semibold transition-colors",
                                    pkgManager === pm
                                        ? "bg-primary/14 text-primary"
                                        : "text-content-muted hover:text-heading"
                                )}
                            >
                                {pm}
                            </button>
                        ))}
                    </fieldset>

                    <div className="flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-(--border) bg-surface-bar px-2.5 py-1.5 sm:w-auto">
                        <div className="flex min-w-0 items-center gap-2">
                            <fieldset className="hidden shrink-0 rounded border border-(--border) bg-surface p-0.5 font-mono text-[0.6875rem] sm:inline-flex">
                                <legend className="sr-only">
                                    Package manager
                                </legend>
                                {PACKAGE_MANAGERS.map((pm) => (
                                    <button
                                        key={pm}
                                        type="button"
                                        onClick={() => setPkgManager(pm)}
                                        aria-pressed={pkgManager === pm}
                                        className={cn(
                                            "cursor-pointer rounded px-1.5 py-0.5 font-semibold transition-colors",
                                            pkgManager === pm
                                                ? "bg-primary/14 text-primary"
                                                : "text-content-muted hover:text-heading"
                                        )}
                                    >
                                        {pm}
                                    </button>
                                ))}
                            </fieldset>
                            <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-xs text-heading">
                                <HiTerminal
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 shrink-0 text-content-muted"
                                />
                                <code className="truncate">
                                    {installCommand}
                                </code>
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleCopyInstall}
                            aria-label={
                                copied
                                    ? "Copied install command"
                                    : "Copy install command"
                            }
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-(--border) bg-surface px-2 py-0.5 font-mono text-[0.6875rem] font-semibold text-content-muted transition-colors hover:border-(--border-strong) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            {copied ? (
                                <>
                                    <HiCheck
                                        aria-hidden="true"
                                        className="h-3 w-3 text-secondary"
                                    />
                                    <span className="text-secondary">
                                        Copied
                                    </span>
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
                </div>

                <nav
                    aria-label={`${packageName} external links`}
                    className="flex flex-wrap items-center justify-center gap-2 sm:justify-start"
                >
                    <a
                        href={docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClasses}
                    >
                        <HiBookOpen
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                        />
                        <span>Docs</span>
                        <HiExternalLink
                            aria-hidden="true"
                            className="h-3 w-3 opacity-60"
                        />
                    </a>
                    <a
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClasses}
                    >
                        <SiGithub aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                    </a>
                    <a
                        href={npmUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClasses}
                    >
                        <SiNpm aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>npm</span>
                    </a>
                </nav>
            </div>
            {children}
        </div>
    );
}
