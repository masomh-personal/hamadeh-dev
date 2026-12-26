import { createFileRoute } from "@tanstack/react-router";
import { LibraryPage } from "@/components/projects/LibraryPage";
import { STELLAR_TIME } from "@/lib/projects";
import { buildPageHead } from "@/lib/site";
import { loadStellarTimeExamples } from "@/src/data/content";

export const Route = createFileRoute("/projects/stellar-time")({
    loader: () => loadStellarTimeExamples(),
    head: () =>
        buildPageHead({
            title: STELLAR_TIME.pageTitle,
            description: STELLAR_TIME.tagline,
            path: STELLAR_TIME.href,
        }),
    component: StellarTimeProjectPage,
});

function StellarTimeProjectPage(): React.ReactElement {
    const { examples } = Route.useLoaderData();

    return <LibraryPage project={STELLAR_TIME} examples={examples} />;
}
