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
                "group border-slate-600/80 bg-slate-800/75 px-3 text-slate-200 hover:border-primary/70 hover:bg-primary/10 hover:text-white",
                className
            )}
        >
            {label}
        </Button>
    );
}
