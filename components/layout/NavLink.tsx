import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Link } from "@/components/ui/Link";
import { cn } from "@/lib/utils";
import { sections } from "./sections";

export type SectionAccent = (typeof sections)[keyof typeof sections]["accent"];

export function isNavRouteActive(
    pathname: string | null,
    href: string
): boolean {
    if (!pathname) {
        return false;
    }

    return (
        pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
    );
}

interface NavLinkProps {
    href: string;
    icon?: ReactNode;
    accent?: SectionAccent;
    children: ReactNode;
}

export function useActivePathname(): string | null {
    return useRouterState({
        select: (state) => {
            const isNotFound = state.matches.some(
                (match) =>
                    match.status === "notFound" ||
                    match.routeId === "/$" ||
                    match.loaderData === null
            );
            return isNotFound ? null : state.location.pathname;
        },
    });
}

export function NavLink({ href, icon, accent, children }: NavLinkProps) {
    const pathname = useActivePathname();
    const isActive = isNavRouteActive(pathname, href);

    return (
        <Link
            href={href}
            icon={icon}
            iconPosition="left"
            showIcon={Boolean(icon)}
            data-accent={accent}
            className={cn(
                "section-tone nav-hover mx-0 inline-flex h-full items-center gap-1.5 px-1 text-xs font-extrabold uppercase tracking-wider no-underline hover:no-underline transition-colors duration-200 before:-inset-x-0.5 before:inset-y-3.5 lg:before:-inset-x-1.25",
                isActive
                    ? "text-(--section-color) after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-t-full after:bg-(--section-color)"
                    : "text-content-muted hover:text-heading [&_[data-nav-icon]]:opacity-80 [&_[data-nav-icon]]:transition-opacity [&_[data-nav-icon]]:duration-200 hover:[&_[data-nav-icon]]:opacity-100"
            )}
            aria-current={isActive ? "page" : undefined}
        >
            {children}
        </Link>
    );
}
