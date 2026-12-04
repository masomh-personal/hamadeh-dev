import { Link as RouterLink } from "@tanstack/react-router";
import { HiArrowRight } from "react-icons/hi";
import { Link } from "@/components/ui";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

export function LinkShowcase() {
    return (
        <section>
            <ShowcaseHeader
                title="Link"
                badge="Underline + Glide"
                description="Internal TanStack Router and external navigation with crisp animated underlines and directional icon glides."
            />

            <div className="space-y-6">
                <ShowcaseStage title="Variants">
                    <div className="flex flex-wrap gap-6">
                        <Link href="/">Primary link</Link>
                        <Link href="/" variant="secondary">
                            Secondary link
                        </Link>
                        <Link href="/" variant="tertiary">
                            Tertiary link
                        </Link>
                        <Link href="/" variant="muted">
                            Muted link
                        </Link>
                        <Link
                            href="https://tanstack.com/router"
                            external
                            variant="secondary"
                        >
                            External doc
                        </Link>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Icon Behavior & Radix Slot">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-6">
                            <Link href="/about">Default icon (left)</Link>
                            <Link href="/about" iconPosition="right">
                                Icon on right
                            </Link>
                            <Link href="/blog" showIcon={false}>
                                No icon
                            </Link>
                            <Link
                                href="/components"
                                icon={<HiArrowRight className="h-3.5 w-3.5" />}
                            >
                                Custom icon
                            </Link>
                        </div>
                        <div className="hairline-divider" />
                        <Link asChild variant="secondary">
                            <RouterLink to="/about">
                                Open About with RouterLink child
                            </RouterLink>
                        </Link>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="In Context">
                    <p className="text-content">
                        Navigate to{" "}
                        <Link href="/practice">Coding Practice</Link>,{" "}
                        <Link href="/blog">Blog</Link>, or{" "}
                        <Link href="/about">About</Link>.
                    </p>
                </ShowcaseStage>
            </div>
        </section>
    );
}
