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
    icon?: ReactNode;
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
            showIcon={Boolean(icon)}
            className={`relative mx-0 inline-flex h-full items-center px-1.5 text-sm font-medium no-underline hover:no-underline transition-colors duration-150 ${
                isActive
                    ? "text-heading after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-t-full after:bg-primary"
                    : "text-content-muted hover:text-heading"
            }`}
            aria-current={isActive ? "page" : undefined}
        >
            {children}
        </Link>
    );
}
