import {
    type FocusEvent,
    type ReactNode,
    useEffect,
    useRef,
    useState,
} from "react";
import { HiMenu, HiX } from "react-icons/hi";
import { Link } from "@/components/ui/Link";
import { isNavRouteActive, useActivePathname } from "./NavLink";

export interface MobileNavItem {
    name: string;
    href: string;
    icon: ReactNode;
    external?: boolean;
}

interface MobileMenuProps {
    items: MobileNavItem[];
}

export function MobileMenu({ items }: MobileMenuProps) {
    const pathname = useActivePathname();
    const [openForPathname, setOpenForPathname] = useState<string | null>(null);
    const isOpen =
        openForPathname !== null &&
        pathname !== null &&
        openForPathname === pathname;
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
        <div
            ref={containerRef}
            onBlur={handleContainerBlur}
            className="md:hidden"
        >
            <div className="flex items-center gap-2">
                <button
                    ref={menuButtonRef}
                    type="button"
                    onClick={() =>
                        setOpenForPathname((current) =>
                            current === pathname ? null : pathname
                        )
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-content-muted transition-colors hover:bg-white/8 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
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
                    className="animate-menu-in absolute inset-x-0 top-16 border-b border-(--border) bg-surface-bar/98 px-6 py-4 shadow-[0_16px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
                >
                    <div className="mx-auto flex max-w-6xl flex-col gap-1.5">
                        {items.map((item) => {
                            const isActive =
                                !item.external &&
                                isNavRouteActive(pathname, item.href);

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
                                    className={`mx-0 w-full rounded-md border px-3 py-2 text-sm no-underline hover:no-underline transition-[color,background-color,border-color] duration-150 ${
                                        isActive
                                            ? "border-primary/28 bg-primary/10 text-primary"
                                            : "border-transparent text-content-muted hover:border-white/10 hover:bg-white/5 hover:text-heading"
                                    }`}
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
