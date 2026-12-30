import { useEffect, useRef } from "react";

/**
 * Lightweight GPU-composited scroll progress indicator tucked beneath the
 * sticky header. Uses passive listeners + rAF so it works across all browsers
 * and never creates finite CSSAnimation instances that block animation checks.
 */
export function ReadingProgressBar(): React.ReactElement {
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = barRef.current;
        if (!bar) {
            return;
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );
        if (reducedMotion.matches) {
            bar.style.transform = "scaleX(0)";
            return;
        }

        let rafId: number | null = null;

        const updateProgress = (): void => {
            rafId = null;
            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;
            const progress =
                maxScroll > 0
                    ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
                    : 0;
            bar.style.transform = `scaleX(${progress})`;
        };

        const scheduleUpdate = (): void => {
            if (rafId !== null) {
                return;
            }
            rafId = window.requestAnimationFrame(updateProgress);
        };

        updateProgress();
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate, { passive: true });

        return () => {
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div ref={barRef} aria-hidden="true" className="reading-progress-bar" />
    );
}
