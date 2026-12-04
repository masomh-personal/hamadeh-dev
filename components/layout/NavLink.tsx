import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Link } from "@/components/ui/Link";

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
    icon: ReactNode;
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

export function NavLink({ href, icon, children }: NavLinkProps) {
    const pathname = useActivePathname();
    const isActive = isNavRouteActive(pathname, href);

    return (
        <Link
            href={href}
            icon={icon}
            iconPosition="left"
            className={`relative mx-0 rounded-md border px-2.5 py-1.5 text-sm no-underline hover:no-underline transition-[color,background-color,border-color] duration-150 ${
                isActive
                    ? "border-primary/28 bg-primary/10 text-primary after:pointer-events-none after:absolute after:inset-x-2.5 after:-bottom-px after:h-[2px] after:rounded-full after:bg-primary"
                    : "border-transparent text-muted hover:border-white/10 hover:bg-white/5 hover:text-heading"
            }`}
            aria-current={isActive ? "page" : undefined}
        >
            {children}
        </Link>
    );
}
