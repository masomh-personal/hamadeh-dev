import {
    HiCheckCircle,
    HiInformationCircle,
    HiLightningBolt,
    HiSparkles,
    HiTemplate,
} from "react-icons/hi";
import { Callout, Card } from "@/components/ui";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

export function CardShowcase() {
    return (
        <section>
            <ShowcaseHeader
                title="Card & Callout"
                badge="4 Accents"
                description="Solid opaque containers with crisp 3px left accent bars. Static cards stay grounded with no hover lift; clickable tiles lift -1px on hover."
            />

            <div className="space-y-6">
                <ShowcaseStage
                    title="Card Matrix"
                    trailing={
                        <span className="text-content-muted font-mono text-[0.7rem]">
                            primary · secondary · violet · tertiary
                        </span>
                    }
                >
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <Card
                            title="Single Action"
                            subtitle="Single-action cards render one full-width primary button."
                            accent="secondary"
                            icon={<HiCheckCircle className="text-secondary" />}
                            className="min-h-68"
                            actions={[{ label: "Action", href: "/components" }]}
                        >
                            <p>Body content goes here.</p>
                        </Card>

                        <Card
                            title="No Actions"
                            subtitle="When no actions are provided, no actions area renders."
                            accent="primary"
                            className="min-h-68"
                        >
                            <p>
                                This keeps the layout clean for purely
                                informational cards.
                            </p>
                        </Card>

                        <Card
                            title="Architecture & Systems"
                            subtitle="Violet semantic accent for technical depth and writing."
                            accent="violet"
                            icon={<HiSparkles className="text-violet" />}
                            className="min-h-68"
                            actions={[
                                { label: "Primary", href: "/components" },
                                { label: "Secondary", href: "/about" },
                            ]}
                        >
                            <p>Dual actions for confirm/cancel patterns.</p>
                        </Card>

                        <Card
                            title="With Icon"
                            subtitle="Icons add a visual anchor to the card header."
                            accent="tertiary"
                            icon={<HiLightningBolt className="text-tertiary" />}
                            className="min-h-68"
                        >
                            <p>
                                Icons help differentiate cards at a glance in
                                grid layouts.
                            </p>
                        </Card>

                        <Card
                            title="Dense Content"
                            subtitle="Cards handle varying content lengths gracefully."
                            accent="primary"
                            icon={<HiTemplate className="text-primary" />}
                            className="min-h-68"
                            actions={[
                                { label: "View details", href: "/components" },
                            ]}
                        >
                            <p>
                                The body area grows to fill available space
                                while actions stay pinned to the bottom.
                            </p>
                        </Card>

                        <Card
                            title="Long Subtitle Handling"
                            subtitle="This subtitle is intentionally long to demonstrate single-line ellipsis truncation so card headers stay symmetrical across rows."
                            accent="secondary"
                            className="min-h-68"
                            actions={[
                                {
                                    label: "Review content",
                                    href: "/components",
                                },
                            ]}
                        >
                            <p>Long copy is visible by design.</p>
                        </Card>
                    </div>
                </ShowcaseStage>

                <ShowcaseStage
                    title="Callouts"
                    trailing={
                        <span className="text-content-muted font-mono text-[0.7rem]">
                            10% dark / 7% light · 30% border · 3px bar
                        </span>
                    }
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Callout
                            title="Note"
                            accent="primary"
                            icon={<HiInformationCircle />}
                        >
                            Solid accent-tinted callout for primary context,
                            core highlights, and key takeaways.
                        </Callout>
                        <Callout
                            title="Tip"
                            accent="secondary"
                            icon={<HiCheckCircle />}
                        >
                            Emerald callout for verified patterns, status notes,
                            and working recipes.
                        </Callout>
                        <Callout
                            title="Architecture"
                            accent="violet"
                            icon={<HiSparkles />}
                        >
                            Violet callout for deeper system tradeoffs, design
                            constraints, and invariants.
                        </Callout>
                        <Callout
                            title="Caution"
                            accent="tertiary"
                            icon={<HiLightningBolt />}
                        >
                            Amber callout for edge cases, caveats, and version
                            details worth double-checking.
                        </Callout>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
