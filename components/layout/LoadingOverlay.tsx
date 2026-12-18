import { LoadingIndicator } from "@/components/layout/LoadingIndicator";
import { cn } from "@/lib/utils";

interface LoadingOverlayProps {
    message?: string;
    icon?: React.ReactNode;
    showSkeleton?: boolean;
    action?: React.ReactNode;
    className?: string;
}

export function LoadingOverlay({
    message = "Loading...",
    icon,
    showSkeleton = true,
    action,
    className,
}: LoadingOverlayProps) {
    return (
        <div
            className={cn(
                "absolute inset-0 z-40 flex items-center justify-center bg-surface-stage/95 backdrop-blur-sm supports-backdrop-filter:bg-surface-stage/60",
                className
            )}
        >
            <div className="w-full max-w-sm px-6">
                <LoadingIndicator
                    className="modal-glow"
                    message={message}
                    icon={icon}
                    showSkeletonBackground={showSkeleton}
                    action={action}
                />
            </div>
        </div>
    );
}
