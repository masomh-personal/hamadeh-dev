import { Link as RouterLink } from "@tanstack/react-router";
import { useState } from "react";
import { HiArrowRight, HiCode, HiCog, HiHome, HiRefresh } from "react-icons/hi";
import { ActionChip, Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

type PlaygroundVariant =
    | "primary"
    | "secondary"
    | "violet"
    | "tertiary"
    | "outline"
    | "danger"
    | "danger-soft";
type PlaygroundSize = "xs" | "sm" | "md" | "lg";
type PlaygroundIconMode = "none" | "left" | "right";

const VARIANTS: readonly PlaygroundVariant[] = [
    "primary",
    "secondary",
    "violet",
    "tertiary",
    "outline",
    "danger",
    "danger-soft",
];
const SIZES: readonly PlaygroundSize[] = ["xs", "sm", "md", "lg"];

const pillBase =
    "cursor-pointer rounded border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60";
const pillActive = "border-primary/50 bg-primary/15 text-primary font-semibold";
const pillIdle =
    "border-(--border) bg-surface text-content-muted hover:border-(--border-strong) hover:text-heading";

export function ButtonShowcase() {
    const [isSubmittingDemo, setIsSubmittingDemo] = useState(false);
    const [variant, setVariant] = useState<PlaygroundVariant>("primary");
    const [size, setSize] = useState<PlaygroundSize>("md");
    const [iconMode, setIconMode] = useState<PlaygroundIconMode>("left");
    const [isLoading, setIsLoading] = useState(false);
    const [isDisabled, setIsDisabled] = useState(false);

    const handleSubmitDemo = (): void => {
        if (isSubmittingDemo) return;
        setIsSubmittingDemo(true);
    };

    return (
        <section>
            <ShowcaseHeader
                title="Button"
                badge="7 Variants"
                description="Single-font uppercase Baloo 2 buttons with subtle top specular highlights, -1px hover lift, and accent hover glows across all four semantic accents."
            />

            <div className="space-y-6">
                <ShowcaseStage
                    title="Interactive Playground"
                    trailing={
                        <span className="text-content-muted font-mono text-[0.7rem]">
                            {variant} · {size}
                        </span>
                    }
                >
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-content-muted mr-1 font-mono text-[0.7rem] uppercase">
                                    Variant:
                                </span>
                                {VARIANTS.map((v) => (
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
                                    Size:
                                </span>
                                {SIZES.map((s) => (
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
                                <span className="text-content-muted ml-2 mr-1 font-mono text-[0.7rem] uppercase">
                                    Icon:
                                </span>
                                {(["none", "left", "right"] as const).map(
                                    (mode) => (
                                        <button
                                            key={mode}
                                            type="button"
                                            aria-pressed={iconMode === mode}
                                            onClick={() => setIconMode(mode)}
                                            className={cn(
                                                pillBase,
                                                iconMode === mode
                                                    ? pillActive
                                                    : pillIdle
                                            )}
                                        >
                                            {mode}
                                        </button>
                                    )
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-content-muted mr-1 font-mono text-[0.7rem] uppercase">
                                    State:
                                </span>
                                <button
                                    type="button"
                                    aria-pressed={isLoading}
                                    onClick={() => setIsLoading((v) => !v)}
                                    className={cn(
                                        pillBase,
                                        isLoading ? pillActive : pillIdle
                                    )}
                                >
                                    isLoading
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={isDisabled}
                                    onClick={() => setIsDisabled((v) => !v)}
                                    className={cn(
                                        pillBase,
                                        isDisabled ? pillActive : pillIdle
                                    )}
                                >
                                    disabled
                                </button>
                            </div>
                        </div>

                        <div className="surface-card flex min-w-52 items-center justify-center rounded-lg p-5">
                            <Button
                                variant={variant}
                                size={size}
                                icon={
                                    iconMode ===
                                    "none" ? undefined : iconMode === "left" ? (
                                        <HiCode />
                                    ) : (
                                        <HiArrowRight />
                                    )
                                }
                                iconPosition={
                                    iconMode === "right" ? "right" : "left"
                                }
                                isLoading={isLoading}
                                disabled={isDisabled}
                            >
                                Preview Action
                            </Button>
                        </div>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Variants">
                    <div className="flex flex-wrap gap-3">
                        <Button>Primary</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="violet">Violet</Button>
                        <Button variant="tertiary">Tertiary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="danger">Danger</Button>
                        <Button variant="danger-soft">Danger Soft</Button>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage
                    title="Action Chips"
                    trailing={
                        <span className="text-content-muted font-mono text-[0.7rem]">
                            4 accents · 2px hover slide
                        </span>
                    }
                >
                    <div className="flex flex-wrap gap-3">
                        <ActionChip href="/blog" accent="primary">
                            Read Posts
                        </ActionChip>
                        <ActionChip href="/practice" accent="secondary">
                            Explore Practice
                        </ActionChip>
                        <ActionChip href="/about" accent="violet">
                            About &amp; Systems
                        </ActionChip>
                        <ActionChip href="/components" accent="tertiary">
                            Open Showcase
                        </ActionChip>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Sizes">
                    <div className="flex flex-wrap items-center gap-3">
                        <Button size="xs">Extra Small</Button>
                        <Button size="sm">Small</Button>
                        <Button size="md">Medium</Button>
                        <Button size="lg">Large</Button>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="With Icons & Size Contrast">
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-3">
                            <Button icon={<HiHome />}>Go Home</Button>
                            <Button
                                variant="secondary"
                                icon={<HiArrowRight />}
                                iconPosition="right"
                            >
                                Next
                            </Button>
                        </div>
                        <div className="hairline-divider" />
                        <div className="flex flex-wrap items-center gap-3">
                            <Button size="xs" variant="tertiary">
                                XS Label
                            </Button>
                            <Button
                                size="xs"
                                variant="tertiary"
                                icon={<HiHome />}
                            >
                                XS Icon
                            </Button>
                            <Button size="sm" variant="secondary">
                                SM Label
                            </Button>
                            <Button
                                size="sm"
                                variant="secondary"
                                icon={<HiHome />}
                            >
                                SM Icon
                            </Button>
                            <Button size="md" variant="primary">
                                MD Label
                            </Button>
                            <Button
                                size="md"
                                variant="primary"
                                icon={<HiHome />}
                            >
                                MD Icon
                            </Button>
                        </div>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Navigation & Radix Slot Composition">
                    <div className="flex flex-wrap items-center gap-3">
                        <Button href="/" icon={<HiHome />}>
                            Link to Home
                        </Button>
                        <Button asChild variant="secondary">
                            <RouterLink to="/about">
                                <span className="relative top-px">
                                    Open About
                                </span>
                                <HiArrowRight />
                            </RouterLink>
                        </Button>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Edge States">
                    <div className="flex flex-wrap items-center gap-3">
                        <Button disabled>Disabled Action</Button>
                        <Button variant="secondary" disabled>
                            Disabled Secondary
                        </Button>
                        <Button variant="tertiary" className="max-w-[250px]">
                            Continue with very long confirmation label
                        </Button>
                        <Button
                            variant="outline"
                            enforceMinWidth={false}
                            icon={<HiHome />}
                            aria-label="Home"
                            title="Home"
                        />
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Loading States & Live Submit Demo">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                variant="primary"
                                isLoading
                                loadingText="Refreshing..."
                                loadingIcon={
                                    <HiRefresh className="h-4 w-4 animate-[spin_1.6s_linear_infinite] motion-reduce:animate-none" />
                                }
                            />
                            <Button
                                variant="secondary"
                                isLoading
                                loadingText="Building..."
                                loadingIcon={
                                    <HiCog className="h-4 w-4 animate-[spin_1.6s_linear_infinite] motion-reduce:animate-none" />
                                }
                            />
                            <Button
                                variant="tertiary"
                                isLoading
                                loadingText="Processing..."
                                loadingIcon={
                                    <HiCode className="h-4 w-4 animate-[spin_1.6s_linear_infinite] motion-reduce:animate-none" />
                                }
                            />
                        </div>
                        <div className="hairline-divider" />
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                variant="primary"
                                isLoading={isSubmittingDemo}
                                loadingText="Submitting..."
                                onClick={handleSubmitDemo}
                            >
                                Submit Form
                            </Button>
                            <Button
                                variant="outline"
                                disabled={!isSubmittingDemo}
                                icon={<HiRefresh />}
                                onClick={() => setIsSubmittingDemo(false)}
                            >
                                Reset
                            </Button>
                        </div>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
