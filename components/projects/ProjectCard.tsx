import { Link as RouterLink } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiClock,
    HiCube,
    HiSparkles,
    HiTerminal,
} from "react-icons/hi";
import { SiGithub } from "react-icons/si";
import { ContentMetadata } from "@/components/ContentMetadata";
import { ActionChip, Badge } from "@/components/ui";
import { handleCardSpotlightMove } from "@/components/ui/component-utils";
import type { ProjectEntry, ProjectStatus } from "@/lib/projects";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
    project: ProjectEntry;
    headingAs?: "h2" | "h3";
    compact?: boolean;
}

const STATUS_BADGE_VARIANT = {
    active: "secondary",
    alpha: "primary",
    "in-progress": "brand",
} as const;

const PROJECT_STATUS_SHORT: Record<ProjectStatus, string> = {
    active: "Active",
    alpha: "Alpha",
    "in-progress": "In progress",
};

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
    const statusLabel =
        project.statusLabel ?? PROJECT_STATUS_SHORT[project.status];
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
            data-accent={!isUpcoming ? project.accent : undefined}
            onPointerMove={!isUpcoming ? handleCardSpotlightMove : undefined}
            className={cn(
                "surface-card radius-card @container flex h-full flex-col p-5 sm:p-6",
                !isUpcoming && "card-chrome card-top-rim card-hover",
                isUpcoming && "border-dashed opacity-95"
            )}
        >
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <span
                        aria-hidden="true"
                        className={cn(
                            "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                            isUpcoming
                                ? "border-(--border) bg-(--surface-overlay) text-content-muted"
                                : ACCENT_ICON_CLASSES[project.accent]
                        )}
                    >
                        {isUpcoming ? (
                            <HiSparkles className="h-4 w-4" />
                        ) : project.slug === "stellar-time" ? (
                            <HiClock className="h-5 w-5" />
                        ) : (
                            <HiCube className="h-5 w-5" />
                        )}
                    </span>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <Heading className="font-heading text-xl font-bold text-heading sm:text-2xl">
                                {project.href ? (
                                    <RouterLink
                                        to={project.href}
                                        className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-(--card-accent) focus-visible:after:ring-inset"
                                    >
                                        {project.name}
                                    </RouterLink>
                                ) : (
                                    project.name
                                )}
                            </Heading>
                            <Badge
                                text={statusLabel}
                                variant={STATUS_BADGE_VARIANT[project.status]}
                                size="sm"
                            />
                        </div>
                        <p className="text-content-muted mt-1 text-sm leading-relaxed">
                            {compact ? project.compactSummary : project.tagline}
                        </p>
                    </div>
                </div>
            </header>

            <div className="hairline-divider my-4" />

            <div className="flex flex-1 flex-col gap-4">
                {!compact ? (
                    <p className="text-content text-sm leading-relaxed sm:text-base">
                        {project.summary}
                    </p>
                ) : null}

                {project.stats ? (
                    <dl className="grid grid-cols-[1fr_1.15fr_1fr] divide-x divide-(--border) py-1 text-center sm:grid-cols-3">
                        {project.stats.map(({ label, value }) => (
                            <div
                                key={label}
                                className="flex flex-col gap-1 px-1"
                            >
                                <dt className="text-xs leading-snug text-balance text-content-muted sm:text-sm">
                                    {label}
                                </dt>
                                <dd className="order-first font-heading text-lg font-extrabold text-(--card-accent) tabular-nums sm:text-xl">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                ) : null}

                {!compact ? (
                    <>
                        <ul className="text-content space-y-2 text-sm">
                            {project.highlights.map((highlight) => (
                                <li
                                    key={highlight}
                                    className="flex items-start gap-2.5"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-(--card-accent)"
                                    />
                                    <span>{highlight}</span>
                                </li>
                            ))}
                        </ul>

                        <ContentMetadata
                            label="Project features"
                            items={project.focusAreas}
                        />
                    </>
                ) : null}

                {project.installCommand ? (
                    <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--border) bg-surface-bar px-3 py-2 font-mono text-xs text-heading">
                        <span className="inline-flex min-w-0 items-center gap-2 overflow-x-auto">
                            <HiTerminal
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-content-muted"
                            />
                            <code className="whitespace-nowrap">
                                $ {project.installCommand}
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
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-(--border) bg-surface px-2 py-1 text-[0.6875rem] font-semibold text-content-muted transition-colors hover:border-(--border-strong) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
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
                <div
                    className={cn(
                        "mt-5 grid grid-cols-2 items-center gap-2.5 border-t border-(--border) pt-4 [&>a]:justify-center",
                        compact ? "@min-[26rem]:flex" : "@min-[34rem]:flex"
                    )}
                >
                    {project.href ? (
                        <ActionChip
                            href={project.href}
                            accent={project.accent}
                            className="relative z-10 col-span-2"
                        >
                            Interactive Showcase
                        </ActionChip>
                    ) : null}
                    {!compact && project.caseStudyHref ? (
                        <ActionChip
                            href={project.caseStudyHref}
                            accent="secondary"
                            className="relative z-10 col-span-2"
                        >
                            Case Study
                        </ActionChip>
                    ) : null}
                    {project.docsUrl ? (
                        <ActionChip
                            href={project.docsUrl}
                            accent="neutral"
                            external
                            className="relative z-10"
                        >
                            <span className="flex items-center gap-1.5">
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
                            accent="neutral"
                            external
                            className="relative z-10"
                        >
                            <span className="flex items-center gap-1.5">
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
                <div className="mt-5 border-t border-(--border) pt-4">
                    <p className="font-mono text-xs text-content-muted">
                        In design &amp; prototyping. Interactive showcase and
                        npm release coming soon.
                    </p>
                </div>
            )}
        </article>
    );
}
