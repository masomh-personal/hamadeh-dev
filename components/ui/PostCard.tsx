import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { formatReadingTime } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import type { CardAccent } from "./Card";
import { handleCardSpotlightMove, parseInternalHref } from "./component-utils";

const titleHoverClasses: Record<CardAccent, string> = {
    primary: "group-hover:text-primary",
    secondary: "group-hover:text-secondary",
    violet: "group-hover:text-violet",
    tertiary: "group-hover:text-tertiary",
};

/** Set on the wide first card of a listing; `label` names it when shown. */
export interface LeadPlacement {
    label?: string;
}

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
    /** Heading level for the card title. Defaults to `h2`. */
    headingAs?: "h2" | "h3" | "h4";
    lead?: LeadPlacement;
    /**
     * Morphs the title into the article heading. Leave off where the current
     * page already has one, because transition names must be unique.
     */
    morphTitle?: boolean;
}

/** Names only the clicked title, so it alone travels to the next page. */
function markTitle(event: React.MouseEvent<HTMLAnchorElement>): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }
    for (const marked of document.querySelectorAll(".vt-post-title")) {
        marked.classList.remove("vt-post-title");
    }
    event.currentTarget
        .querySelector("[data-card-title]")
        ?.classList.add("vt-post-title");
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
    headingAs = "h2",
    lead,
    morphTitle = false,
}: PostCardProps): React.ReactElement {
    const Heading = headingAs;
    const { to, search, hash } = parseInternalHref(href);

    return (
        <Link
            to={to}
            search={search}
            hash={hash}
            data-accent={accent}
            onClick={morphTitle ? markTitle : undefined}
            onPointerMove={handleCardSpotlightMove}
            className="surface-card radius-card card-chrome card-hover group flex h-full min-w-0 flex-col p-4 text-content sm:p-5"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                    {icon}
                    <p className="text-content-muted font-mono text-xs uppercase tracking-wide">
                        {lead?.label ? (
                            <span className="font-bold text-heading">
                                {lead.label} ·{" "}
                            </span>
                        ) : null}
                        {formatReadingTime(readingTimeMinutes)}
                    </p>
                </div>
                {headerTrailing}
            </div>

            <Heading
                data-card-title
                className={cn(
                    "font-heading mt-2 font-bold text-heading transition-colors duration-200",
                    lead
                        ? "line-clamp-3 text-2xl md:line-clamp-2 md:text-3xl"
                        : "line-clamp-2 text-xl",
                    titleHoverClasses[accent]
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
