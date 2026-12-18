import { cn } from "@/lib/utils";

interface ContentMetadataProps {
    items: readonly string[];
    label: string;
    className?: string;
}

/** Inline metadata with decorative separators clipped at the start of each row. */
export function ContentMetadata({
    items,
    label,
    className,
}: ContentMetadataProps) {
    if (!items.length) return null;

    return (
        <ul
            aria-label={label}
            className={cn(
                "flex flex-wrap gap-x-4 gap-y-1 overflow-clip font-baloo text-xs font-semibold uppercase tracking-[0.03em] text-content-muted",
                className
            )}
        >
            {items.map((item) => (
                <li
                    key={item}
                    className="relative before:absolute before:top-1/2 before:-left-2 before:size-1 before:-translate-1/2 before:rounded-full before:bg-(--card-accent)"
                >
                    {item}
                </li>
            ))}
        </ul>
    );
}
