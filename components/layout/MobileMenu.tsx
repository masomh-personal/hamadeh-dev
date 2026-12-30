import { useLocation } from "@tanstack/react-router";
import {
    type FocusEvent,
    type ReactNode,
    useEffect,
    useRef,
    useState,
} from "react";
import { HiMenu, HiX } from "react-icons/hi";
import { Link } from "@/components/ui/Link";
import { cn } from "@/lib/utils";
import { isNavRouteActive, useActivePathname } from "./NavLink";
import type { SectionAccent } from "./NavLink";

export interface MobileNavItem {
    name: string;
    href: string;
    icon: ReactNode;
    external?: boolean;
    accent?: SectionAccent;
}

interface MobileMenuProps {
    items: MobileNavItem[];
}

export function MobileMenu({ items }: MobileMenuProps) {
    const pathname = useLocation({ select: (location) => location.pathname });
    const activePathname = useActivePathname();
    const [openForPathname, setOpenForPathname] = useState<string | null>(null);
    const isOpen = openForPathname === pathname;
    const containerRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const menuPanelRef = useRef<HTMLDivElement>(null);

    function handleContainerBlur(event: FocusEvent<HTMLDivElement>): void {
        const nextFocus = event.relatedTarget as Node | null;
        if (isOpen && nextFocus && !containerRef.current?.contains(nextFocus)) {
            setOpenForPathname(null);
        }
    }

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const firstLink =
            menuPanelRef.current?.querySelector<HTMLAnchorElement>("a[href]");
        firstLink?.focus();

        function handleKeyDown(event: KeyboardEvent): void {
            if (event.key === "Escape") {
                setOpenForPathname(null);
                menuButtonRef.current?.focus();
            }
        }

        function handlePointerDown(event: PointerEvent): void {
            const target = event.target as Node | null;
            if (
                target &&
                !menuPanelRef.current?.contains(target) &&
                !menuButtonRef.current?.contains(target)
            ) {
                setOpenForPathname(null);
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerdown", handlePointerDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("pointerdown", handlePointerDown);
        };
    }, [isOpen]);

    return (
        <div ref={containerRef} onBlur={handleContainerBlur}>
            <div className="flex items-center gap-2">
                <button
                    ref={menuButtonRef}
                    type="button"
                    onClick={() =>
                        setOpenForPathname((current) =>
                            current === pathname ? null : pathname
                        )
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-content-muted transition-colors hover:bg-(--surface-overlay-hover) hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
                    aria-label={
                        isOpen
                            ? "Close navigation menu"
                            : "Open navigation menu"
                    }
                    aria-expanded={isOpen}
                    aria-controls="mobile-navigation"
                >
                    {isOpen ? (
                        <HiX aria-hidden="true" className="h-5 w-5" />
                    ) : (
                        <HiMenu aria-hidden="true" className="h-5 w-5" />
                    )}
                </button>
            </div>

            {isOpen ? (
                <div
                    ref={menuPanelRef}
                    id="mobile-navigation"
                    className="animate-menu-in absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-(--border) bg-surface-bar px-6 py-4 shadow-elevated"
                >
                    <div className="mx-auto flex max-w-6xl flex-col gap-1.5">
                        {items.map((item) => {
                            const isActive =
                                !item.external &&
                                isNavRouteActive(activePathname, item.href);
                            const usesSectionTone =
                                !item.external && item.accent !== undefined;
                            const activeClass = usesSectionTone
                                ? "border-(--section-color)/28 bg-(--section-color)/10 text-(--section-color)"
                                : "border-primary/28 bg-primary/10 text-primary";

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    target={
                                        item.external ? "_blank" : undefined
                                    }
                                    external={item.external}
                                    onClick={() => setOpenForPathname(null)}
                                    icon={item.icon}
                                    iconPosition="left"
                                    data-accent={
                                        usesSectionTone
                                            ? item.accent
                                            : undefined
                                    }
                                    className={cn(
                                        "mx-0 w-full rounded-md border px-3 py-2 text-sm no-underline hover:no-underline transition-[color,background-color,border-color] duration-150",
                                        usesSectionTone &&
                                            "section-tone text-xs font-extrabold uppercase tracking-wider",
                                        isActive
                                            ? activeClass
                                            : "border-transparent text-content-muted hover:border-(--border) hover:bg-(--surface-overlay) hover:text-heading"
                                    )}
                                    aria-current={isActive ? "page" : undefined}
                                >
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ) : null}
        </div>
    );
}
