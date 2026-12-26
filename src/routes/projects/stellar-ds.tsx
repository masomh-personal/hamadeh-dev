import { createFileRoute } from "@tanstack/react-router";
import { LibraryPage } from "@/components/projects/LibraryPage";
import { STELLAR_DS } from "@/lib/projects";
import { buildPageHead } from "@/lib/site";
import { loadStellarDsExamples } from "@/src/data/content";

export const Route = createFileRoute("/projects/stellar-ds")({
    loader: () => loadStellarDsExamples(),
    head: () =>
        buildPageHead({
            title: STELLAR_DS.pageTitle,
            description: STELLAR_DS.tagline,
            path: STELLAR_DS.href,
        }),
    component: StellarDsProjectPage,
});

function StellarDsProjectPage(): React.ReactElement {
    const { examples } = Route.useLoaderData();

    return <LibraryPage project={STELLAR_DS} examples={examples} />;
}
