import { createFileRoute } from "@tanstack/react-router";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import {
    AccessibilityShowcase,
    BadgeShowcase,
    BlogShowcase,
    ButtonShowcase,
    CardShowcase,
    FoundationsShowcase,
    LinkShowcase,
    LoadingShowcase,
    PaginationShowcase,
    SearchInputShowcase,
} from "@/components/showcase";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import { buildPageHead } from "@/lib/site";

const triggerBaseClasses =
    "shrink-0 justify-center rounded-md border border-transparent px-3 py-1.5 text-sm data-[state=active]:border-primary/40 data-[state=active]:bg-primary/14 data-[state=active]:text-primary data-[state=active]:[&_span.tab-trigger-subtitle]:text-content md:relative md:w-full md:justify-start md:px-4 md:py-2 md:pl-7 md:text-left md:text-base md:before:pointer-events-none md:before:absolute md:before:left-2 md:before:top-1/2 md:before:h-6 md:before:w-1 md:before:-translate-y-1/2 md:before:rounded-full md:before:bg-primary md:before:opacity-0 md:data-[state=active]:before:opacity-100";

const showcaseSections = [
    { value: "button", label: "Button", subtitle: "Actions and states" },
    { value: "link", label: "Link", subtitle: "Navigation patterns" },
    { value: "card", label: "Card", subtitle: "Content containers" },
    { value: "badge", label: "Badge", subtitle: "Labels and status" },
    { value: "blog", label: "Blog", subtitle: "Cards and post meta" },
    { value: "loading", label: "Loading", subtitle: "Overlays and shimmer" },
    { value: "pagination", label: "Pagination", subtitle: "Page navigation" },
    { value: "search", label: "Search", subtitle: "Sidebar search input" },
    {
        value: "foundations",
        label: "Foundations",
        subtitle: "Palette, type & motion",
    },
    { value: "qa", label: "A11y QA", subtitle: "Keyboard and focus" },
] as const;

const tabContentClasses =
    "surface-card radius-card min-h-0 p-5 md:min-h-[520px] md:p-8";

export const Route = createFileRoute("/components")({
    head: () =>
        buildPageHead({
            title: "Components Showcase",
            description:
                "Living component lab for hamadeh.dev UI wrappers built on Radix primitives.",
            path: "/components",
            noIndex: true,
        }),
    component: ComponentsPage,
});

function ComponentsPage(): React.ReactElement {
    return (
        <PageContainer>
            <PageHeader
                title="Components Showcase"
                description="This page is a living component lab for our UI system. We use a wrapper-first approach: Radix primitives provide accessible behavior and interaction patterns, while our own components define styling, spacing, and visual identity. The goal is to iterate quickly, validate UX and keyboard behavior, and keep a clean, maintainable design system without locking ourselves into heavy opinionated UI kits."
                showDivider
            />

            <Tabs
                defaultValue="button"
                className="space-y-4 md:grid md:grid-cols-[260px_minmax(0,1fr)] md:items-start md:gap-6 md:space-y-0"
            >
                <div className="md:sticky md:top-20 md:self-start">
                    <div className="mb-2 hidden items-center justify-between px-1 md:flex">
                        <span className="text-content-subtle font-mono text-[0.7rem] font-semibold uppercase tracking-widest">
                            UI System Lab
                        </span>
                        <span className="rounded border border-primary/25 bg-primary/10 px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-primary">
                            {showcaseSections.length}
                        </span>
                    </div>
                    <TabsList
                        aria-label="Component showcase sections"
                        className="flex w-full items-center gap-2 overflow-x-auto rounded-lg border border-surface-card bg-surface p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] md:h-auto md:flex-col md:items-stretch md:justify-start md:gap-1.5 md:rounded-xl md:border md:border-surface-card md:bg-surface md:p-3"
                    >
                        {showcaseSections.map((section) => (
                            <TabsTrigger
                                key={section.value}
                                value={section.value}
                                className={triggerBaseClasses}
                            >
                                <span className="flex flex-col items-start leading-tight">
                                    <span className="whitespace-nowrap">
                                        {section.label}
                                    </span>
                                    <span className="tab-trigger-subtitle text-content-subtle hidden text-xs font-normal transition-colors duration-200 md:inline">
                                        {section.subtitle}
                                    </span>
                                </span>
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </div>

                <div>
                    <TabsContent value="button" className={tabContentClasses}>
                        <ButtonShowcase />
                    </TabsContent>

                    <TabsContent value="link" className={tabContentClasses}>
                        <LinkShowcase />
                    </TabsContent>

                    <TabsContent value="card" className={tabContentClasses}>
                        <CardShowcase />
                    </TabsContent>

                    <TabsContent value="badge" className={tabContentClasses}>
                        <BadgeShowcase />
                    </TabsContent>

                    <TabsContent value="blog" className={tabContentClasses}>
                        <BlogShowcase />
                    </TabsContent>

                    <TabsContent value="loading" className={tabContentClasses}>
                        <LoadingShowcase />
                    </TabsContent>

                    <TabsContent
                        value="pagination"
                        className={tabContentClasses}
                    >
                        <PaginationShowcase />
                    </TabsContent>

                    <TabsContent value="search" className={tabContentClasses}>
                        <SearchInputShowcase />
                    </TabsContent>

                    <TabsContent
                        value="foundations"
                        className={tabContentClasses}
                    >
                        <FoundationsShowcase />
                    </TabsContent>

                    <TabsContent value="qa" className={tabContentClasses}>
                        <AccessibilityShowcase />
                    </TabsContent>
                </div>
            </Tabs>
        </PageContainer>
    );
}
