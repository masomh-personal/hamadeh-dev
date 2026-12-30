import { cn } from "@/lib/utils";

interface PageContainerProps {
    children: React.ReactNode;
    className?: string;
}

const PAGE_CONTAINER_BASE_CLASS =
    "mx-auto w-full max-w-6xl px-6 pt-4 pb-10 md:pt-6 md:pb-14";

export function PageContainer({ children, className }: PageContainerProps) {
    return (
        <div className={cn(PAGE_CONTAINER_BASE_CLASS, className)}>
            {children}
        </div>
    );
}
