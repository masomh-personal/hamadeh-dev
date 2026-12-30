import { PaginationNav } from "@/components/ui";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

function mockHref(_page: number): string {
    return "/components";
}

export function PaginationShowcase() {
    return (
        <section>
            <ShowcaseHeader
                title="Pagination"
                badge="URL-Driven"
                description="Server-rendered nav used on listing pages. Previous and Next are neutral outline buttons; page slots are inline links that highlight the current page in the section color, with smart ellipsis for large ranges."
            />

            <div className="space-y-6">
                <ShowcaseStage title="First Page — Previous Disabled">
                    <PaginationNav
                        currentPage={1}
                        totalPages={5}
                        getPageHref={mockHref}
                    />
                </ShowcaseStage>

                <ShowcaseStage title="Middle Page — Both Active">
                    <PaginationNav
                        currentPage={3}
                        totalPages={5}
                        getPageHref={mockHref}
                    />
                </ShowcaseStage>

                <ShowcaseStage title="Last Page — Next Disabled">
                    <PaginationNav
                        currentPage={5}
                        totalPages={5}
                        getPageHref={mockHref}
                    />
                </ShowcaseStage>

                <ShowcaseStage title="Large Range — Ellipsis Active">
                    <PaginationNav
                        currentPage={6}
                        totalPages={12}
                        getPageHref={mockHref}
                    />
                </ShowcaseStage>
            </div>
        </section>
    );
}
