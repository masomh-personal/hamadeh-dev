import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { hasTemporalSupport } from "stellar-time/probe";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import {
    type CatalogRowItem,
    LibraryCatalog,
} from "@/components/projects/LibraryCatalog";
import { ProjectShowcaseHeader } from "@/components/projects/ProjectShowcaseHeader";
import { BusinessSlaWorkbench } from "@/components/projects/stellar-time/BusinessSlaWorkbench";
import { FormatCalendarWorkbench } from "@/components/projects/stellar-time/FormatCalendarWorkbench";
import { IntervalWorkbench } from "@/components/projects/stellar-time/IntervalWorkbench";
import { RecurrenceCronWorkbench } from "@/components/projects/stellar-time/RecurrenceCronWorkbench";
import { StellarTimeSnippetsContext } from "@/components/projects/stellar-time/TimeWorkbenchFrame";
import { TimezoneDstWorkbench } from "@/components/projects/stellar-time/TimezoneDstWorkbench";
import { JsonLd } from "@/components/seo/JsonLd";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import {
    STELLAR_TIME_DEMOS,
    STELLAR_TIME_SUBPATHS,
    TIME_CATEGORIES,
    type StellarTimeDemoId,
} from "@/lib/stellar-time-catalog";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { loadStellarTimeSnippets } from "@/src/data/content";

const triggerClasses =
    "shrink-0 justify-center rounded-md border border-transparent px-3 py-1.5 text-sm data-[state=active]:border-violet/40 data-[state=active]:bg-violet/14 data-[state=active]:text-violet";

const CATALOG_ITEMS: readonly CatalogRowItem[] = STELLAR_TIME_SUBPATHS.map(
    (item) => ({
        id: item.id,
        name: item.name,
        subpath: item.subpath,
        category: item.category,
        detail: item.keyExports,
        tldr: item.tldr,
        whenToUse: item.whenToUse,
        example: item.example,
        docsUrl: item.docsUrl,
        demoId: item.demoId,
    })
);

const CATALOG_CATEGORIES = TIME_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.shortLabel,
}));

export const Route = createFileRoute("/projects/stellar-time")({
    loader: () => loadStellarTimeSnippets(),
    head: () =>
        buildPageHead({
            title: "stellar-time: Interactive Temporal Date & Time Showcase",
            description:
                "Explore stellar-time v2.0.0: 12 zero-dependency, pure-ESM subpath exports built on TC39 Stage 4 Temporal with live demos and a searchable API catalog.",
            path: "/projects/stellar-time",
        }),
    component: StellarTimeProjectPage,
});

function StellarTimeProjectPage(): React.ReactElement {
    const snippets = Route.useLoaderData();
    const [activeDemo, setActiveDemo] = useState<StellarTimeDemoId>("dst");
    const [temporalMode, setTemporalMode] = useState<
        "loading" | "native" | "polyfilled"
    >("loading");
    const playgroundRef = useRef<HTMLDivElement | null>(null);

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
        };
    }, []);

    const handleTryDemo = (demoId: string): void => {
        setActiveDemo(demoId as StellarTimeDemoId);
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
                description="Zero-dependency, pure-ESM date, time, and scheduling utilities built directly on TC39 Stage 4 Temporal with zero wrapper classes."
                showBackLink={false}
                showDivider
            />

            <PageSection>
                <ProjectShowcaseHeader
                    packageName="stellar-time"
                    version="2.0.0"
                    docsUrl="https://stellar-time.hamadeh.dev"
                    repoUrl="https://github.com/masomh-personal/stellar-time"
                    npmUrl="https://www.npmjs.com/package/stellar-time"
                />
            </PageSection>

            <PageSection>
                <div ref={playgroundRef} className="scroll-mt-24 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-bold text-heading">
                            Live Temporal Playground
                        </h2>
                        <span className="font-mono text-xs text-content-muted">
                            {temporalMode === "native"
                                ? "Native Stage 4 Temporal"
                                : temporalMode === "polyfilled"
                                  ? "Lazy-loaded temporal-polyfill"
                                  : "Checking Temporal support..."}
                        </span>
                    </div>

                    <Tabs
                        value={activeDemo}
                        onValueChange={(next) =>
                            setActiveDemo(next as StellarTimeDemoId)
                        }
                        className="space-y-4"
                    >
                        <TabsList
                            aria-label="stellar-time flagship demos"
                            className="flex w-full items-center gap-2 overflow-x-auto rounded-lg border border-(--border) bg-surface p-2"
                        >
                            {STELLAR_TIME_DEMOS.map((demo) => (
                                <TabsTrigger
                                    key={demo.id}
                                    value={demo.id}
                                    className={triggerClasses}
                                >
                                    {demo.tabLabel}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <StellarTimeSnippetsContext value={snippets.demos}>
                            <div className="surface-card radius-card min-h-[44rem] p-5 sm:min-h-[36rem] sm:p-6">
                                {temporalMode === "loading" ? (
                                    <div className="flex min-h-[40rem] items-center justify-center font-mono text-xs text-content-muted sm:min-h-[32rem]">
                                        Initializing interactive Temporal
                                        demos...
                                    </div>
                                ) : (
                                    <>
                                        <TabsContent value="dst">
                                            <TimezoneDstWorkbench />
                                        </TabsContent>
                                        <TabsContent value="intervals">
                                            <IntervalWorkbench />
                                        </TabsContent>
                                        <TabsContent value="business">
                                            <BusinessSlaWorkbench />
                                        </TabsContent>
                                        <TabsContent value="schedules">
                                            <RecurrenceCronWorkbench />
                                        </TabsContent>
                                        <TabsContent value="format-calendar">
                                            <FormatCalendarWorkbench />
                                        </TabsContent>
                                    </>
                                )}
                            </div>
                        </StellarTimeSnippetsContext>
                    </Tabs>
                </div>
            </PageSection>

            <PageSection>
                <LibraryCatalog
                    title="API Catalog"
                    subtitle="12 ESM subpaths · 0 wrapper classes"
                    searchPlaceholder="Filter modules by name, subpath, or export..."
                    accent="violet"
                    categories={CATALOG_CATEGORIES}
                    items={CATALOG_ITEMS}
                    highlightedExamples={snippets.catalog}
                    onTryDemo={handleTryDemo}
                />
            </PageSection>
        </PageContainer>
    );
}
