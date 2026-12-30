import type { ComponentProps, ReactNode } from "react";
import { FaTag } from "react-icons/fa6";
import { cn } from "@/lib/utils";

type BadgeStyle =
    | "primary"
    | "secondary"
    | "violet"
    | "tertiary"
    | "brand"
    | "error"
    | "tag-primary"
    | "tag-secondary"
    | "tag-violet"
    | "tag-tertiary"
    | "tag-brand"
    | "tag-error"
    | "leetcode-easy"
    | "leetcode-medium"
    | "leetcode-hard";
type BadgeTone = "soft" | "outline" | "solid";
type BaseTone =
    | "primary"
    | "secondary"
    | "violet"
    | "tertiary"
    | "brand"
    | "error";

const baseToneByVariant = {
    primary: "primary",
    secondary: "secondary",
    violet: "violet",
    tertiary: "tertiary",
    brand: "brand",
    error: "error",
    "tag-primary": "primary",
    "tag-secondary": "secondary",
    "tag-violet": "violet",
    "tag-tertiary": "tertiary",
    "tag-brand": "brand",
    "tag-error": "error",
    "leetcode-easy": "secondary",
    "leetcode-medium": "tertiary",
    "leetcode-hard": "error",
} as const satisfies Record<BadgeStyle, BaseTone>;

const colorClassesByTone = {
    soft: {
        primary: "border-primary/40 text-primary bg-primary/14",
        secondary: "border-secondary/40 text-secondary bg-secondary/14",
        violet: "border-violet/40 text-violet bg-violet/14",
        tertiary: "border-tertiary/40 text-tertiary bg-tertiary/14",
        brand: "border-(--border-strong) text-content bg-(--surface-overlay)",
        error: "border-danger/40 text-danger bg-danger/14",
    },
    outline: {
        primary: "border-primary/60 text-primary bg-transparent",
        secondary: "border-secondary/60 text-secondary bg-transparent",
        violet: "border-violet/60 text-violet bg-transparent",
        tertiary: "border-tertiary/60 text-tertiary bg-transparent",
        brand: "border-(--border-strong) text-content bg-transparent",
        error: "border-danger/60 text-danger bg-transparent",
    },
    solid: {
        primary: "border-primary-solid bg-primary-solid text-white",
        secondary: "border-secondary-solid bg-secondary-solid text-white",
        violet: "border-violet-solid bg-violet-solid text-white",
        tertiary: "border-tertiary-solid bg-tertiary-solid text-white",
        brand: "border-(--border-strong) bg-[#484a54] text-white",
        error: "border-danger-solid bg-danger-solid text-white",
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
        capsuleClasses: "border-secondary/40 bg-secondary/12 text-secondary",
    },
    "leetcode-medium": {
        activeBars: 2,
        barColor: "bg-tertiary",
        capsuleClasses: "border-tertiary/40 bg-tertiary/12 text-tertiary",
    },
    "leetcode-hard": {
        activeBars: 3,
        barColor: "bg-danger",
        capsuleClasses: "border-danger/40 bg-danger/12 text-danger",
    },
} as const;

const DIFFICULTY_BAR_HEIGHTS = ["h-[4px]", "h-[7.5px]", "h-[11px]"] as const;

type CustomTagStyle =
    | (NonNullable<ComponentProps<"span">["style"]> & {
          "--tag-color-dark"?: string;
          "--tag-bg-dark"?: string;
          "--tag-color-light"?: string;
          "--tag-bg-light"?: string;
      })
    | undefined;

function getBlogTagInlineStyle(
    isBlogTag: boolean,
    tagColor: string | undefined,
    tagBackgroundColor: string | undefined,
    tagLightColor: string | undefined,
    tagLightBackgroundColor: string | undefined,
    style: ComponentProps<"span">["style"]
): CustomTagStyle {
    if (!isBlogTag) {
        return style;
    }

    if (tagColor === undefined || tagColor.length === 0) {
        return style;
    }

    return {
        "--tag-color-dark": tagColor,
        "--tag-bg-dark": tagBackgroundColor,
        ...(tagLightColor !== undefined && {
            "--tag-color-light": tagLightColor,
        }),
        ...(tagLightBackgroundColor !== undefined && {
            "--tag-bg-light": tagLightBackgroundColor,
        }),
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
    tagLightColor?: string;
    tagLightBackgroundColor?: string;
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
    tagLightColor,
    tagLightBackgroundColor,
    className,
    style,
    ...props
}: BadgeProps) {
    const difficultyMeta =
        tone === "soft" && Object.hasOwn(DIFFICULTY_LEVELS, variant)
            ? DIFFICULTY_LEVELS[variant as keyof typeof DIFFICULTY_LEVELS]
            : null;
    const hasCustomBlogTagColor = isBlogTag && Boolean(tagColor);
    const resolveToneClasses = (): string => {
        if (hasCustomBlogTagColor) {
            return "badge-custom-tag";
        }
        if (isBlogTag) {
            return "border-(--border) bg-(--surface-overlay) text-content-muted";
        }
        if (difficultyMeta) {
            return difficultyMeta.capsuleClasses;
        }
        return colorClassesByTone[tone][baseToneByVariant[variant]];
    };
    const resolvedToneClasses = resolveToneClasses();
    const isTagVariant = isBlogTag || variant.startsWith("tag-");
    const resolvedStyle = getBlogTagInlineStyle(
        isBlogTag,
        tagColor,
        tagBackgroundColor,
        tagLightColor,
        tagLightBackgroundColor,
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
                            : "bg-(--border-strong)"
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
