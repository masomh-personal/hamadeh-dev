import { useState } from "react";
import { HiArrowRight, HiCheckCircle, HiHome } from "react-icons/hi";
import { getBlogTagPresentation } from "@/components/blog/blog-tags";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

type BadgePlayVariant =
    | "primary"
    | "secondary"
    | "tertiary"
    | "brand"
    | "error";
type BadgePlayTone = "soft" | "outline" | "solid";
type BadgePlaySize = "sm" | "md" | "lg";

const PLAY_VARIANTS: readonly BadgePlayVariant[] = [
    "primary",
    "secondary",
    "tertiary",
    "brand",
    "error",
];
const PLAY_TONES: readonly BadgePlayTone[] = ["soft", "outline", "solid"];
const PLAY_SIZES: readonly BadgePlaySize[] = ["sm", "md", "lg"];

const pillBase =
    "cursor-pointer rounded border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60";
const pillActive = "border-primary/50 bg-primary/15 text-primary font-semibold";
const pillIdle =
    "border-(--border) bg-surface text-content-muted hover:border-(--border-strong) hover:text-heading";

export function BadgeShowcase() {
    const [variant, setVariant] = useState<BadgePlayVariant>("primary");
    const [tone, setTone] = useState<BadgePlayTone>("soft");
    const [size, setSize] = useState<BadgePlaySize>("md");
    const [showIcon, setShowIcon] = useState(true);

    const blogTagExamples = [
        "engineering",
        "nextjs",
        "markdown",
        "methodology",
        "async",
    ] as const;

    return (
        <section>
            <ShowcaseHeader
                title="Badge"
                badge="3 Tones"
                description="Label density, color clarity, and context usage across semantic states, difficulty pills, and mapped blog tags."
            />

            <div className="space-y-6">
                <ShowcaseStage
                    title="Interactive Playground"
                    trailing={
                        <span className="text-content-muted font-mono text-[0.7rem]">
                            {variant} · {tone} · {size}
                        </span>
                    }
                >
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-content-muted mr-1 font-mono text-[0.7rem] uppercase">
                                    Variant:
                                </span>
                                {PLAY_VARIANTS.map((v) => (
                                    <button
                                        key={v}
                                        type="button"
                                        aria-pressed={variant === v}
                                        onClick={() => setVariant(v)}
                                        className={cn(
                                            pillBase,
                                            variant === v
                                                ? pillActive
                                                : pillIdle
                                        )}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-content-muted mr-1 font-mono text-[0.7rem] uppercase">
                                    Tone:
                                </span>
                                {PLAY_TONES.map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        aria-pressed={tone === t}
                                        onClick={() => setTone(t)}
                                        className={cn(
                                            pillBase,
                                            tone === t ? pillActive : pillIdle
                                        )}
                                    >
                                        {t}
                                    </button>
                                ))}
                                <span className="text-content-muted ml-2 mr-1 font-mono text-[0.7rem] uppercase">
                                    Size:
                                </span>
                                {PLAY_SIZES.map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        aria-pressed={size === s}
                                        onClick={() => setSize(s)}
                                        className={cn(
                                            pillBase,
                                            size === s ? pillActive : pillIdle
                                        )}
                                    >
                                        {s}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    aria-pressed={showIcon}
                                    onClick={() => setShowIcon((v) => !v)}
                                    className={cn(
                                        pillBase,
                                        "ml-2",
                                        showIcon ? pillActive : pillIdle
                                    )}
                                >
                                    with icon
                                </button>
                            </div>
                        </div>

                        <div className="surface-card flex min-w-44 items-center justify-center rounded-lg p-5">
                            <Badge
                                variant={variant}
                                tone={tone}
                                size={size}
                                icon={showIcon ? <HiCheckCircle /> : undefined}
                                text="Preview Badge"
                            />
                        </div>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Variants, Tones & Sizes">
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-3">
                            <Badge variant="primary" text="Primary" />
                            <Badge variant="secondary" text="Secondary" />
                            <Badge variant="tertiary" text="Tertiary" />
                            <Badge variant="brand" text="Brand" />
                            <Badge variant="error" text="Error" />
                        </div>
                        <div className="hairline-divider" />
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge variant="primary" tone="soft" text="Soft" />
                            <Badge
                                variant="primary"
                                tone="outline"
                                text="Outline"
                            />
                            <Badge
                                variant="primary"
                                tone="solid"
                                text="Solid"
                            />
                            <span
                                aria-hidden="true"
                                className="mx-1 h-4 w-px bg-(--border)"
                            />
                            <Badge size="sm" text="Small" />
                            <Badge size="md" text="Medium" />
                            <Badge size="lg" text="Large" />
                        </div>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Icons & Context Usage">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge
                                variant="secondary"
                                icon={<HiCheckCircle />}
                                text="Verified"
                            />
                            <Badge
                                variant="primary"
                                icon={<HiArrowRight />}
                                iconPosition="right"
                                text="Continue"
                            />
                            <Badge
                                variant="brand"
                                icon={<HiHome />}
                                text="Home"
                            />
                        </div>
                        <div className="hairline-divider" />
                        <p className="text-content flex flex-wrap items-center gap-2">
                            <Badge
                                size="sm"
                                variant="leetcode-easy"
                                text="Easy"
                            />
                            <Badge
                                size="sm"
                                variant="leetcode-medium"
                                text="Medium"
                            />
                            <Badge
                                size="sm"
                                variant="leetcode-hard"
                                text="Hard"
                            />
                        </p>
                        <p className="text-content flex flex-wrap items-center gap-2">
                            {blogTagExamples.map((tag) => {
                                const { text, color, bgColor } =
                                    getBlogTagPresentation(tag);

                                return (
                                    <Badge
                                        key={tag}
                                        size="sm"
                                        text={text}
                                        isBlogTag
                                        tagColor={color}
                                        tagBackgroundColor={bgColor}
                                    />
                                );
                            })}
                        </p>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Font Comparison & Edge Wrapping">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge
                                variant="primary"
                                className="font-baloo"
                                text="Baloo"
                            />
                            <Badge
                                variant="secondary"
                                className="font-heading"
                                text="Heading"
                            />
                            <Badge
                                variant="brand"
                                className="font-sans"
                                text="Sans"
                            />
                            <Badge
                                variant="error"
                                className="font-mono"
                                text="Mono"
                            />
                        </div>
                        <div className="hairline-divider" />
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge
                                variant="secondary"
                                text="Open to opportunities"
                            />
                            <Badge
                                variant="primary"
                                text="Portfolio in active development"
                            />
                            <Badge
                                className="max-w-[220px] truncate"
                                text="This label intentionally truncates in narrow layouts"
                            />
                        </div>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
