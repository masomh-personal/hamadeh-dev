import { useEffect, useRef, useState } from "react";
import { HiCheck, HiClipboardCopy, HiSparkles } from "react-icons/hi";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

interface ColorToken {
    name: string;
    hex: string;
    token: string;
    role: string;
    contrastBadge: string;
}

const SURFACE_TOKENS: readonly ColorToken[] = [
    {
        name: "Canvas",
        hex: "#1f2024",
        token: "--background",
        role: "Page background",
        contrastBadge: "Base",
    },
    {
        name: "Bar",
        hex: "#24252a",
        token: "--color-surface-bar",
        role: "Header, footer, inputs",
        contrastBadge: "Surface",
    },
    {
        name: "Surface",
        hex: "#282a30",
        token: "--color-surface",
        role: "Cards & panels",
        contrastBadge: "Surface",
    },
    {
        name: "Elevated",
        hex: "#30323a",
        token: "--color-surface-elevated",
        role: "Card hover state",
        contrastBadge: "Surface",
    },
    {
        name: "Stage",
        hex: "#18191d",
        token: "--color-surface-stage",
        role: "Recessed lab stage",
        contrastBadge: "Stage",
    },
    {
        name: "Code Bg",
        hex: "#15161a",
        token: "--color-code-bg",
        role: "Shiki code & stat tiles",
        contrastBadge: "Code",
    },
];

const TEXT_TOKENS: readonly ColorToken[] = [
    {
        name: "Heading",
        hex: "#f4f4f5",
        token: "--heading",
        role: "Titles & strong emphasis",
        contrastBadge: "AAA 14.8:1",
    },
    {
        name: "Foreground",
        hex: "#e4e4e7",
        token: "--foreground",
        role: "Body prose & card copy",
        contrastBadge: "AAA 12.8:1",
    },
    {
        name: "Muted",
        hex: "#a6a8b3",
        token: "--muted-foreground",
        role: "Metadata & subtle labels",
        contrastBadge: "AA 6.8:1",
    },
];

const ACCENT_TOKENS: readonly ColorToken[] = [
    {
        name: "Primary",
        hex: "#8ecae6",
        token: "--color-primary",
        role: "Links, active nav, blog",
        contrastBadge: "AA 9.1:1",
    },
    {
        name: "Primary Solid",
        hex: "#2e6a8e",
        token: "--color-primary-solid",
        role: "Primary CTA fill (white text)",
        contrastBadge: "AA 5.89:1",
    },
    {
        name: "Secondary",
        hex: "#95d5b2",
        token: "--color-secondary",
        role: "Coding practice, success",
        contrastBadge: "AA 9.8:1",
    },
    {
        name: "Secondary Solid",
        hex: "#286e52",
        token: "--color-secondary-solid",
        role: "Secondary CTA fill (white text)",
        contrastBadge: "AA 6.10:1",
    },
    {
        name: "Violet",
        hex: "#c4b5fd",
        token: "--color-violet",
        role: "Architecture, systems, depth",
        contrastBadge: "AA 8.6:1",
    },
    {
        name: "Violet Solid",
        hex: "#6d48b6",
        token: "--color-violet-solid",
        role: "Violet CTA fill (white text)",
        contrastBadge: "AA 6.32:1",
    },
    {
        name: "Tertiary",
        hex: "#ecc98e",
        token: "--color-tertiary",
        role: "Inline code, amber accent",
        contrastBadge: "AA 10.6:1",
    },
    {
        name: "Tertiary Solid",
        hex: "#9a5b13",
        token: "--color-tertiary-solid",
        role: "Tertiary CTA fill (white text)",
        contrastBadge: "AA 5.41:1",
    },
    {
        name: "Danger",
        hex: "#f29ca3",
        token: "--color-danger",
        role: "Errors, hard badge",
        contrastBadge: "AA 8.0:1",
    },
    {
        name: "Danger Solid",
        hex: "#9e3540",
        token: "--color-danger-solid",
        role: "Danger CTA fill (white text)",
        contrastBadge: "AA 6.91:1",
    },
];

const TYPE_SPECIMENS = [
    {
        role: "Headings & Card Titles",
        fontName: "DM Sans Variable + Baloo 2 Digits",
        token: "--font-heading",
        className: "font-heading text-2xl font-bold text-heading",
        sample: "Thoughtful software, built in 2026.",
    },
    {
        role: "Body & Prose",
        fontName: "Baloo 2 (weight 500, size-adjust: 105%)",
        token: "--font-body",
        className: "font-body text-base font-medium text-content",
        sample: "Clear system design, honest technical tradeoffs, and code that holds up.",
    },
    {
        role: "Brand Wordmark & CTAs",
        fontName: "Baloo 2 (weight 600)",
        token: "--font-baloo",
        className:
            "font-baloo text-lg font-semibold uppercase tracking-[0.055em] text-primary",
        sample: "hamadeh.dev · architecture · typescript",
    },
    {
        role: "Code, Eyebrows & Chips",
        fontName: "Hasklig",
        token: "--font-mono",
        className: "font-mono text-sm font-medium text-tertiary",
        sample: "O(1) get(key) · O(n) space · --ease-out-expo",
    },
] as const;

const MOTION_TOKENS = [
    {
        name: "Fast Interaction",
        token: "--duration-fast",
        value: "150ms",
        detail: "Nav pills, filter links, arrow glides",
    },
    {
        name: "Base Elevation",
        token: "--duration-base",
        value: "220ms",
        detail: "Card lift, button glow, spotlight fade",
    },
    {
        name: "Expo Curve",
        token: "--ease-out-expo",
        value: "cubic-bezier(0.22, 1, 0.36, 1)",
        detail: "GPU-only transform & opacity reveals",
    },
] as const;

function SwatchGrid({
    items,
    copiedToken,
    onCopy,
}: {
    items: readonly ColorToken[];
    copiedToken: string | null;
    onCopy: (token: string) => void;
}): React.ReactElement {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => {
                const isCopied = copiedToken === item.token;
                return (
                    <button
                        key={item.token}
                        type="button"
                        onClick={() => onCopy(item.token)}
                        className="surface-card group flex cursor-pointer flex-col overflow-hidden rounded-lg text-left transition-[border-color,transform,box-shadow] duration-150 hover:-translate-y-px hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-stage motion-reduce:transform-none"
                    >
                        <span className="sr-only">Copy CSS token </span>
                        <div
                            aria-hidden="true"
                            className="h-12 w-full border-b border-(--border)"
                            style={{ backgroundColor: item.hex }}
                        />
                        <div className="flex flex-1 flex-col justify-between p-3">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-heading text-sm font-bold text-heading">
                                        {item.name}
                                    </span>
                                    <span className="rounded border border-(--border) bg-surface-bar px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-content-muted">
                                        {item.contrastBadge}
                                    </span>
                                </div>
                                <p className="text-content-muted mt-1 text-xs">
                                    {item.role}
                                </p>
                            </div>
                            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-(--border-subtle) pt-2 font-mono text-[0.7rem]">
                                <span
                                    className={cn(
                                        "truncate transition-colors",
                                        isCopied
                                            ? "font-semibold text-secondary"
                                            : "text-primary"
                                    )}
                                >
                                    {isCopied ? "Copied token!" : item.token}
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1 text-content-muted">
                                    {item.hex}
                                    {isCopied ? (
                                        <HiCheck
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5 text-secondary"
                                        />
                                    ) : (
                                        <HiClipboardCopy
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5 opacity-60 transition-opacity group-hover:opacity-100"
                                        />
                                    )}
                                </span>
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}

export function FoundationsShowcase(): React.ReactElement {
    const [copiedToken, setCopiedToken] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState("");
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    function handleCopyToken(token: string): void {
        void navigator.clipboard?.writeText(`var(${token})`).catch(() => {});
        setCopiedToken(token);
        setStatusMessage(`Copied var(${token}) to clipboard`);
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => {
            setCopiedToken(null);
        }, 1800);
    }

    return (
        <section>
            <ShowcaseHeader
                title="Foundations"
                badge="Soft Graphite"
                description="Core surface elevation, WCAG-verified color tokens, typography hierarchy, and GPU-only motion primitives. Click any swatch to copy its CSS variable."
            />

            <output aria-live="polite" className="sr-only">
                {statusMessage}
            </output>

            <div className="space-y-6">
                <ShowcaseStage
                    title="Accents & Semantic CTAs"
                    trailing={
                        <span className="text-content-muted font-mono text-[0.7rem]">
                            Click swatch to copy
                        </span>
                    }
                >
                    <SwatchGrid
                        items={ACCENT_TOKENS}
                        copiedToken={copiedToken}
                        onCopy={handleCopyToken}
                    />
                </ShowcaseStage>

                <ShowcaseStage title="Surfaces & Elevation">
                    <div className="space-y-4">
                        <SwatchGrid
                            items={SURFACE_TOKENS}
                            copiedToken={copiedToken}
                            onCopy={handleCopyToken}
                        />
                        <div className="pt-2">
                            <p className="text-content-muted mb-2.5 font-mono text-xs uppercase tracking-wider">
                                Text Hierarchy
                            </p>
                            <SwatchGrid
                                items={TEXT_TOKENS}
                                copiedToken={copiedToken}
                                onCopy={handleCopyToken}
                            />
                        </div>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Typography Scale">
                    <div className="grid gap-3">
                        {TYPE_SPECIMENS.map((spec) => (
                            <div
                                key={spec.token}
                                className="surface-card flex flex-col gap-1.5 rounded-lg p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className={spec.className}>
                                        {spec.sample}
                                    </p>
                                </div>
                                <div className="shrink-0 text-left sm:text-right">
                                    <p className="font-mono text-xs font-semibold text-heading">
                                        {spec.fontName}
                                    </p>
                                    <p className="text-content-muted font-mono text-[0.7rem]">
                                        {spec.role} · {spec.token}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="4-Accent Bars & Motion Tokens">
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card
                                title="Sky"
                                subtitle="Primary actions & blog"
                                accent="primary"
                                icon={
                                    <HiSparkles className="h-4 w-4 text-primary" />
                                }
                            >
                                <p className="text-sm">
                                    Always-visible 3px left bar on static cards.
                                </p>
                            </Card>
                            <Card
                                title="Emerald"
                                subtitle="Practice & live status"
                                accent="secondary"
                                icon={
                                    <HiSparkles className="h-4 w-4 text-secondary" />
                                }
                            >
                                <p className="text-sm">
                                    Secondary actions, metrics, and resources.
                                </p>
                            </Card>
                            <Card
                                title="Violet"
                                subtitle="Systems & depth"
                                accent="violet"
                                icon={
                                    <HiSparkles className="h-4 w-4 text-violet" />
                                }
                            >
                                <p className="text-sm">
                                    Architecture notes and technical deep dives.
                                </p>
                            </Card>
                            <Card
                                title="Amber"
                                subtitle="Inline code & callouts"
                                accent="tertiary"
                                icon={
                                    <HiSparkles className="h-4 w-4 text-tertiary" />
                                }
                            >
                                <p className="text-sm">
                                    Tertiary actions, highlights, and metadata.
                                </p>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {MOTION_TOKENS.map((motion) => (
                                <div
                                    key={motion.token}
                                    className="rounded-lg border border-(--border) bg-surface-elevated p-3.5 shadow-[inset_0_1px_0_var(--specular-top)]"
                                >
                                    <p className="font-mono text-xs font-semibold text-primary">
                                        {motion.token}
                                    </p>
                                    <p className="mt-1 font-mono text-sm font-bold text-heading">
                                        {motion.value}
                                    </p>
                                    <p className="text-content-muted mt-1 text-xs">
                                        {motion.detail}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
