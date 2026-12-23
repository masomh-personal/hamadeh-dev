import { createFileRoute } from "@tanstack/react-router";
import { buildPageHead } from "@/lib/site";
import { NotFoundContent } from "./__root";

export const Route = createFileRoute("/$")({
    // The prerendered match id never equals the one for the visited URL, so
    // hydration does not wait for a lazy component. Keep it in the entry bundle.
    codeSplitGroupings: [],
    head: () =>
        buildPageHead({
            title: "404 — Page Not Found",
            description: "The requested page could not be found.",
            path: "/404",
            noIndex: true,
        }),
    component: NotFoundContent,
});
