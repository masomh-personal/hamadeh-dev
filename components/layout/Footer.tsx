import { Link as RouterLink } from "@tanstack/react-router";
import { FaLinkedin } from "react-icons/fa";
import {
    HiArrowRight,
    HiCode,
    HiCollection,
    HiCube,
    HiDocumentText,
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
    "nav-hover inline-flex items-center gap-2 text-sm font-semibold text-content-muted transition-colors duration-200 ease-out before:-inset-x-2 before:-inset-y-1 hover:text-heading focus-visible:rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60";

const iconClass = "h-3.5 w-3.5 shrink-0";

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
                            Personal engineering portfolio and notebook covering
                            open-source libraries, systems design, and coding
                            practice.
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

                    {/* Column 1: Explore */}
                    <div>
                        <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-heading">
                            Explore
                        </p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <RouterLink to="/" className={linkBase}>
                                    <HiHome
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>Home</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink to="/projects" className={linkBase}>
                                    <HiCube
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>Projects</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink to="/about" className={linkBase}>
                                    <HiUser
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>About</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink
                                    to="/components"
                                    className={linkBase}
                                >
                                    <HiCollection
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>Components</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </div>

                    {/* Column 2: Notebook */}
                    <div>
                        <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-heading">
                            Notebook
                        </p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <RouterLink to="/blog" className={linkBase}>
                                    <HiDocumentText
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>Blog</span>
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink to="/practice" className={linkBase}>
                                    <HiCode
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>Coding Practice</span>
                                </RouterLink>
                            </li>
                            <li>
                                <a href="/blog/rss.xml" className={linkBase}>
                                    <HiRss
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>RSS Feed</span>
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Connect */}
                    <div>
                        <p className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] text-heading">
                            Connect
                        </p>
                        <ul className="mt-3 space-y-2">
                            <li>
                                <a
                                    href={GITHUB_PROFILE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkBase}
                                >
                                    <SiGithub
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>GitHub</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={LINKEDIN_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkBase}
                                >
                                    <FaLinkedin
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>LinkedIn</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`mailto:${AUTHOR_EMAIL}`}
                                    className={linkBase}
                                >
                                    <HiMail
                                        aria-hidden="true"
                                        className={iconClass}
                                    />
                                    <span>Email</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Hairline Bottom Bar */}
                <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-(--border) pt-6 text-center md:flex-row md:text-left">
                    <div className="flex flex-col items-center gap-2 text-xs sm:flex-row sm:gap-4">
                        <p className="text-content-muted leading-tight">
                            © <strong>hamadeh.dev</strong> · Built with{" "}
                            <span aria-hidden="true">❤️</span>
                            <span className="sr-only">love</span> in Atlanta
                        </p>
                        <span
                            aria-hidden="true"
                            className="hidden h-4 border-l border-(--border-strong) sm:block"
                        />
                        <RouterLink
                            to="/projects/hamadeh-dev/case-study"
                            className="group nav-hover inline-flex items-center gap-1.5 rounded-sm font-semibold text-primary transition-colors duration-200 ease-out before:-inset-x-2 before:-inset-y-1 hover:text-primary-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            How this site is built
                            <HiArrowRight
                                aria-hidden="true"
                                className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                            />
                        </RouterLink>
                    </div>

                    <a
                        href={branchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={title || "View GitHub repository"}
                        className="inline-flex max-w-full items-center gap-2 rounded-md border border-(--border) bg-surface px-2.5 py-1 font-mono text-[0.7rem] text-content-muted transition-colors duration-200 ease-out hover:border-(--border-strong) hover:bg-(--surface-overlay) hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
                    >
                        <span className="sr-only">
                            View GitHub repository:{" "}
                        </span>
                        <SiGithub
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                        />
                        <span className="tabular-nums">
                            v{version}
                            {gitBranch ? ` / ${gitBranch}` : ""}
                            {shaShort ? ` @ ${shaShort}` : ""}
                        </span>
                    </a>
                </div>
            </div>
        </footer>
    );
}
