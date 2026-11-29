import type { ComponentProps, ReactNode } from "react";
import { FaTag } from "react-icons/fa6";
import { cn } from "@/lib/utils";

type BadgeStyle =
    | "primary"
    | "secondary"
    | "tertiary"
    | "brand"
    | "error"
    | "tag-primary"
    | "tag-secondary"
    | "tag-tertiary"
    | "tag-brand"
    | "tag-error"
    | "leetcode-easy"
    | "leetcode-medium"
    | "leetcode-hard";
type BadgeTone = "soft" | "outline" | "solid";

const colorClassesByTone = {
    soft: {
        primary: "border-blue-300 text-blue-700 bg-blue-50",
        secondary: "border-emerald-300 text-emerald-700 bg-emerald-50",
        tertiary: "border-orange-300 text-orange-800 bg-orange-50",
        brand: "border-zinc-300 text-zinc-700 bg-zinc-100",
        error: "border-red-300 text-red-700 bg-red-50",
        "tag-primary": "border-blue-300 text-blue-700 bg-blue-50",
        "tag-secondary": "border-emerald-300 text-emerald-700 bg-emerald-50",
        "tag-tertiary": "border-orange-300 text-orange-800 bg-orange-50",
        "tag-brand": "border-zinc-300 text-zinc-700 bg-zinc-100",
        "tag-error": "border-red-300 text-red-700 bg-red-50",
        "leetcode-easy": "border-emerald-300 text-emerald-800 bg-emerald-50",
        "leetcode-medium": "border-amber-300 text-amber-800 bg-amber-50",
        "leetcode-hard": "border-rose-300 text-rose-800 bg-rose-50",
    },
    outline: {
        primary: "border-blue-500 text-blue-700 bg-transparent",
        secondary: "border-emerald-600 text-emerald-700 bg-transparent",
        tertiary: "border-orange-600 text-orange-800 bg-transparent",
        brand: "border-zinc-400 text-zinc-700 bg-transparent",
        error: "border-red-500 text-red-700 bg-transparent",
        "tag-primary": "border-blue-500 text-blue-700 bg-transparent",
        "tag-secondary": "border-emerald-600 text-emerald-700 bg-transparent",
        "tag-tertiary": "border-orange-600 text-orange-800 bg-transparent",
        "tag-brand": "border-zinc-400 text-zinc-700 bg-transparent",
        "tag-error": "border-red-500 text-red-700 bg-transparent",
        "leetcode-easy": "border-emerald-600 text-emerald-800 bg-transparent",
        "leetcode-medium": "border-amber-600 text-amber-800 bg-transparent",
        "leetcode-hard": "border-rose-600 text-rose-800 bg-transparent",
    },
    solid: {
        primary: "border-sky-300/70 bg-sky-500/90 text-slate-950",
        secondary: "border-emerald-300/70 bg-emerald-500/90 text-slate-950",
        tertiary: "border-amber-200/75 bg-amber-400/95 text-slate-950",
        brand: "border-slate-300/70 bg-slate-500/90 text-slate-950",
        error: "border-rose-200/75 bg-rose-500/90 text-white",
        "tag-primary": "border-sky-300/70 bg-sky-500/90 text-slate-950",
        "tag-secondary":
            "border-emerald-300/70 bg-emerald-500/90 text-slate-950",
        "tag-tertiary": "border-amber-300/70 bg-amber-500/90 text-slate-950",
        "tag-brand": "border-slate-300/70 bg-slate-500/90 text-slate-950",
        "tag-error": "border-rose-300/70 bg-rose-500/90 text-white",
        "leetcode-easy": "border-[#6FF3DF]/65 bg-[#00B8A3] text-slate-950",
        "leetcode-medium": "border-[#FFE08C]/65 bg-[#FFC01E] text-slate-950",
        "leetcode-hard": "border-[#FF9DB2]/65 bg-[#FF375F] text-white",
    },
} as const satisfies Record<BadgeTone, Record<BadgeStyle, string>>;

const sizeClasses = {
    sm: "px-2.5 py-[0.3rem] text-[0.6875rem] leading-none",
    md: "px-3 py-[0.4rem] text-xs leading-none",
    lg: "px-3.5 py-[0.55rem] text-sm leading-none",
} as const;

const iconSizeClasses = {
    sm: "h-3.5 w-3.5 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:block",
    md: "h-3.5 w-3.5 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:block",
    lg: "h-3.5 w-3.5 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:block",
} as const;

const tagIconSizeClasses = {
    sm: "h-[0.6875rem] w-[0.6875rem] [&_svg]:h-[0.6875rem] [&_svg]:w-[0.6875rem] [&_svg]:block",
    md: "h-3 w-3 [&_svg]:h-3 [&_svg]:w-3 [&_svg]:block",
    lg: "h-[0.8125rem] w-[0.8125rem] [&_svg]:h-[0.8125rem] [&_svg]:w-[0.8125rem] [&_svg]:block",
} as const;

const tagPaddingClasses = {
    sm: "px-2 py-1.5",
    md: "px-2.5 py-1.5",
    lg: "px-3 py-2",
} as const;

function getBlogTagInlineStyle(
    isBlogTag: boolean,
    tagColor: string | undefined,
    tagBackgroundColor: string | undefined,
    style: ComponentProps<"span">["style"]
): ComponentProps<"span">["style"] {
    if (!isBlogTag) {
        return style;
    }

    if (tagColor === undefined || tagColor.length === 0) {
        return style;
    }

    return {
        borderColor: tagColor,
        color: tagColor,
        backgroundColor: tagBackgroundColor,
        ...style,
    };
}

export interface BadgeProps extends Omit<ComponentProps<"span">, "children"> {
    text: string;
    icon?: ReactNode;
    iconPosition?: "left" | "right";
    variant?: BadgeStyle;
    tone?: BadgeTone;
    size?: keyof typeof sizeClasses;
    isBlogTag?: boolean;
    tagColor?: string;
    tagBackgroundColor?: string;
}

/**
 * Badge component with hamadeh.io design system.
 */
export function Badge({
    text,
    icon,
    iconPosition = "left",
    variant = "brand",
    tone = "soft",
    size = "md",
    isBlogTag = false,
    tagColor,
    tagBackgroundColor,
    className,
    style,
    ...props
}: BadgeProps) {
    const hasCustomBlogTagColor = isBlogTag && Boolean(tagColor);
    const resolvedToneClasses = hasCustomBlogTagColor
        ? ""
        : colorClassesByTone[tone][variant];
    const isTagVariant = isBlogTag || variant.startsWith("tag-");
    const resolvedStyle = getBlogTagInlineStyle(
        isBlogTag,
        tagColor,
        tagBackgroundColor,
        style
    );
    const tagPrefix = isTagVariant ? (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex shrink-0 self-center items-center justify-center leading-none opacity-90",
                tagIconSizeClasses[size]
            )}
        >
            <FaTag />
        </span>
    ) : null;
    const iconElement = icon ? (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex shrink-0 items-center justify-center leading-none",
                iconSizeClasses[size]
            )}
        >
            {icon}
        </span>
    ) : null;

    return (
        <span
            className={cn(
                "inline-flex items-center rounded-md border font-baloo font-semibold uppercase tracking-[0.03em] whitespace-nowrap",
                isTagVariant ? "gap-[0.28rem]" : "gap-1",
                resolvedToneClasses,
                sizeClasses[size],
                isTagVariant && tagPaddingClasses[size],
                className
            )}
            style={resolvedStyle}
            {...props}
        >
            {tagPrefix}
            {iconElement && iconPosition === "left" ? iconElement : null}
            <span className="inline-flex items-center leading-none">
                {text}
            </span>
            {iconElement && iconPosition === "right" ? iconElement : null}
        </span>
    );
}
