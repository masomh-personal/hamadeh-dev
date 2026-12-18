import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa";
import {
    HiCode,
    HiCube,
    HiDocumentText,
    HiSearch,
    HiUser,
} from "react-icons/hi";
import { SiGithub } from "react-icons/si";
import { Logo } from "@/components/Logo";
import { Link } from "@/components/ui/Link";
import { prefetchCommandIndex } from "./CommandPalette";
import { MobileMenu, type MobileNavItem } from "./MobileMenu";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";

interface NavItem {
    name: string;
    href: string;
    icon: IconType;
    external?: boolean;
}

const PRIMARY_NAVIGATION: readonly NavItem[] = [
    { name: "Projects", href: "/projects", icon: HiCube },
    { name: "Blog", href: "/blog", icon: HiDocumentText },
    { name: "Practice", href: "/practice", icon: HiCode },
    { name: "About", href: "/about", icon: HiUser },
];

const SOCIAL_LINKS: readonly NavItem[] = [
    {
        name: "GitHub",
        href: "https://github.com/masomh-personal",
        icon: SiGithub,
        external: true,
    },
    {
        name: "LinkedIn",
        href: "https://www.linkedin.com/in/masomh/",
        icon: FaLinkedin,
        external: true,
    },
];

interface HeaderProps {
    onOpenCommandPalette?: () => void;
}

export function Header({ onOpenCommandPalette }: HeaderProps) {
    const mobileItems: MobileNavItem[] = [
        ...PRIMARY_NAVIGATION,
        ...SOCIAL_LINKS,
    ].map((item) => {
        const Icon = item.icon;
        return {
            name: item.name,
            href: item.href,
            external: item.external,
            icon: (
                <Icon
                    aria-hidden="true"
                    className={item.external ? "h-3.5 w-3.5 pr-0.5" : "h-4 w-4"}
                />
            ),
        };
    });

    return (
        <header className="sticky top-0 z-50 w-full border-b border-(--border) bg-surface-bar shadow-(--shadow-chrome)">
            <nav
                aria-label="Primary"
                className="relative mx-auto max-w-6xl px-2 sm:px-3 lg:px-6"
            >
                <div className="flex h-16 items-center justify-between gap-2 lg:gap-4">
                    <Logo size="default" />

                    {/* Desktop Navigation */}
                    <div className="hidden h-full items-center gap-5 md:flex">
                        <div className="flex h-full items-center gap-4">
                            {PRIMARY_NAVIGATION.map((item) => (
                                <NavLink key={item.name} href={item.href}>
                                    {item.name}
                                </NavLink>
                            ))}
                        </div>

                        <div className="flex items-center gap-1.5 border-l border-(--border) pl-4">
                            <button
                                type="button"
                                onClick={() => onOpenCommandPalette?.()}
                                onMouseEnter={() => {
                                    void prefetchCommandIndex();
                                }}
                                onFocus={() => {
                                    void prefetchCommandIndex();
                                }}
                                aria-keyshortcuts="Meta+K Control+K"
                                title="Search site (Cmd/Ctrl+K)"
                                className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-(--border) bg-surface px-2.5 py-1.5 text-xs text-content-muted transition-[color,background-color,border-color] duration-150 hover:border-(--border-strong) hover:bg-surface-elevated hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
                            >
                                <HiSearch
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 shrink-0"
                                />
                                <span>Search</span>
                                <span className="sr-only"> site</span>
                                <kbd
                                    aria-hidden="true"
                                    className="rounded border border-(--border) bg-(--surface-overlay) px-1 py-0.5 font-mono text-[0.65rem] leading-none text-content-muted"
                                >
                                    ⌘K
                                </kbd>
                            </button>

                            {SOCIAL_LINKS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        target="_blank"
                                        external
                                        variant="muted"
                                        showIcon={false}
                                        className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border border-transparent p-2 leading-none no-underline hover:border-(--border) hover:bg-(--surface-overlay) hover:text-heading hover:no-underline"
                                        aria-label={item.name}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-(--icon-size-header)"
                                        />
                                    </Link>
                                );
                            })}
                            <ThemeToggle />
                        </div>
                    </div>

                    {/* Mobile Actions */}
                    <div className="flex items-center gap-1.5 md:hidden">
                        <button
                            type="button"
                            onClick={() => onOpenCommandPalette?.()}
                            onFocus={() => {
                                void prefetchCommandIndex();
                            }}
                            aria-label="Search site"
                            className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border border-(--border) bg-surface p-2 text-content-muted transition-colors hover:border-(--border-strong) hover:bg-surface-elevated hover:text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
                        >
                            <HiSearch
                                aria-hidden="true"
                                className="size-(--icon-size-header)"
                            />
                        </button>
                        <ThemeToggle />
                        <MobileMenu items={mobileItems} />
                    </div>
                </div>
            </nav>
        </header>
    );
}
