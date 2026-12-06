import { Link as RouterLink } from "@tanstack/react-router";
import { FaLinkedin } from "react-icons/fa";
import {
    HiCode,
    HiCollection,
    HiCube,
    HiDocumentText,
    HiHeart,
    HiHome,
    HiMail,
    HiRss,
    HiUser,
} from "react-icons/hi";
import { SiGithub } from "react-icons/si";
import { Logo } from "@/components/Logo";
import { AUTHOR_EMAIL } from "@/lib/site";

const GITHUB_REPO = "masomh-personal/hamadeh-dev";
const LINKEDIN_URL = "https://www.linkedin.com/in/masomh/";
const GITHUB_PROFILE_URL = "https://github.com/masomh-personal";

const STACK_PILLS = ["TypeScript", "React", "Systems", "Bun"] as const;

const linkBase =
    "inline-flex items-center gap-2 text-sm text-content-muted transition-colors duration-150 focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60";

export function Footer(): React.ReactElement {
    const version = import.meta.env.VITE_APP_VERSION ?? "?.?.?";
    const gitBranch = import.meta.env.VITE_GIT_BRANCH;
    const gitSha = import.meta.env.VITE_GIT_SHA;
    const shaShort = gitSha ? gitSha.slice(0, 7) : null;
    const repoUrl = `https://github.com/${GITHUB_REPO}`;
    const encodedBranch = gitBranch
        ? gitBranch.split("/").map(encodeURIComponent).join("/")
        : null;
    const branchUrl = encodedBranch
        ? `${repoUrl}/tree/${encodedBranch}`
        : repoUrl;
    const title = [
        gitBranch && `Branch: ${gitBranch}`,
        gitSha && `SHA: ${gitSha}`,
    ]
        .filter(Boolean)
        .join("\n");

    return (
        <footer className="w-full border-t border-(--border) bg-surface-bar">
            <div className="mx-auto max-w-6xl px-6 py-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
                    {/* Brand & Stack Pills */}
                    <div className="space-y-3">
                        <Logo size="small" />
                        <p className="text-content-muted max-w-xs text-sm leading-relaxed">
                            Personal engineering notebook covering software
                            design, systems tradeoffs, and coding practice.
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {STACK_PILLS.map((pill) => (
                                <span
                                    key={pill}
                                    className="rounded-md border border-(--border) bg-surface px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-content-muted"
                                >
                                    {pill}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Column 1: Explore (Sky) */}
                    <div>
                        <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-primary">
                            Explore
                        </p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <RouterLink
                                    to="/"
                                    className={`${linkBase} hover:text-primary`}
                                >
                                    <HiHome
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-primary/80"
                                    />
                                    <span>Home</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink
                                    to="/projects"
                                    className={`${linkBase} hover:text-primary`}
                                >
                                    <HiCube
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-primary/80"
                                    />
                                    <span>Projects</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink
                                    to="/about"
                                    className={`${linkBase} hover:text-primary`}
                                >
                                    <HiUser
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-primary/80"
                                    />
                                    <span>About</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink
                                    to="/components"
                                    className={`${linkBase} hover:text-primary`}
                                >
                                    <HiCollection
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-primary/80"
                                    />
                                    <span>Components</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </div>

                    {/* Column 2: Writing & Practice (Emerald) */}
                    <div>
                        <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-secondary">
                            Notebook
                        </p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <RouterLink
                                    to="/blog"
                                    className={`${linkBase} hover:text-secondary`}
                                >
                                    <HiDocumentText
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-secondary/80"
                                    />
                                    <span>Blog</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink
                                    to="/practice"
                                    className={`${linkBase} hover:text-secondary`}
                                >
                                    <HiCode
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-secondary/80"
                                    />
                                    <span>Coding Practice</span>
                                </RouterLink>
                            </li>
                            <li>
                                <a
                                    href="/blog/rss.xml"
                                    className={`${linkBase} hover:text-secondary`}
                                >
                                    <HiRss
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-secondary/80"
                                    />
                                    <span>RSS Feed</span>
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Connect (Violet) */}
                    <div>
                        <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-violet">
                            Connect
                        </p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <a
                                    href={GITHUB_PROFILE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${linkBase} hover:text-violet`}
                                >
                                    <SiGithub
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-violet/80"
                                    />
                                    <span>GitHub</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={LINKEDIN_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${linkBase} hover:text-violet`}
                                >
                                    <FaLinkedin
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-violet/80"
                                    />
                                    <span>LinkedIn</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`mailto:${AUTHOR_EMAIL}`}
                                    className={`${linkBase} hover:text-violet`}
                                >
                                    <HiMail
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 shrink-0 text-violet/80"
                                    />
                                    <span>Email</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Hairline Bottom Bar */}
                <div className="mt-7 flex flex-col items-center gap-2.5 border-t border-(--border) pt-6 text-center">
                    {/* Split GitHub repository & build badge */}
                    <a
                        href={branchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={title || "View GitHub repository"}
                        className="group inline-flex max-w-full items-stretch overflow-hidden rounded-lg border border-primary/40 bg-surface text-[0.75rem] shadow-(--shadow-card) transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-px hover:border-primary/75 active:translate-y-0 active:scale-[0.99] motion-reduce:transform-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
                    >
                        <span className="sr-only">
                            View GitHub repository:{" "}
                        </span>
                        <span className="inline-flex items-center gap-1.5 border-r border-(--border) bg-surface-elevated px-2.5 py-1.5 font-heading font-bold tracking-tight text-heading transition-colors group-hover:text-primary">
                            <SiGithub
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                            />
                            <span>GitHub</span>
                        </span>
                        <span className="inline-flex flex-wrap items-center gap-1.5 bg-surface px-3 py-1.5 font-mono text-[0.7rem] font-medium text-content tabular-nums">
                            <span className="font-semibold text-secondary">
                                v{version}
                            </span>
                            <span
                                className="text-content-muted"
                                aria-hidden="true"
                            >
                                /
                            </span>
                            <span className="font-medium text-heading">
                                {gitBranch || "---"}
                            </span>
                            <span
                                className="text-content-muted"
                                aria-hidden="true"
                            >
                                @
                            </span>
                            <span className="font-semibold text-tertiary">
                                {shaShort ?? "-------"}
                            </span>
                        </span>
                    </a>

                    <p className="text-content-muted flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs leading-tight">
                        <span>
                            © <strong>hamadeh.dev</strong>. All rights reserved.
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 leading-none">
                            <span>Built with</span>
                            <HiHeart
                                aria-hidden="true"
                                className="size-3 shrink-0 -translate-y-[0.5px] text-danger drop-shadow-[0_0_6px_color-mix(in_srgb,var(--color-danger)_40%,transparent)]"
                            />
                            <span className="sr-only">love</span>
                            <span>in Atlanta</span>
                        </span>
                    </p>
                </div>
            </div>
        </footer>
    );
}
