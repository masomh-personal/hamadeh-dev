import { HiArrowLeft } from "react-icons/hi";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

type BackButtonAccent = "primary" | "secondary";

interface BackButtonProps {
    href: string;
    label: string;
    accent?: BackButtonAccent;
    className?: string;
}

const ACCENT_CLASSES: Record<BackButtonAccent, string> = {
    primary:
        "border-primary/45 text-primary hover:border-primary/80 hover:bg-surface-elevated hover:text-primary-hover focus-visible:ring-primary/70",
    secondary:
        "border-secondary/45 text-secondary hover:border-secondary/80 hover:bg-surface-elevated hover:text-secondary-hover focus-visible:ring-secondary/70",
};

/**
 * Shared back-navigation button used across top-level page headers and detail
 * pages so return actions look consistent, clearly interactive, and understated.
 */
export function BackButton({
    href,
    label,
    accent = "primary",
    className,
}: BackButtonProps): React.ReactElement {
    return (
        <Button
            href={href}
            variant="outline"
            size="xs"
            enforceMinWidth={false}
            icon={
                <HiArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transform-none" />
            }
            iconPosition="left"
            className={cn("group px-3", ACCENT_CLASSES[accent], className)}
        >
            {label}
        </Button>
    );
}
