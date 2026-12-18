import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProblemListing } from "@/components/problems/ProblemListing";
import { buildPageHead } from "@/lib/site";
import { loadProblemListingData } from "@/src/data/content";

const PracticeSearchSchema = v.object({
    tag: v.fallback(v.optional(v.string()), undefined),
    q: v.fallback(v.optional(v.string()), undefined),
    page: v.fallback(
        v.optional(
            v.pipe(
                v.union([v.number(), v.string()]),
                v.transform((val) => Number(val)),
                v.number(),
                v.finite()
            )
        ),
        undefined
    ),
});

export const Route = createFileRoute("/practice/")({
    validateSearch: (search) => {
        const parsed = v.safeParse(PracticeSearchSchema, search);
        return parsed.success ? parsed.output : {};
    },
    loader: () => loadProblemListingData(),
    head: () =>
        buildPageHead({
            title: "Coding Practice",
            description:
                "Hands-on practice across data structures, algorithms, and real coding scenarios with tested TypeScript implementations and complexity tradeoffs.",
            path: "/practice",
        }),
    component: PracticePage,
});

function PracticePage(): React.ReactElement {
    const { problems, tagCounts } = Route.useLoaderData();
    const search = Route.useSearch();

    return (
        <PageContainer>
            <PageHeader
                section="practice"
                eyebrow="DSA & Fundamentals"
                title="Coding Practice"
                description="Practicing engineering fundamentals in the open: data structures, algorithms, and coding scenarios solved locally with tests and concise tradeoff write-ups."
                showDivider
            />

            {problems.length === 0 ? (
                <div className="surface-card radius-card p-8">
                    <p className="text-content">
                        No practice entries published yet. Check back soon.
                    </p>
                </div>
            ) : (
                <ProblemListing
                    problems={problems}
                    tagCounts={tagCounts}
                    search={{
                        tag: search.tag,
                        q: search.q,
                        page:
                            search.page !== undefined
                                ? String(search.page)
                                : undefined,
                    }}
                />
            )}
        </PageContainer>
    );
}
