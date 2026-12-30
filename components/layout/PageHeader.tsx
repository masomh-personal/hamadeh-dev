import type { IconType } from "react-icons";
import { cn } from "@/lib/utils";
import { BackButton } from "./BackButton";
import { sections, type SiteSection } from "./sections";

interface PageHeaderProps {
    section?: SiteSection;
    /** Image path shown beside the title instead of the section icon */
    logo?: string;
    /** Monospace eyebrow kicker rendered above the title */
    eyebrow?: string;
    /** Main page title (h1) */
    title: string;
    /** Optional avatar/headshot shown to the left of the title */
    avatar?: React.ReactNode;
    /** Optional short description below the title */
    description?: React.ReactNode;
    /** Extra class for the header wrapper (e.g. mb-10) */
    className?: string;
    /** Size of the title: default (standard h1) or large (hero-style) */
    titleSize?: "default" | "large";
    /** Extra class for the description paragraph */
    descriptionClassName?: string;
    /** Omit on top-level pages, where the logo already leads home */
    backLink?: { href: string; label: string };
    /** Optional actions (e.g. buttons/links). Rendered below the description inside the main content flow. */
    actions?: React.ReactNode;
    /** Whether to render a subtle divider below the header content */
    showDivider?: boolean;
}

const titleSizeClasses = {
    default: "font-extrabold tracking-[-0.025em] text-heading",
    large: "font-heading text-3xl font-extrabold leading-tight tracking-[-0.032em] text-heading md:text-4xl",
};
const PAGE_HEADER_BASE_CLASS = "mb-8 md:mb-10";

function TitleMark({
    logo,
    Icon,
}: {
    logo: string | undefined;
    Icon: IconType | undefined;
}): React.ReactElement | null {
    if (logo) {
        return <img src={logo} alt="" width={40} height={40} />;
    }
    if (!Icon) {
        return null;
    }
    return (
        <span className="section-icon" aria-hidden="true">
            <Icon className="size-5" />
        </span>
    );
}

export function PageHeader({
    section,
    logo,
    eyebrow,
    title,
    avatar,
    description,
    className,
    titleSize = "default",
    descriptionClassName,
    backLink,
    actions,
    showDivider = false,
}: PageHeaderProps) {
    const identity = section && sections[section];
    const Icon = identity?.icon;
    const content = (
        <div
            className="section-tone flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            data-accent={identity?.accent}
        >
            <div className="min-w-0">
                {eyebrow != null ? (
                    <p className="section-kicker mb-2">{eyebrow}</p>
                ) : null}
                <h1
                    className={cn(
                        titleSizeClasses[titleSize],
                        "flex items-center gap-3"
                    )}
                >
                    <TitleMark logo={logo} Icon={Icon} />
                    {title}
                </h1>
                {description != null && (
                    <p
                        className={cn(
                            "text-content-muted mt-2",
                            descriptionClassName
                        )}
                    >
                        {description}
                    </p>
                )}
                {actions != null && (
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
                        {actions}
                    </div>
                )}
            </div>
            {backLink ? (
                <BackButton
                    {...backLink}
                    className="shrink-0 self-start md:self-auto"
                />
            ) : null}
        </div>
    );

    if (avatar != null) {
        return (
            <header
                data-page-accent={identity?.accent}
                className={cn(PAGE_HEADER_BASE_CLASS, className)}
            >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[auto_1fr] md:items-start md:gap-6">
                    <div className="shrink-0 place-self-start md:border-r-2 md:border-(--border) md:pr-8">
                        {avatar}
                    </div>
                    {content}
                </div>
                {showDivider ? <hr className="hairline-divider mt-6" /> : null}
            </header>
        );
    }

    return (
        <header
            data-page-accent={identity?.accent}
            className={cn(PAGE_HEADER_BASE_CLASS, className)}
        >
            {content}
            {showDivider ? <hr className="hairline-divider mt-6" /> : null}
        </header>
    );
}
