import { createFileRoute } from "@tanstack/react-router";
import { buildPageHead } from "@/lib/site";
import { NotFoundContent } from "./__root";

export const Route = createFileRoute("/$")({
    head: () =>
        buildPageHead({
            title: "404 — Page Not Found",
            description: "The requested page could not be found.",
            path: "/404",
            noIndex: true,
        }),
    component: NotFoundContent,
});
