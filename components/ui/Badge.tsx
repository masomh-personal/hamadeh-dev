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
type BaseTone = "primary" | "secondary" | "tertiary" | "brand" | "error";

const baseToneByVariant = {
    primary: "primary",
    secondary: "secondary",
    tertiary: "tertiary",
    brand: "brand",
    error: "error",
    "tag-primary": "primary",
    "tag-secondary": "secondary",
    "tag-tertiary": "tertiary",
    "tag-brand": "brand",
    "tag-error": "error",
    "leetcode-easy": "secondary",
    "leetcode-medium": "tertiary",
    "leetcode-hard": "error",
} as const satisfies Record<BadgeStyle, BaseTone>;

const colorClassesByTone = {
    soft: {
        primary: "border-[#8ecae6]/40 text-[#8ecae6] bg-[#8ecae6]/14",
        secondary: "border-[#95d5b2]/40 text-[#95d5b2] bg-[#95d5b2]/14",
        tertiary: "border-[#f2c57c]/40 text-[#f2c57c] bg-[#f2c57c]/14",
        brand: "border-white/18 text-[#e4e4e7] bg-white/8",
        error: "border-[#f29ca3]/40 text-[#f29ca3] bg-[#f29ca3]/14",
    },
    outline: {
        primary: "border-[#8ecae6]/60 text-[#8ecae6] bg-transparent",
        secondary: "border-[#95d5b2]/60 text-[#95d5b2] bg-transparent",
        tertiary: "border-[#f2c57c]/60 text-[#f2c57c] bg-transparent",
        brand: "border-white/25 text-[#e4e4e7] bg-transparent",
        error: "border-[#f29ca3]/60 text-[#f29ca3] bg-transparent",
    },
    solid: {
        primary: "border-[#3f7fa6] bg-[#2e6a8e] text-white",
        secondary: "border-[#378566] bg-[#286e52] text-white",
        tertiary: "border-[#b46e1e] bg-[#9a5b13] text-white",
        brand: "border-white/20 bg-[#484a54] text-white",
        error: "border-[#b64753] bg-[#9e3540] text-white",
    },
} as const satisfies Record<BadgeTone, Record<BaseTone, string>>;

const sizeClasses = {
    sm: "px-2.5 py-[0.3rem] text-[0.6875rem] leading-none",
    md: "px-3 py-[0.4rem] text-xs leading-none",
    lg: "px-3.5 py-[0.55rem] text-sm leading-none",
} as const;

const iconSizeClass = "h-3.5 w-3.5 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:block";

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

const DIFFICULTY_LEVELS = {
    "leetcode-easy": {
        activeBars: 1,
        barColor: "bg-secondary",
        capsuleClasses: "border-secondary/35 bg-code-bg/90 text-secondary",
    },
    "leetcode-medium": {
        activeBars: 2,
        barColor: "bg-tertiary",
        capsuleClasses: "border-tertiary/35 bg-code-bg/90 text-tertiary",
    },
    "leetcode-hard": {
        activeBars: 3,
        barColor: "bg-danger",
        capsuleClasses: "border-danger/35 bg-code-bg/90 text-danger",
    },
} as const;

const DIFFICULTY_BAR_HEIGHTS = ["h-[4px]", "h-[7.5px]", "h-[11px]"] as const;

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
 * Badge component with hamadeh.dev design system.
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
    const difficultyMeta =
        tone === "soft" && Object.hasOwn(DIFFICULTY_LEVELS, variant)
            ? DIFFICULTY_LEVELS[variant as keyof typeof DIFFICULTY_LEVELS]
            : null;
    const hasCustomBlogTagColor = isBlogTag && Boolean(tagColor);
    const resolvedToneClasses = hasCustomBlogTagColor
        ? ""
        : difficultyMeta
          ? difficultyMeta.capsuleClasses
          : colorClassesByTone[tone][baseToneByVariant[variant]];
    const isTagVariant = isBlogTag || variant.startsWith("tag-");
    const resolvedStyle = getBlogTagInlineStyle(
        isBlogTag,
        tagColor,
        tagBackgroundColor,
        style
    );
    const difficultyMeter = difficultyMeta ? (
        <span
            aria-hidden="true"
            className="inline-flex h-[11px] shrink-0 items-end gap-[2.5px]"
        >
            {DIFFICULTY_BAR_HEIGHTS.map((heightClass, index) => (
                <span
                    key={heightClass}
                    className={cn(
                        "w-[3.5px] rounded-[2px]",
                        heightClass,
                        index < difficultyMeta.activeBars
                            ? difficultyMeta.barColor
                            : "bg-white/16"
                    )}
                />
            ))}
        </span>
    ) : null;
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
                iconSizeClass
            )}
        >
            {icon}
        </span>
    ) : null;

    return (
        <span
            className={cn(
                "inline-flex items-center border uppercase whitespace-nowrap",
                difficultyMeta
                    ? "gap-[0.4375rem] rounded-full font-mono font-bold tracking-[0.05em]"
                    : cn(
                          "rounded-md font-baloo font-semibold tracking-[0.03em]",
                          isTagVariant ? "gap-[0.28rem]" : "gap-1"
                      ),
                resolvedToneClasses,
                sizeClasses[size],
                isTagVariant && tagPaddingClasses[size],
                className
            )}
            style={resolvedStyle}
            {...props}
        >
            {difficultyMeter}
            {tagPrefix}
            {iconElement && iconPosition === "left" ? iconElement : null}
            <span className="inline-flex items-center leading-none">
                {text}
            </span>
            {iconElement && iconPosition === "right" ? iconElement : null}
        </span>
    );
}
