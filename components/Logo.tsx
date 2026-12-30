import { Link } from "@tanstack/react-router";
import { HiTerminal } from "react-icons/hi";

/**
 * Logo component for hamadeh.dev brand
 *
 * Design concept:
 * - HiTerminal icon (code/terminal) on the left
 * - "hamadeh" in Baloo 2 (human, approachable)
 * - ".dev" in monospace (technical, domain)
 * - Different font weights for visual hierarchy
 *
 * Result: [Terminal Icon] hamadeh.dev
 *
 * @param size - Logo size variant
 * @param clickable - Whether the logo should be wrapped in a Link
 */
export function Logo({
    size = "default",
    clickable = true,
}: {
    size?: "small" | "default" | "large";
    clickable?: boolean;
}) {
    const sizes = {
        small: {
            container: "text-base",
            icon: "h-5 w-5",
        },
        default: {
            container: "text-base sm:text-xl",
            icon: "size-5 sm:size-7",
        },
        large: {
            container: "text-3xl",
            icon: "h-10 w-10",
        },
    };

    const logoContent = (
        <span className={`flex gap-1.5 items-center ${sizes[size].container}`}>
            <HiTerminal
                className={`${sizes[size].icon} shrink-0 text-primary transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none`}
                aria-hidden="true"
            />
            {/* Text Logo */}
            <span className="flex items-baseline">
                {/* "hamadeh" - Baloo 2, medium weight (brand) */}
                <span className="font-baloo font-semibold text-heading">
                    hamadeh
                </span>
                {/* ".dev" - Monospace, bold weight (domain) */}
                <span className="font-mono font-bold text-primary">.dev</span>
            </span>
        </span>
    );

    if (!clickable) {
        return logoContent;
    }

    return (
        <Link
            to="/"
            className="group -ml-2.25 inline-flex rounded-lg border border-transparent px-2 py-1 transition-[background-color,border-color,transform] duration-200 ease-out hover:border-(--border) hover:bg-(--surface-overlay) active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
            aria-label="hamadeh.dev Home"
        >
            {logoContent}
        </Link>
    );
}
