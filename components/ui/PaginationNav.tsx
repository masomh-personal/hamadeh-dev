import { Link as RouterLink } from "@tanstack/react-router";
import { HiArrowLeft, HiArrowRight, HiBan } from "react-icons/hi";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { parseInternalHref } from "./component-utils";

interface PaginationNavProps {
    currentPage: number;
    totalPages: number;
    getPageHref: (page: number) => string;
    className?: string;
}

type PageSlot =
    | { type: "page"; page: number }
    | { type: "ellipsis"; key: string };

function getVisiblePages(currentPage: number, totalPages: number): PageSlot[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => ({
            type: "page" as const,
            page: i + 1,
        }));
    }

    const slots: PageSlot[] = [{ type: "page", page: 1 }];

    if (currentPage > 3) {
        slots.push({ type: "ellipsis", key: "ellipsis-start" });
    }

    const rangeStart = Math.max(2, currentPage - 1);
    const rangeEnd = Math.min(totalPages - 1, currentPage + 1);

    for (let i = rangeStart; i <= rangeEnd; i++) {
        slots.push({ type: "page", page: i });
    }

    if (currentPage < totalPages - 2) {
        slots.push({ type: "ellipsis", key: "ellipsis-end" });
    }

    slots.push({ type: "page", page: totalPages });

    return slots;
}

export function PaginationNav({
    currentPage,
    totalPages,
    getPageHref,
    className,
}: PaginationNavProps): React.ReactElement | null {
    if (totalPages <= 1) {
        return null;
    }

    const hasPrevious = currentPage > 1;
    const hasNext = currentPage < totalPages;
    const visiblePages = getVisiblePages(currentPage, totalPages);

    const itemBase =
        "inline-flex items-center justify-center rounded-md border border-transparent text-xs font-semibold transition-[color,background-color,border-color] duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)";
    const itemSize = "h-8 min-w-7 px-1.5";
    const itemInteractive =
        "hover:border-(--border) hover:bg-(--surface-overlay) hover:text-heading";
    const buttonPadding = "px-3.5";
    const disabledDim = "opacity-40";

    return (
        <nav
            aria-label="Pagination"
            className={cn("flex justify-center", className)}
        >
            <ul className="flex flex-wrap items-center justify-center gap-1">
                <li className="mr-1.5">
                    <Button
                        href={
                            hasPrevious
                                ? getPageHref(currentPage - 1)
                                : undefined
                        }
                        variant={hasPrevious ? "secondary" : "outline"}
                        size="xs"
                        disabled={!hasPrevious}
                        icon={hasPrevious ? <HiArrowLeft /> : <HiBan />}
                        iconPosition="left"
                        enforceMinWidth={false}
                        className={cn(
                            buttonPadding,
                            !hasPrevious && disabledDim
                        )}
                    >
                        Previous
                    </Button>
                </li>

                {visiblePages.map((slot) => {
                    if (slot.type === "ellipsis") {
                        return (
                            <li
                                key={slot.key}
                                aria-hidden="true"
                                className={cn(
                                    itemBase,
                                    itemSize,
                                    "cursor-default text-content-muted"
                                )}
                            >
                                &hellip;
                            </li>
                        );
                    }

                    const isCurrent = slot.page === currentPage;
                    const { to, search, hash } = parseInternalHref(
                        getPageHref(slot.page)
                    );

                    return (
                        <li key={slot.page}>
                            <RouterLink
                                to={to}
                                search={search}
                                hash={hash}
                                preload={false}
                                aria-current={isCurrent ? "page" : undefined}
                                className={cn(
                                    itemBase,
                                    itemSize,
                                    isCurrent
                                        ? "border border-primary/45 bg-primary/14 text-primary font-bold"
                                        : cn(
                                              itemInteractive,
                                              "text-content-muted"
                                          )
                                )}
                            >
                                {slot.page}
                            </RouterLink>
                        </li>
                    );
                })}

                <li className="ml-1.5">
                    <Button
                        href={
                            hasNext ? getPageHref(currentPage + 1) : undefined
                        }
                        variant={hasNext ? "tertiary" : "outline"}
                        size="xs"
                        disabled={!hasNext}
                        icon={hasNext ? <HiArrowRight /> : <HiBan />}
                        iconPosition="right"
                        enforceMinWidth={false}
                        className={cn(buttonPadding, !hasNext && disabledDim)}
                    >
                        Next
                    </Button>
                </li>
            </ul>
        </nav>
    );
}
