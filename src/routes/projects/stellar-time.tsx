import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiClock,
    HiTerminal,
} from "react-icons/hi";
import { SiGithub, SiNpm } from "react-icons/si";
import { hasTemporalSupport } from "stellar-time/probe";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { FormatCalendarWorkbench } from "@/components/projects/stellar-time/FormatCalendarWorkbench";
import { IntervalBusinessWorkbench } from "@/components/projects/stellar-time/IntervalBusinessWorkbench";
import { RecurrenceCronWorkbench } from "@/components/projects/stellar-time/RecurrenceCronWorkbench";
import { StellarTimeSnippetsContext } from "@/components/projects/stellar-time/TimeWorkbenchFrame";
import { TimezoneDstWorkbench } from "@/components/projects/stellar-time/TimezoneDstWorkbench";
import { JsonLd } from "@/components/seo/JsonLd";
import {
    ActionChip,
    Badge,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui";
import {
    getTimeSubpathById,
    STELLAR_TIME_SUBPATHS,
    TIME_CATEGORIES,
    type TimeCategoryId,
    type TimeSubpathId,
} from "@/lib/stellar-time-catalog";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { loadStellarTimeSnippets } from "@/src/data/content";

const INSTALL_COMMANDS = {
    bun: "bun add stellar-time",
    npm: "npm install stellar-time",
} as const;

const HIGHLIGHT_STATS = [
    { label: "ESM Subpaths", value: "12" },
    { label: "Wrapper Classes", value: "0" },
    { label: "Runtime Deps", value: "0" },
    { label: "Unit Tests", value: "116" },
] as const;

const triggerClasses =
    "shrink-0 justify-center rounded-md border border-transparent px-3 py-1.5 text-sm data-[state=active]:border-violet/40 data-[state=active]:bg-violet/14 data-[state=active]:text-violet";

export const Route = createFileRoute("/projects/stellar-time")({
    loader: () => loadStellarTimeSnippets(),
    head: () =>
        buildPageHead({
            title: "stellar-time — Interactive Temporal Date & Time Showcase",
            description:
                "Explore all 12 zero-dependency, pure-ESM subpath exports in stellar-time built directly on TC39 Stage 4 Temporal live in the browser.",
            path: "/projects/stellar-time",
        }),
    component: StellarTimeProjectPage,
});

function StellarTimeProjectPage(): React.ReactElement {
    const snippets = Route.useLoaderData();
    const [pkgManager, setPkgManager] = useState<"bun" | "npm">("bun");
    const [copied, setCopied] = useState(false);
    const [activeCategory, setActiveCategory] =
        useState<TimeCategoryId>("format-calendar");
    const [selectedSubpath, setSelectedSubpath] =
        useState<TimeSubpathId>("format");
    const [temporalMode, setTemporalMode] = useState<
        "loading" | "native" | "polyfilled"
    >("loading");
    const playgroundRef = useRef<HTMLDivElement | null>(null);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );

    useEffect(() => {
        let cancelled = false;

        const initTemporal = async (): Promise<void> => {
            if (hasTemporalSupport()) {
                if (!cancelled) {
                    setTemporalMode("native");
                }
                return;
            }
            await import("temporal-polyfill/global");
            if (!cancelled) {
                setTemporalMode("polyfilled");
            }
        };

        void initTemporal();

        return () => {
            cancelled = true;
            if (copyTimerRef.current !== undefined) {
                clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

    const installCommand = INSTALL_COMMANDS[pkgManager];

    const handleCopyInstall = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(installCommand);
            setCopied(true);
            if (copyTimerRef.current !== undefined) {
                clearTimeout(copyTimerRef.current);
            }
            copyTimerRef.current = setTimeout(() => {
                setCopied(false);
                copyTimerRef.current = undefined;
            }, 2000);
        } catch {
            // Clipboard may be unavailable in restricted contexts.
        }
    };

    const handleJumpToSubpath = (id: TimeSubpathId): void => {
        const meta = getTimeSubpathById(id);
        setActiveCategory(meta.category);
        setSelectedSubpath(id);
        playgroundRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: "stellar-time",
        description:
            "Zero-dependency, pure-ESM, TypeScript-native date, time, and scheduling utilities built directly on TC39 Stage 4 Temporal.",
        url: absoluteUrl("/projects/stellar-time"),
        codeRepository: "https://github.com/masomh-personal/stellar-time",
        programmingLanguage: "TypeScript",
        license: "https://opensource.org/licenses/MIT",
        author: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: absoluteUrl("/"),
        },
    };

    return (
        <PageContainer>
            <JsonLd data={jsonLd} />

            <div className="mb-4">
                <BackButton href="/projects" label="Back to Projects" />
            </div>

            <PageHeader
                title="stellar-time"
                description="Zero-dependency, pure-ESM date, time, and scheduling utilities built directly on TC39 Stage 4 Temporal with zero wrapper classes. Test token formatting, strict parsing, DST wall-clock traps, free-busy intervals, business-day SLAs, RRULEs, and cron schedules live in your browser."
                showBackLink={false}
                showDivider
            />

            <PageSection>
                <div
                    data-accent="violet"
                    className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6 sm:p-6 sm:pl-7"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                text="v1.0.1"
                                variant="violet"
                                icon={<HiClock />}
                            />
                            <Badge text="Pure ESM" variant="secondary" />
                            <Badge text="Zero Deps" variant="primary" />
                            <Badge text="SLSA Provenance" variant="brand" />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <ActionChip
                                href="https://stellar-time.hamadeh.dev"
                                accent="violet"
                                external
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <HiBookOpen
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                    />
                                    <span>API Docs</span>
                                </span>
                            </ActionChip>
                            <ActionChip
                                href="https://github.com/masomh-personal/stellar-time"
                                accent="primary"
                                external
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <SiGithub
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                    />
                                    <span>GitHub</span>
                                </span>
                            </ActionChip>
                            <ActionChip
                                href="https://www.npmjs.com/package/stellar-time"
                                accent="secondary"
                                external
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <SiNpm
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                    />
                                    <span>npm</span>
                                </span>
                            </ActionChip>
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {HIGHLIGHT_STATS.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-lg border border-(--border) bg-surface-bar px-3.5 py-2.5"
                            >
                                <div className="font-mono text-xl font-bold text-heading tabular-nums">
                                    {stat.value}
                                </div>
                                <div className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-1.5">
                            {(["bun", "npm"] as const).map((pm) => (
                                <button
                                    key={pm}
                                    type="button"
                                    onClick={() => setPkgManager(pm)}
                                    className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                                        pkgManager === pm
                                            ? "border-violet/45 bg-violet/14 text-violet"
                                            : "border-(--border) bg-surface-bar text-content-muted hover:text-heading"
                                    }`}
                                >
                                    {pm}
                                </button>
                            ))}
                        </div>

                        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-(--border) bg-surface-bar px-3 py-2 font-mono text-xs text-heading sm:max-w-md">
                            <span className="inline-flex min-w-0 items-center gap-2">
                                <HiTerminal
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0 text-violet"
                                />
                                <code className="truncate">
                                    {installCommand}
                                </code>
                            </span>
                            <button
                                type="button"
                                onClick={handleCopyInstall}
                                aria-label={
                                    copied
                                        ? "Copied install command"
                                        : "Copy install command"
                                }
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-(--border) bg-surface px-2 py-1 text-[0.7rem] font-semibold text-content-muted transition-colors hover:border-violet/45 hover:text-violet focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-violet/60"
                            >
                                {copied ? (
                                    <>
                                        <HiCheck
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5 text-secondary"
                                        />
                                        <span className="text-secondary">
                                            Copied
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <HiClipboardCopy
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5"
                                        />
                                        <span>Copy</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </PageSection>

            <PageSection>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-bold text-heading">
                        All 12 Subpath Exports — Quick Jump
                    </h2>
                    <span className="font-mono text-xs text-content-muted">
                        Click any module to open its live workbench
                    </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {STELLAR_TIME_SUBPATHS.map((item) => {
                        const isSelected = selectedSubpath === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleJumpToSubpath(item.id)}
                                className={`cursor-pointer rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-violet/60 ${
                                    isSelected
                                        ? "border-violet/50 bg-violet/10"
                                        : "border-(--border) bg-surface-bar hover:border-(--border-strong)"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-heading text-sm font-bold text-heading">
                                        {item.name}
                                    </span>
                                    <span className="font-mono text-[0.65rem] text-violet">
                                        {item.subpath}
                                    </span>
                                </div>
                                <p className="text-content-muted mt-1 line-clamp-2 text-xs leading-relaxed">
                                    {item.summary}
                                </p>
                            </button>
                        );
                    })}
                </div>
            </PageSection>

            <PageSection>
                <div ref={playgroundRef} className="scroll-mt-24">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-bold text-heading">
                            Interactive Temporal Playground
                        </h2>
                        <span className="font-mono text-xs text-content-muted">
                            {temporalMode === "native"
                                ? "Running on native Stage 4 Temporal"
                                : temporalMode === "polyfilled"
                                  ? "Running via lazy-loaded temporal-polyfill"
                                  : "Checking Stage 4 Temporal support..."}
                        </span>
                    </div>

                    <div
                        data-accent="violet"
                        className="surface-card radius-card card-chrome accent-bar-static mt-4 p-5 pl-6 sm:p-6 sm:pl-7"
                    >
                        {temporalMode === "loading" ? (
                            <div className="py-10 text-center font-mono text-xs text-content-muted">
                                Initializing interactive Temporal workbenches...
                            </div>
                        ) : (
                            <StellarTimeSnippetsContext value={snippets}>
                                <Tabs
                                    value={activeCategory}
                                    onValueChange={(value) => {
                                        const cat = value as TimeCategoryId;
                                        setActiveCategory(cat);
                                        const firstInCat =
                                            STELLAR_TIME_SUBPATHS.find(
                                                (s) => s.category === cat
                                            );
                                        if (firstInCat) {
                                            setSelectedSubpath(firstInCat.id);
                                        }
                                    }}
                                >
                                    <TabsList className="w-full justify-start overflow-x-auto">
                                        {TIME_CATEGORIES.map((category) => (
                                            <TabsTrigger
                                                key={category.id}
                                                value={category.id}
                                                className={triggerClasses}
                                            >
                                                {category.shortLabel}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>

                                    <TabsContent
                                        value="format-calendar"
                                        className="mt-5"
                                    >
                                        <FormatCalendarWorkbench
                                            selected={selectedSubpath}
                                            onSelect={setSelectedSubpath}
                                        />
                                    </TabsContent>

                                    <TabsContent
                                        value="timezone-dst"
                                        className="mt-5"
                                    >
                                        <TimezoneDstWorkbench
                                            selected={selectedSubpath}
                                            onSelect={setSelectedSubpath}
                                            temporalMode={temporalMode}
                                        />
                                    </TabsContent>

                                    <TabsContent
                                        value="interval-business"
                                        className="mt-5"
                                    >
                                        <IntervalBusinessWorkbench
                                            selected={selectedSubpath}
                                            onSelect={setSelectedSubpath}
                                        />
                                    </TabsContent>

                                    <TabsContent
                                        value="recurrence-cron"
                                        className="mt-5"
                                    >
                                        <RecurrenceCronWorkbench
                                            selected={selectedSubpath}
                                            onSelect={setSelectedSubpath}
                                        />
                                    </TabsContent>
                                </Tabs>
                            </StellarTimeSnippetsContext>
                        )}
                    </div>
                </div>
            </PageSection>
        </PageContainer>
    );
}
