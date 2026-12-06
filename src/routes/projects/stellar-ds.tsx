import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
    HiBookOpen,
    HiCheck,
    HiClipboardCopy,
    HiCube,
    HiTerminal,
} from "react-icons/hi";
import { SiGithub, SiNpm } from "react-icons/si";
import { BackButton } from "@/components/layout/BackButton";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSection } from "@/components/layout/PageSection";
import { CacheWorkbench } from "@/components/projects/stellar-ds/CacheWorkbench";
import { GraphRangeWorkbench } from "@/components/projects/stellar-ds/GraphRangeWorkbench";
import { LinearWorkbench } from "@/components/projects/stellar-ds/LinearWorkbench";
import { OrderedWorkbench } from "@/components/projects/stellar-ds/OrderedWorkbench";
import { PrefixBitWorkbench } from "@/components/projects/stellar-ds/PrefixBitWorkbench";
import { StellarSnippetsContext } from "@/components/projects/stellar-ds/WorkbenchFrame";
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
    getStructureById,
    STELLAR_STRUCTURES,
    STRUCTURE_CATEGORIES,
    type StructureCategoryId,
    type StructureId,
} from "@/lib/stellar-ds-catalog";
import { absoluteUrl, AUTHOR_NAME, buildPageHead } from "@/lib/site";
import { loadStellarDsSnippets } from "@/src/data/content";

const INSTALL_COMMANDS = {
    bun: "bun add stellar-ds@next",
    npm: "npm install stellar-ds@next",
} as const;

const HIGHLIGHT_STATS = [
    { label: "Data Structures", value: "18" },
    { label: "ESM Subpaths", value: "20" },
    { label: "Runtime Deps", value: "0" },
    { label: "Unit Tests", value: "258" },
] as const;

const triggerClasses =
    "shrink-0 justify-center rounded-md border border-transparent px-3 py-1.5 text-sm data-[state=active]:border-primary/40 data-[state=active]:bg-primary/14 data-[state=active]:text-primary";

export const Route = createFileRoute("/projects/stellar-ds")({
    loader: () => loadStellarDsSnippets(),
    head: () =>
        buildPageHead({
            title: "stellar-ds — Interactive Data Structures Showcase",
            description:
                "Explore all 18 zero-dependency, pure-ESM, TypeScript-native data structures in stellar-ds live in the browser.",
            path: "/projects/stellar-ds",
        }),
    component: StellarDsProjectPage,
});

function StellarDsProjectPage(): React.ReactElement {
    const snippets = Route.useLoaderData();
    const [pkgManager, setPkgManager] = useState<"bun" | "npm">("bun");
    const [copied, setCopied] = useState(false);
    const [activeCategory, setActiveCategory] =
        useState<StructureCategoryId>("caches");
    const [selectedStructure, setSelectedStructure] =
        useState<StructureId>("lru-cache");
    const playgroundRef = useRef<HTMLDivElement | null>(null);
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );

    useEffect(() => {
        return () => {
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

    const handleJumpToStructure = (id: StructureId): void => {
        const meta = getStructureById(id);
        setActiveCategory(meta.category);
        setSelectedStructure(id);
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
                description="A zero-dependency, pure-ESM, TypeScript-native data structures library. Every structure below is running live in your browser from real stellar-ds subpath exports — test the contracts, inspect Big-O behavior, and feel the ergonomics before you install."
                showBackLink={false}
                showDivider
            />

            <PageSection>
                <div
                    data-accent="primary"
                    className="surface-card radius-card card-chrome accent-bar-static p-5 pl-6 sm:p-6 sm:pl-7"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                text="v0.1.0-alpha.1"
                                variant="primary"
                                icon={<HiCube />}
                            />
                            <Badge text="Pure ESM" variant="secondary" />
                            <Badge text="Zero Deps" variant="violet" />
                            <Badge text="MIT License" variant="brand" />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <ActionChip
                                href="https://stellar-ds.hamadeh.dev"
                                accent="primary"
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
                                href="https://github.com/masomh-personal/stellar-ds"
                                accent="violet"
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
                                href="https://www.npmjs.com/package/stellar-ds"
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
                                className="rounded-lg border border-(--border) bg-surface-bar px-3.5 py-3"
                            >
                                <div className="font-mono text-xl font-bold text-heading sm:text-2xl">
                                    {stat.value}
                                </div>
                                <div className="mt-0.5 font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-(--border) bg-surface-bar p-3">
                        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                            <fieldset className="inline-flex rounded-md border border-(--border) bg-surface p-0.5 font-mono text-[0.7rem]">
                                <legend className="sr-only">
                                    Package manager
                                </legend>
                                {(["bun", "npm"] as const).map((pm) => (
                                    <button
                                        key={pm}
                                        type="button"
                                        onClick={() => setPkgManager(pm)}
                                        aria-pressed={pkgManager === pm}
                                        className={`cursor-pointer rounded px-2 py-0.5 font-semibold transition-colors ${
                                            pkgManager === pm
                                                ? "bg-primary/18 text-primary"
                                                : "text-content-muted hover:text-heading"
                                        }`}
                                    >
                                        {pm}
                                    </button>
                                ))}
                            </fieldset>
                            <span className="inline-flex min-w-0 items-center gap-2 font-mono text-xs text-heading sm:text-sm">
                                <HiTerminal
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0 text-primary"
                                />
                                <code className="overflow-x-auto whitespace-nowrap">
                                    {installCommand}
                                </code>
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleCopyInstall}
                            aria-label="Copy install command"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-(--border) bg-surface px-2.5 py-1 font-mono text-xs font-semibold text-content-muted transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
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
            </PageSection>

            <PageSection>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-bold text-heading">
                        All 18 Structures — Quick Jump
                    </h2>
                    <span className="font-mono text-xs text-content-muted">
                        Click any structure to open its live workbench
                    </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    {STELLAR_STRUCTURES.map((item) => {
                        const isSelected = selectedStructure === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleJumpToStructure(item.id)}
                                className={`cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 ${
                                    isSelected
                                        ? "border-primary/55 bg-primary/14"
                                        : "border-(--border) bg-surface hover:border-primary/40 hover:bg-surface-bar"
                                }`}
                            >
                                <div
                                    className={`truncate font-mono text-xs font-bold ${
                                        isSelected
                                            ? "text-primary"
                                            : "text-heading"
                                    }`}
                                >
                                    {item.name}
                                </div>
                                <div className="mt-0.5 truncate font-mono text-[0.65rem] text-content-muted">
                                    {item.subpath.replace("stellar-ds/", "/")}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </PageSection>

            <PageSection>
                <div ref={playgroundRef} className="scroll-mt-24 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-bold text-heading">
                            Interactive Playground
                        </h2>
                        <span className="font-mono text-xs text-content-muted">
                            Powered directly by stellar-ds ESM subpaths
                        </span>
                    </div>

                    <Tabs
                        value={activeCategory}
                        onValueChange={(next) => {
                            const cat = next as StructureCategoryId;
                            setActiveCategory(cat);
                            const firstInCat = STELLAR_STRUCTURES.find(
                                (item) => item.category === cat
                            );
                            if (firstInCat) {
                                setSelectedStructure(firstInCat.id);
                            }
                        }}
                        className="space-y-4"
                    >
                        <TabsList
                            aria-label="Data structure categories"
                            className="flex w-full items-center gap-2 overflow-x-auto rounded-lg border border-(--border) bg-surface p-2"
                        >
                            {STRUCTURE_CATEGORIES.map((category) => (
                                <TabsTrigger
                                    key={category.id}
                                    value={category.id}
                                    className={triggerClasses}
                                >
                                    {category.shortLabel}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <StellarSnippetsContext value={snippets}>
                            <div className="surface-card radius-card p-5 sm:p-6">
                                <TabsContent value="linear">
                                    <LinearWorkbench
                                        selectedId={selectedStructure}
                                        onSelectStructure={setSelectedStructure}
                                    />
                                </TabsContent>
                                <TabsContent value="caches">
                                    <CacheWorkbench
                                        selectedId={selectedStructure}
                                        onSelectStructure={setSelectedStructure}
                                    />
                                </TabsContent>
                                <TabsContent value="ordered">
                                    <OrderedWorkbench
                                        selectedId={selectedStructure}
                                        onSelectStructure={setSelectedStructure}
                                    />
                                </TabsContent>
                                <TabsContent value="prefix-bit">
                                    <PrefixBitWorkbench
                                        selectedId={selectedStructure}
                                        onSelectStructure={setSelectedStructure}
                                    />
                                </TabsContent>
                                <TabsContent value="graph-range">
                                    <GraphRangeWorkbench
                                        selectedId={selectedStructure}
                                        onSelectStructure={setSelectedStructure}
                                    />
                                </TabsContent>
                            </div>
                        </StellarSnippetsContext>
                    </Tabs>
                </div>
            </PageSection>
        </PageContainer>
    );
}
