import { useEffect, useRef, useState } from "react";
import {
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiCube,
    HiSparkles,
    HiTerminal,
} from "react-icons/hi";
import { SiGithub } from "react-icons/si";
import { ActionChip, Badge } from "@/components/ui";
import { handleCardSpotlightMove } from "@/components/ui/component-utils";
import type { ProjectEntry } from "@/lib/projects";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
    project: ProjectEntry;
    headingAs?: "h2" | "h3";
    compact?: boolean;
}

const STATUS_BADGE_VARIANT = {
    active: "secondary",
    alpha: "primary",
    "in-progress": "violet",
} as const;

const ACCENT_BULLET_CLASSES = {
    primary: "bg-primary/75",
    secondary: "bg-secondary/75",
    violet: "bg-violet/75",
    tertiary: "bg-tertiary/75",
} as const;

const ACCENT_ICON_CLASSES = {
    primary: "border-primary/30 bg-primary/12 text-primary",
    secondary: "border-secondary/30 bg-secondary/12 text-secondary",
    violet: "border-violet/30 bg-violet/12 text-violet",
    tertiary: "border-tertiary/30 bg-tertiary/12 text-tertiary",
} as const;

export function ProjectCard({
    project,
    headingAs = "h3",
    compact = false,
}: ProjectCardProps): React.ReactElement {
    const Heading = headingAs;
    const isUpcoming = project.status === "in-progress";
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

    const handleCopyInstall = async (): Promise<void> => {
        if (!project.installCommand) {
            return;
        }
        try {
            await navigator.clipboard.writeText(project.installCommand);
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
        <article
            data-accent={project.accent}
            onPointerMove={handleCardSpotlightMove}
            className={cn(
                "surface-card radius-card card-chrome accent-bar-static flex h-full flex-col p-5 pl-6 sm:p-6 sm:pl-7",
                !isUpcoming && "card-hover",
                isUpcoming && "border-dashed opacity-95"
            )}
        >
            <header className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <span
                        aria-hidden="true"
                        className={cn(
                            "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                            ACCENT_ICON_CLASSES[project.accent]
                        )}
                    >
                        {isUpcoming ? (
                            <HiSparkles className="h-4 w-4" />
                        ) : (
                            <HiCube className="h-4 w-4" />
                        )}
                    </span>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <Heading className="font-heading text-xl font-bold text-heading sm:text-2xl">
                                {project.name}
                            </Heading>
                            {project.statusLabel ? (
                                <Badge
                                    text={project.statusLabel}
                                    variant={
                                        STATUS_BADGE_VARIANT[project.status]
                                    }
                                    size="sm"
                                />
                            ) : null}
                        </div>
                        <p className="text-content-muted mt-1 text-sm leading-relaxed">
                            {project.tagline}
                        </p>
                    </div>
                </div>
            </header>

            <div className="hairline-divider relative z-10 my-4" />

            <div className="relative z-10 flex flex-1 flex-col gap-4">
                <p className="text-content text-sm leading-relaxed sm:text-base">
                    {project.summary}
                </p>

                {!compact ? (
                    <ul className="text-content space-y-2 text-sm">
                        {project.highlights.map((highlight) => (
                            <li
                                key={highlight}
                                className="flex items-start gap-2.5"
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        "mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full",
                                        ACCENT_BULLET_CLASSES[project.accent]
                                    )}
                                />
                                <span>{highlight}</span>
                            </li>
                        ))}
                    </ul>
                ) : null}

                <div className="flex flex-wrap gap-1.5">
                    {project.focusAreas.map((area) => (
                        <span
                            key={area}
                            className="rounded-md border border-(--border) bg-surface-bar px-2 py-0.5 font-mono text-[0.7rem] font-medium text-content-muted"
                        >
                            {area}
                        </span>
                    ))}
                </div>

                {project.installCommand ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--border) bg-surface-bar px-3 py-2 font-mono text-xs text-heading">
                        <span className="inline-flex min-w-0 items-center gap-2 overflow-x-auto">
                            <HiTerminal
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-primary"
                            />
                            <code className="whitespace-nowrap">
                                {project.installCommand}
                            </code>
                        </span>
                        <button
                            type="button"
                            onClick={handleCopyInstall}
                            aria-label={
                                copied
                                    ? `Copied ${project.installCommand}`
                                    : `Copy install command for ${project.name}`
                            }
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-(--border) bg-surface px-2 py-1 text-[0.6875rem] font-semibold text-content-muted transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            {copied ? (
                                <>
                                    <HiCheck
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 text-secondary"
                                    />
                                    <span className="text-secondary">
                                        Copied
                                    </span>
                                </>
                            ) : (
                                <>
                                    <HiClipboardCopy
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                    />
                                    <span>Copy</span>
                                </>
                            )}
                        </button>
                    </div>
                ) : null}
            </div>

            {project.href || project.docsUrl || project.repoUrl ? (
                <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2.5 border-t border-(--border) pt-4">
                    {project.href ? (
                        <ActionChip href={project.href} accent={project.accent}>
                            Interactive Showcase
                        </ActionChip>
                    ) : null}
                    {project.docsUrl ? (
                        <ActionChip
                            href={project.docsUrl}
                            accent="secondary"
                            external
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <HiBookOpen
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                />
                                <span>Docs</span>
                            </span>
                        </ActionChip>
                    ) : null}
                    {project.repoUrl ? (
                        <ActionChip
                            href={project.repoUrl}
                            accent="violet"
                            external
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <SiGithub
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                />
                                <span>GitHub</span>
                            </span>
                        </ActionChip>
                    ) : null}
                </div>
            ) : (
                <div className="relative z-10 mt-5 border-t border-(--border) pt-4">
                    <p className="font-mono text-xs text-content-muted">
                        In design &amp; prototyping. Interactive showcase and
                        npm release coming soon.
                    </p>
                </div>
            )}
        </article>
    );
}
