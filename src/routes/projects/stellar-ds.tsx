import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import {
    type CatalogRowItem,
    LibraryCatalog,
} from "@/components/projects/LibraryCatalog";
import { ProjectShowcaseHeader } from "@/components/projects/ProjectShowcaseHeader";
import { CacheWorkbench } from "@/components/projects/stellar-ds/CacheWorkbench";
import { GraphWorkbench } from "@/components/projects/stellar-ds/GraphWorkbench";
import { IntervalTreeWorkbench } from "@/components/projects/stellar-ds/IntervalTreeWorkbench";
import { ProbabilisticWorkbench } from "@/components/projects/stellar-ds/ProbabilisticWorkbench";
import { RadixRoutingWorkbench } from "@/components/projects/stellar-ds/RadixRoutingWorkbench";
import { StellarSnippetsContext } from "@/components/projects/stellar-ds/WorkbenchFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import {
    STELLAR_DS_DEMOS,
    STELLAR_STRUCTURES,
    STRUCTURE_CATEGORIES,
    type StellarDsDemoId,
} from "@/lib/stellar-ds-catalog";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { loadStellarDsSnippets } from "@/src/data/content";

const triggerClasses =
    "shrink-0 justify-center rounded-md border border-transparent px-3 py-1.5 text-sm data-[state=active]:border-primary/40 data-[state=active]:bg-primary/14 data-[state=active]:text-primary";

const CATALOG_ITEMS: readonly CatalogRowItem[] = STELLAR_STRUCTURES.map(
    (item) => ({
        id: item.id,
        name: item.name,
        subpath: item.subpath,
        category: item.category,
        detail: item.complexity,
        tldr: item.tldr,
        whenToUse: item.whenToUse,
        example: item.example,
        docsUrl: item.docsUrl,
        demoId: item.demoId,
    })
);

const CATALOG_CATEGORIES = STRUCTURE_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.shortLabel,
}));

export const Route = createFileRoute("/projects/stellar-ds")({
    loader: () => loadStellarDsSnippets(),
    head: () =>
        buildPageHead({
            title: "stellar-ds: Interactive Data Structures Showcase",
            description:
                "Explore stellar-ds v2.0.0: 27 zero-dependency, pure-ESM, TypeScript-native data structures with live demos and a searchable API catalog.",
            path: "/projects/stellar-ds",
        }),
    component: StellarDsProjectPage,
});

function StellarDsProjectPage(): React.ReactElement {
    const snippets = Route.useLoaderData();
    const [activeDemo, setActiveDemo] = useState<StellarDsDemoId>("caches");
    const playgroundRef = useRef<HTMLDivElement | null>(null);

    const handleTryDemo = (demoId: string): void => {
        setActiveDemo(demoId as StellarDsDemoId);
        playgroundRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: "stellar-ds",
        description:
            "Zero-dependency, pure-ESM, TypeScript-native data structures library.",
        url: absoluteUrl("/projects/stellar-ds"),
        codeRepository: "https://github.com/masomh-personal/stellar-ds",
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
                title="stellar-ds"
                description="Zero-dependency, pure-ESM, TypeScript-native data structures. 27 structures and 29 subpath exports running live in your browser."
                showBackLink={false}
                showDivider
            />

            <PageSection>
                <ProjectShowcaseHeader
                    packageName="stellar-ds"
                    version="2.0.0"
                    docsUrl="https://stellar-ds.hamadeh.dev"
                    repoUrl="https://github.com/masomh-personal/stellar-ds"
                    npmUrl="https://www.npmjs.com/package/stellar-ds"
                />
            </PageSection>

            <PageSection>
                <div ref={playgroundRef} className="scroll-mt-24 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-bold text-heading">
                            Live Playground
                        </h2>
                        <span className="font-mono text-xs text-content-muted">
                            5 flagship demos powered by stellar-ds v2.0.0
                        </span>
                    </div>

                    <Tabs
                        value={activeDemo}
                        onValueChange={(next) =>
                            setActiveDemo(next as StellarDsDemoId)
                        }
                        className="space-y-4"
                    >
                        <TabsList
                            aria-label="stellar-ds flagship demos"
                            className="flex w-full items-center gap-2 overflow-x-auto rounded-lg border border-(--border) bg-surface p-2"
                        >
                            {STELLAR_DS_DEMOS.map((demo) => (
                                <TabsTrigger
                                    key={demo.id}
                                    value={demo.id}
                                    className={triggerClasses}
                                >
                                    {demo.tabLabel}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <StellarSnippetsContext value={snippets.demos}>
                            <div className="surface-card radius-card p-5 sm:p-6">
                                <TabsContent value="caches">
                                    <CacheWorkbench />
                                </TabsContent>
                                <TabsContent value="graph">
                                    <GraphWorkbench />
                                </TabsContent>
                                <TabsContent value="prefix">
                                    <RadixRoutingWorkbench />
                                </TabsContent>
                                <TabsContent value="interval">
                                    <IntervalTreeWorkbench />
                                </TabsContent>
                                <TabsContent value="probabilistic">
                                    <ProbabilisticWorkbench />
                                </TabsContent>
                            </div>
                        </StellarSnippetsContext>
                    </Tabs>
                </div>
            </PageSection>

            <PageSection>
                <LibraryCatalog
                    title="API Catalog"
                    subtitle="27 structures · 29 ESM subpaths"
                    searchPlaceholder="Filter structures by name, subpath, or use case..."
                    accent="primary"
                    categories={CATALOG_CATEGORIES}
                    items={CATALOG_ITEMS}
                    highlightedExamples={snippets.catalog}
                    onTryDemo={handleTryDemo}
                />
            </PageSection>
        </PageContainer>
    );
}
