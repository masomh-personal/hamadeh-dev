import { HiArrowLeft } from "react-icons/hi";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface BackButtonProps {
    href: string;
    label: string;
    className?: string;
}

/**
 * Shared back-navigation button used across top-level page headers and detail
 * pages so return actions look consistent, clearly interactive, and understated.
 */
export function BackButton({
    href,
    label,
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
                "group border-primary/50 px-3 text-primary shadow-[0_0_0_1px_rgba(142,202,230,0.12),0_0_14px_-4px_rgba(142,202,230,0.24),0_2px_6px_rgba(0,0,0,0.3)] hover:border-white/65 hover:text-white hover:shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_0_20px_-2px_rgba(255,255,255,0.3),0_6px_14px_rgba(0,0,0,0.42)]",
                className
            )}
        >
            {label}
        </Button>
    );
}
