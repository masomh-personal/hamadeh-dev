import { useEffect, useRef, useState } from "react";
import {
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiExternalLink,
    HiTerminal,
} from "react-icons/hi";
import { SiGithub, SiNpm } from "react-icons/si";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

interface ProjectShowcaseHeaderProps {
    packageName: string;
    version: string;
    docsUrl: string;
    repoUrl: string;
    npmUrl: string;
}

const PACKAGE_MANAGERS: readonly PackageManager[] = [
    "bun",
    "npm",
    "pnpm",
    "yarn",
];

const PM_THEMES: Record<
    PackageManager,
    {
        dataAccent: "secondary" | "danger" | "tertiary" | "primary";
        badgeVariant: "secondary" | "error" | "tertiary" | "primary";
        activePm: string;
        terminal: string;
        focusRing: string;
        hoverLink: string;
        command: (pkg: string) => string;
    }
> = {
    bun: {
        dataAccent: "secondary",
        badgeVariant: "secondary",
        activePm: "bg-secondary/18 text-secondary",
        terminal: "text-secondary",
        focusRing: "focus-visible:ring-secondary/60",
        hoverLink: "hover:border-secondary/45 hover:text-secondary",
        command: (pkg) => `bun add ${pkg}`,
    },
    npm: {
        dataAccent: "danger",
        badgeVariant: "error",
        activePm: "bg-danger/18 text-danger",
        terminal: "text-danger",
        focusRing: "focus-visible:ring-danger/60",
        hoverLink: "hover:border-danger/45 hover:text-danger",
        command: (pkg) => `npm install ${pkg}`,
    },
    pnpm: {
        dataAccent: "tertiary",
        badgeVariant: "tertiary",
        activePm: "bg-tertiary/18 text-tertiary",
        terminal: "text-tertiary",
        focusRing: "focus-visible:ring-tertiary/60",
        hoverLink: "hover:border-tertiary/45 hover:text-tertiary",
        command: (pkg) => `pnpm add ${pkg}`,
    },
    yarn: {
        dataAccent: "primary",
        badgeVariant: "primary",
        activePm: "bg-primary/18 text-primary",
        terminal: "text-primary",
        focusRing: "focus-visible:ring-primary/60",
        hoverLink: "hover:border-primary/45 hover:text-primary",
        command: (pkg) => `yarn add ${pkg}`,
    },
};

export function ProjectShowcaseHeader({
    packageName,
    version,
    docsUrl,
    repoUrl,
    npmUrl,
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

    const theme = PM_THEMES[pkgManager];
    const installCommand = theme.command(packageName);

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
            // Clipboard may be unavailable in restricted contexts.
        }
    };

    return (
        <div
            data-accent={theme.dataAccent}
            className="surface-card radius-card card-chrome accent-bar-static flex flex-col gap-3 p-4 pl-5 lg:flex-row lg:items-center lg:justify-between"
        >
            <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="flex items-center justify-between gap-2 sm:contents">
                    <Badge
                        text={`v${version}`}
                        variant={theme.badgeVariant}
                        size="sm"
                    />
                    <fieldset className="inline-flex shrink-0 rounded border border-(--border) bg-surface p-0.5 font-mono text-[0.6875rem] sm:hidden">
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
                                        ? theme.activePm
                                        : "text-content-muted hover:text-heading"
                                )}
                            >
                                {pm}
                            </button>
                        ))}
                    </fieldset>
                </div>

                <div className="flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-(--border) bg-surface-bar px-2.5 py-1.5 sm:w-auto">
                    <div className="flex min-w-0 items-center gap-2">
                        <fieldset className="hidden shrink-0 rounded border border-(--border) bg-surface p-0.5 font-mono text-[0.6875rem] sm:inline-flex">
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
                                            ? theme.activePm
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
                                className={cn(
                                    "h-3.5 w-3.5 shrink-0 transition-colors",
                                    theme.terminal
                                )}
                            />
                            <code className="truncate">{installCommand}</code>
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
                        className={cn(
                            "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-(--border) bg-surface px-2 py-0.5 font-mono text-[0.6875rem] font-semibold text-content-muted transition-colors focus-visible:outline-hidden focus-visible:ring-2",
                            theme.hoverLink,
                            theme.focusRing
                        )}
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
            </div>

            <nav
                aria-label={`${packageName} external links`}
                className="flex flex-wrap items-center gap-2"
            >
                <a
                    href={docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                        "inline-flex items-center gap-1.5 rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs font-semibold text-heading no-underline transition-colors hover:no-underline focus-visible:outline-hidden focus-visible:ring-2",
                        theme.hoverLink,
                        theme.focusRing
                    )}
                >
                    <HiBookOpen aria-hidden="true" className="h-3.5 w-3.5" />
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
                    className={cn(
                        "inline-flex items-center gap-1.5 rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs font-semibold text-heading no-underline transition-colors hover:no-underline focus-visible:outline-hidden focus-visible:ring-2",
                        theme.hoverLink,
                        theme.focusRing
                    )}
                >
                    <SiGithub aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                </a>
                <a
                    href={npmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                        "inline-flex items-center gap-1.5 rounded-md border border-(--border) bg-surface-bar px-2.5 py-1.5 font-mono text-xs font-semibold text-heading no-underline transition-colors hover:no-underline focus-visible:outline-hidden focus-visible:ring-2",
                        theme.hoverLink,
                        theme.focusRing
                    )}
                >
                    <SiNpm aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>npm</span>
                </a>
            </nav>
        </div>
    );
}
