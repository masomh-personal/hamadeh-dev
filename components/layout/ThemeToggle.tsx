import { useSyncExternalStore } from "react";
import { HiMoon, HiSun } from "react-icons/hi";
import {
    getResolvedTheme,
    setTheme,
    subscribeTheme,
    type ThemeMode,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

function getServerTheme(): ThemeMode {
    return "dark";
}

interface ThemeToggleProps {
    className?: string;
}

/**
 * Accessible dark/light theme toggle synced with `localStorage` and
 * `document.documentElement.dataset.theme`.
 */
export function ThemeToggle({
    className,
}: ThemeToggleProps): React.ReactElement {
    const theme = useSyncExternalStore(
        subscribeTheme,
        getResolvedTheme,
        getServerTheme
    );
    const isLight = theme === "light";
    const nextTheme: ThemeMode = isLight ? "dark" : "light";
    const label = isLight ? "Switch to dark theme" : "Switch to light theme";

    return (
        <button
            type="button"
            onClick={() => setTheme(nextTheme)}
            aria-label={label}
            title={label}
            className={cn(
                "inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border border-(--border) bg-surface p-2 text-content-muted transition-[color,background-color,border-color,transform] duration-150 ease-out hover:-translate-y-px hover:border-primary/60 hover:bg-surface-elevated hover:text-primary active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)",
                className
            )}
        >
            {isLight ? (
                <HiMoon
                    aria-hidden="true"
                    className="size-(--icon-size-header)"
                />
            ) : (
                <HiSun
                    aria-hidden="true"
                    className="size-(--icon-size-header)"
                />
            )}
        </button>
    );
}
