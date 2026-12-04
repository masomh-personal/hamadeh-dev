import { HiCheckCircle, HiShieldCheck } from "react-icons/hi";
import { Button, Link } from "@/components/ui";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

const AUTOMATED_GUARDRAILS = [
    {
        title: "WCAG AA Contrast Gate",
        suite: "theme-contrast.test.ts",
        detail: "Verifies >= 4.5:1 on all 23 blog tags, problem tags, difficulty badges, and >= 7.0:1 on core surfaces.",
    },
    {
        title: "axe-core Browser Audit",
        suite: "quality-guards.e2e.ts",
        detail: "Runs WCAG 2.0/2.1 A + AA checks across every route and all 10 component showcase tabs.",
    },
    {
        title: "Reduced Motion & Skip Link",
        suite: "reduced-motion.e2e.ts",
        detail: "Asserts prefers-reduced-motion halts animations and Tab skip link moves focus to #main-content.",
    },
] as const;

const MANUAL_CHECKS = [
    "Keyboard-only navigation works for tabs, menus, and interactive examples.",
    "Focus indicators remain crisp and unclipped on dark Soft Graphite surfaces.",
    "Disabled and loading states are clearly distinguishable from resting states.",
    "Icon-only actions expose explicit aria-label or accessible text alternatives.",
    "Text contrast holds at >= 4.5:1 against both card and recessed stage surfaces.",
] as const;

export function AccessibilityShowcase() {
    return (
        <section>
            <ShowcaseHeader
                title="Accessibility QA"
                badge="WCAG 2.1 AA"
                description="Automated test guardrails paired with manual keyboard and focus-ring verification targets for every polish pass."
            />

            <div className="space-y-6">
                <ShowcaseStage title="Automated Guardrails">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {AUTOMATED_GUARDRAILS.map((item) => (
                            <div
                                key={item.suite}
                                className="surface-card rounded-lg p-4"
                            >
                                <div className="flex items-center gap-2">
                                    <HiShieldCheck
                                        aria-hidden="true"
                                        className="h-4 w-4 shrink-0 text-secondary"
                                    />
                                    <h4 className="font-heading text-sm font-bold text-heading">
                                        {item.title}
                                    </h4>
                                </div>
                                <p className="mt-1.5 font-mono text-[0.7rem] text-primary">
                                    {item.suite}
                                </p>
                                <p className="text-content-muted mt-2 text-xs leading-relaxed">
                                    {item.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </ShowcaseStage>

                <ShowcaseStage title="Manual Checklist & Keyboard Focus Targets">
                    <div className="space-y-5">
                        <ul className="text-content space-y-2.5 text-sm">
                            {MANUAL_CHECKS.map((check) => (
                                <li
                                    key={check}
                                    className="flex items-start gap-2.5"
                                >
                                    <HiCheckCircle
                                        aria-hidden="true"
                                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                                    />
                                    <span>{check}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="hairline-divider" />

                        <div>
                            <p className="text-content-muted mb-3 font-mono text-xs uppercase tracking-wider">
                                Tab through targets to inspect :focus-visible
                                rings
                            </p>
                            <div className="flex flex-wrap items-center gap-4">
                                <Button size="sm">Primary Target</Button>
                                <Button size="sm" variant="outline">
                                    Outline Target
                                </Button>
                                <Link href="/components">Inline Link</Link>
                            </div>
                        </div>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
