import { HiTerminal } from "react-icons/hi";
import { cn } from "@/lib/utils";

interface LoadingIndicatorProps {
    message?: string;
    icon?: React.ReactNode;
    showSkeletonBackground?: boolean;
    action?: React.ReactNode;
    className?: string;
}

const skeletonRows = [
    { width: "w-1/3", delay: 0 },
    { width: "w-11/12", delay: 60 },
    { width: "w-4/5", delay: 120 },
    { width: "w-full", delay: 180 },
    { width: "w-3/4", delay: 240 },
    { width: "w-5/6", delay: 300 },
    { width: "w-2/3", delay: 360 },
    { width: "w-10/12", delay: 420 },
];

export function LoadingIndicator({
    message = "Loading...",
    icon,
    showSkeletonBackground = false,
    action,
    className,
}: LoadingIndicatorProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                "surface-card radius-card relative mx-auto w-fit px-10 py-8 text-center",
                showSkeletonBackground && "overflow-hidden",
                className
            )}
        >
            {action ? (
                <div className="absolute top-2 right-2 z-20">{action}</div>
            ) : null}
            {showSkeletonBackground ? (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-34"
                >
                    <div className="flex h-full flex-col justify-evenly px-5 py-4">
                        {skeletonRows.map((row) => (
                            <div
                                key={`${row.width}-${row.delay}`}
                                className={cn(
                                    "skeleton-shimmer h-2 rounded",
                                    row.width
                                )}
                                style={{ animationDelay: `${row.delay}ms` }}
                            />
                        ))}
                    </div>
                </div>
            ) : null}
            <div
                className={cn(
                    "relative z-10 flex flex-col items-center justify-center gap-3 text-center",
                    showSkeletonBackground && "px-4 py-3"
                )}
            >
                <span>
                    {icon ?? (
                        <HiTerminal
                            className="h-8 w-8 animate-[spin_1.2s_linear_infinite] text-primary motion-reduce:animate-none"
                            aria-hidden="true"
                        />
                    )}
                </span>
                <p className="font-baloo text-xl font-bold uppercase tracking-wide text-heading leading-tight">
                    {message}
                </p>
            </div>
        </div>
    );
}
