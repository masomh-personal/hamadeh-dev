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
        "border-primary/50 text-primary shadow-[0_0_0_1px_rgba(142,202,230,0.12),0_0_14px_-4px_rgba(142,202,230,0.24),0_2px_6px_rgba(0,0,0,0.3)]",
    secondary:
        "border-secondary/50 text-secondary shadow-[0_0_0_1px_rgba(149,213,178,0.12),0_0_14px_-4px_rgba(149,213,178,0.24),0_2px_6px_rgba(0,0,0,0.3)] focus-visible:ring-secondary/70",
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
            className={cn(
                "group px-3 hover:border-white/65 hover:text-white hover:shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_0_20px_-2px_rgba(255,255,255,0.3),0_6px_14px_rgba(0,0,0,0.42)]",
                ACCENT_CLASSES[accent],
                className
            )}
        >
            {label}
        </Button>
    );
}
