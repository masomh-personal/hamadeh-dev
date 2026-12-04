import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { formatReadingTime } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import type { CardAccent } from "./Card";
import { handleCardSpotlightMove, parseInternalHref } from "./component-utils";

const titleHoverClasses: Record<CardAccent, string> = {
    primary: "group-hover:text-primary",
    secondary: "group-hover:text-secondary",
    tertiary: "group-hover:text-tertiary",
};

interface PostCardProps {
    href: string;
    /** Small icon shown beside the reading time. */
    icon: ReactNode;
    readingTimeMinutes: number;
    title: string;
    excerpt: string;
    /** Hover accent tone matching the section identity. */
    accent?: CardAccent;
    /** Optional right-aligned slot in the meta row, such as a difficulty badge. */
    headerTrailing?: ReactNode;
    /** Optional block pinned to the bottom of the card, such as tag badges. */
    footer?: ReactNode;
    /**
     * Problem titles reserve two lines so cards line up across the grid. Blog
     * titles do not, because their length varies far more.
     */
    titleClassName?: string;
    /** Heading level for the card title. Defaults to `h2`. */
    headingAs?: "h2" | "h3" | "h4";
}

/**
 * Shared shell for the blog and problem list cards: an entire card that is one
 * link, with a meta row, title, clamped excerpt, and an optional footer.
 */
export function PostCard({
    href,
    icon,
    readingTimeMinutes,
    title,
    excerpt,
    accent = "primary",
    headerTrailing,
    footer,
    titleClassName,
    headingAs = "h2",
}: PostCardProps): React.ReactElement {
    const Heading = headingAs;
    const { to, search, hash } = parseInternalHref(href);

    return (
        <Link
            to={to}
            search={search}
            hash={hash}
            data-accent={accent}
            onPointerMove={handleCardSpotlightMove}
            className="surface-card radius-card card-chrome card-hover group flex h-full flex-col p-4 text-content sm:p-5"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                    {icon}
                    <p className="text-content-subtle font-mono text-xs uppercase tracking-wide">
                        {formatReadingTime(readingTimeMinutes)}
                    </p>
                </div>
                {headerTrailing}
            </div>

            <Heading
                className={cn(
                    "font-heading mt-2 text-xl font-semibold text-heading transition-colors duration-200",
                    titleHoverClasses[accent],
                    titleClassName
                )}
            >
                {title}
            </Heading>

            <div className="hairline-divider my-3" />

            <p className="font-body text-content line-clamp-3 text-sm leading-relaxed">
                {excerpt}
            </p>

            {footer ? <div className="mt-auto pt-4">{footer}</div> : null}
        </Link>
    );
}
